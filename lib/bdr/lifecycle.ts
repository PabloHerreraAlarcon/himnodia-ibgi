import type {
  CaptureManifest,
  LifecycleRecord,
  VerificationRecord,
  DeletionEligibilityResult,
} from './types.ts';
import {
  LIFECYCLE_RECORD_TYPE,
  LIFECYCLE_RECORD_SCHEMA_VERSION,
  DEFAULT_RETENTION_POLICY,
  type RetentionPolicyDefaults,
} from './constants.ts';
import { classifyRetention } from './retention.ts';
import { validateLifecycleRecord } from './validation.ts';

export interface BuildInitialLifecycleRecordParams {
  manifest: CaptureManifest;
  policy?: RetentionPolicyDefaults;
  nowUtc?: string;
  isWeeklyCandidate?: boolean;
  isMonthlyCandidate?: boolean;
  isYearlyCandidate?: boolean;
  manualProtected?: boolean;
}

export function buildInitialLifecycleRecord(
  params: BuildInitialLifecycleRecordParams
): LifecycleRecord {
  const policy = params.policy || DEFAULT_RETENTION_POLICY;
  const now = params.nowUtc || new Date().toISOString();

  const classification = classifyRetention({
    backupType: params.manifest.capture.backupType,
    scheduledAtUtc: params.manifest.capture.scheduledAt,
    policy,
    isWeeklyCandidate: params.isWeeklyCandidate,
    isMonthlyCandidate: params.isMonthlyCandidate,
    isYearlyCandidate: params.isYearlyCandidate,
    manualProtected: params.manualProtected,
  });

  const record: LifecycleRecord = {
    recordType: LIFECYCLE_RECORD_TYPE,
    schemaVersion: LIFECYCLE_RECORD_SCHEMA_VERSION,
    backupId: params.manifest.identity.backupId,
    lifecycleState: 'ACTIVE',
    retentionClasses: classification.retentionClasses,
    createdAt: params.manifest.capture.completedAt,
    expiresAt: classification.expiresAt,
    markedExpiredAt: null,
    deletedAt: null,
    protection: {
      deletionProtected:
        classification.retentionClasses.includes('MANUAL_PROTECTED') ||
        classification.retentionClasses.includes('PRE_CHANGE'),
      protectionReason: classification.protectionReason,
    },
    lastEvaluatedAt: now,
  };

  const validation = validateLifecycleRecord(record);
  if (!validation.valid) {
    throw new Error(`Cannot build invalid LifecycleRecord: ${validation.errors.join(', ')}`);
  }

  return record;
}

export interface DeriveConservativeStateParams {
  manifest: CaptureManifest;
  existingLifecycleRecord?: unknown | null;
  policy?: RetentionPolicyDefaults;
  nowUtc?: string;
}

/**
 * Fail-Safe reconstruction of lifecycle state.
 * If the lifecycle record is missing, malformed, or ambiguous,
 * it returns a CONSERVATIVE ACTIVE state with protection enabled.
 * It NEVER authorizes deletion based on reconstructed information.
 */
export function deriveConservativeLifecycleState(
  params: DeriveConservativeStateParams
): LifecycleRecord {
  const policy = params.policy || DEFAULT_RETENTION_POLICY;
  const now = params.nowUtc || new Date().toISOString();

  // If valid existing record exists, check if it is completely safe
  if (params.existingLifecycleRecord) {
    const val = validateLifecycleRecord(params.existingLifecycleRecord);
    if (val.valid && val.data) {
      return {
        ...val.data,
        lastEvaluatedAt: now,
      };
    }
  }

  // FAIL SAFE: Reconstruct derived current state from manifest capture date
  const classification = classifyRetention({
    backupType: params.manifest.capture.backupType,
    scheduledAtUtc: params.manifest.capture.scheduledAt,
    policy,
  });

  return {
    recordType: LIFECYCLE_RECORD_TYPE,
    schemaVersion: LIFECYCLE_RECORD_SCHEMA_VERSION,
    backupId: params.manifest.identity.backupId,
    lifecycleState: 'ACTIVE', // Conservative fail-safe: keep active
    retentionClasses: classification.retentionClasses,
    createdAt: params.manifest.capture.completedAt,
    expiresAt: classification.expiresAt,
    markedExpiredAt: null,
    deletedAt: null,
    protection: {
      deletionProtected: true, // Fail-safe: protect against deletion
      protectionReason: 'Conservative fail-safe retention: reconstructed state protected against deletion',
    },
    lastEvaluatedAt: now,
  };
}

export interface EvaluateDeletionEligibilityParams {
  lifecycleRecord: LifecycleRecord;
  manifest: CaptureManifest;
  verificationRecords?: VerificationRecord[];
  allActiveManifests?: CaptureManifest[];
  policy?: RetentionPolicyDefaults;
  nowUtc?: string;
}

/**
 * Pure decision evaluator for deletion eligibility.
 * NO filesystem mutations or deletions are executed.
 */
