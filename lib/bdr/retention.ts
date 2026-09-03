import type { BackupType, RetentionClass } from './types.ts';
import { DEFAULT_RETENTION_POLICY, type RetentionPolicyDefaults } from './constants.ts';

export interface ClassifyRetentionParams {
  backupType: BackupType;
  scheduledAtUtc: string;
  policy?: RetentionPolicyDefaults;
  isWeeklyCandidate?: boolean;
  isMonthlyCandidate?: boolean;
  isYearlyCandidate?: boolean;
  manualProtected?: boolean;
}

export interface ClassificationResult {
  retentionClasses: RetentionClass[];
  expiresAt: string;
  protectionReason: string | null;
}

function addDaysUtc(baseDate: Date, days: number): Date {
  const result = new Date(baseDate.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function classifyRetention(params: ClassifyRetentionParams): ClassificationResult {
  const policy = params.policy || DEFAULT_RETENTION_POLICY;
  const date = new Date(params.scheduledAtUtc);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid scheduledAtUtc timestamp: "${params.scheduledAtUtc}"`);
  }

  const classes = new Set<RetentionClass>();
  const reasons: string[] = [];

  if (params.backupType === 'PRE_CHANGE') {
    classes.add('PRE_CHANGE');
    reasons.push(`Pre-change backup retained for minimum ${policy.preChangeDays} days`);
  } else if (params.backupType === 'MANUAL_EMERGENCY') {
    classes.add('MANUAL_PROTECTED');
    reasons.push(`Manual emergency backup protected for minimum ${policy.manualProtectedDays} days`);
  } else if (params.backupType === 'DAILY') {
    classes.add('DAILY');

    const isSunday = date.getUTCDay() === 0;
    const isFirstOfMonth = date.getUTCDate() === 1;
    const isLastOfYear = date.getUTCMonth() === 11 && date.getUTCDate() === 31;

    const isWeekly = params.isWeeklyCandidate !== undefined ? params.isWeeklyCandidate : isSunday;
    const isMonthly = params.isMonthlyCandidate !== undefined ? params.isMonthlyCandidate : isFirstOfMonth;
    const isYearly = params.isYearlyCandidate !== undefined ? params.isYearlyCandidate : isLastOfYear;

    if (isWeekly) {
      classes.add('WEEKLY');
      reasons.push(`Sunday weekly representative retained for ${policy.weeklyDays} days`);
    }
    if (isMonthly) {
      classes.add('MONTHLY');
      reasons.push(`First-of-month representative retained for ${policy.monthlyDays} days`);
    }
    if (isYearly) {
      classes.add('YEARLY');
      reasons.push(`End-of-year representative retained for ${policy.yearlyDays} days`);
    }
  }

  if (params.manualProtected) {
    classes.add('MANUAL_PROTECTED');
    reasons.push(`Explicit manual protection active for ${policy.manualProtectedDays} days`);
  }

  // Calculate maximum expiration across all assigned classes in UTC
  let maxExpiration = date;

  for (const c of classes) {
    let candidateExp = date;
    switch (c) {
      case 'DAILY':
        candidateExp = addDaysUtc(date, policy.dailyDays);
        break;
      case 'WEEKLY':
        candidateExp = addDaysUtc(date, policy.weeklyDays);
        break;
      case 'MONTHLY':
        candidateExp = addDaysUtc(date, policy.monthlyDays);
        break;
      case 'YEARLY':
        candidateExp = addDaysUtc(date, policy.yearlyDays);
        break;
      case 'PRE_CHANGE':
        candidateExp = addDaysUtc(date, policy.preChangeDays);
        break;
      case 'MANUAL_PROTECTED':
        candidateExp = addDaysUtc(date, policy.manualProtectedDays);
        break;
    }
    if (candidateExp.getTime() > maxExpiration.getTime()) {
      maxExpiration = candidateExp;
    }
  }

  return {
    retentionClasses: Array.from(classes),
    expiresAt: maxExpiration.toISOString(),
    protectionReason: reasons.length > 0 ? reasons.join('; ') : null,
  };
}