export function evaluateDeletionEligibility(
  params: EvaluateDeletionEligibilityParams
): DeletionEligibilityResult {
  const policy = params.policy || DEFAULT_RETENTION_POLICY;
  const now = new Date(params.nowUtc || new Date().toISOString());
  const reasons: string[] = [];

  // 1. Artifact must exist and be valid
  if (!params.manifest || params.manifest.artifact.sizeBytes <= 0) {
    reasons.push('Manifest or artifact data is invalid or missing');
  }

  // 2. Lifecycle state must be EXPIRED
  if (params.lifecycleRecord.lifecycleState !== 'EXPIRED') {
    reasons.push(
      `Lifecycle state is "${params.lifecycleRecord.lifecycleState}", must be strictly "EXPIRED"`
    );
  }

  // 3. Expiration threshold check: now must be >= expiresAt
  const expiresAtDate = new Date(params.lifecycleRecord.expiresAt);
  if (now.getTime() < expiresAtDate.getTime()) {
    reasons.push(
      `Backup has not reached its scheduled expiration date (expiresAt: ${params.lifecycleRecord.expiresAt})`
    );
  }

  // 4. Grace period check: markedExpiredAt must be present and >= 72h ago
  if (!params.lifecycleRecord.markedExpiredAt) {
    reasons.push('Backup has not been marked as EXPIRED with a valid markedExpiredAt timestamp');
  } else {
    const markedDate = new Date(params.lifecycleRecord.markedExpiredAt);
    const elapsedMs = now.getTime() - markedDate.getTime();
    const requiredMs = policy.gracePeriodHours * 3600 * 1000;

    if (elapsedMs < requiredMs) {
      const remainingHours = Math.max(0, (requiredMs - elapsedMs) / (3600 * 1000)).toFixed(1);
      reasons.push(
        `Grace period of ${policy.gracePeriodHours}h has not elapsed (remaining: ${remainingHours}h)`
      );
    }
  }

  // 5. Explicit protection flag check
  if (params.lifecycleRecord.protection.deletionProtected) {
    reasons.push(
      `Deletion protection is active: ${params.lifecycleRecord.protection.protectionReason || 'unspecified reason'}`
    );
  }

  // 6. Active PRE_CHANGE check
  if (params.lifecycleRecord.retentionClasses.includes('PRE_CHANGE')) {
    reasons.push('Backup holds PRE_CHANGE class which is protected against automated deletion');
  }

  // 7. Active MANUAL_PROTECTED check
  if (params.lifecycleRecord.retentionClasses.includes('MANUAL_PROTECTED')) {
    reasons.push('Backup holds MANUAL_PROTECTED class which requires explicit administrative release');
  }

  // 8. Sole MONTHLY Immunity check
  if (params.lifecycleRecord.retentionClasses.includes('MONTHLY') && params.allActiveManifests) {
    const candidateMonthKey = params.manifest.capture.scheduledAt.slice(0, 7); // YYYY-MM
    const otherMonthlyForSameMonth = params.allActiveManifests.filter((m) => {
      if (m.identity.backupId === params.manifest.identity.backupId) return false;
      const mMonthKey = m.capture.scheduledAt.slice(0, 7);
      return mMonthKey === candidateMonthKey && m.capture.backupType === 'DAILY';
    });

    if (otherMonthlyForSameMonth.length === 0) {
      reasons.push(
        `Immunity rule violation: cannot delete the sole MONTHLY representative for calendar month "${candidateMonthKey}" within retention window`
      );
    }
  }

  // 9. Sole YEARLY Immunity check
  if (params.lifecycleRecord.retentionClasses.includes('YEARLY') && params.allActiveManifests) {
    const candidateYearKey = params.manifest.capture.scheduledAt.slice(0, 4); // YYYY
    const otherYearlyForSameYear = params.allActiveManifests.filter((m) => {
      if (m.identity.backupId === params.manifest.identity.backupId) return false;
      const mYearKey = m.capture.scheduledAt.slice(0, 4);
      return mYearKey === candidateYearKey && m.capture.backupType === 'DAILY';
    });

    if (otherYearlyForSameYear.length === 0) {
      reasons.push(
        `Immunity rule violation: cannot delete the sole YEARLY representative for calendar year "${candidateYearKey}" within retention window`
      );
    }
  }

  // 10. Last Verified Backup Immunity
  if (params.allActiveManifests && params.verificationRecords) {
    const verifiedBackupIds = new Set(
      params.verificationRecords
        .filter((v) => v.state === 'VERIFIED')
        .map((v) => v.backupId)
    );

    const isThisBackupVerified = verifiedBackupIds.has(params.manifest.identity.backupId);

    if (isThisBackupVerified) {
      // Check if there are any other verified backups in allActiveManifests
      const otherVerifiedManifests = params.allActiveManifests.filter(
        (m) =>
          m.identity.backupId !== params.manifest.identity.backupId &&
          verifiedBackupIds.has(m.identity.backupId)
      );

      if (otherVerifiedManifests.length === 0) {
        reasons.push(
          'Immunity rule violation: cannot delete the sole remaining VERIFIED backup in storage'
        );
      }
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}
