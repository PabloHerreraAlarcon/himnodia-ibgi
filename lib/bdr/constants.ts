export const CAPTURE_MANIFEST_TYPE = 'himnodia-bdr-capture-manifest' as const;
export const LIFECYCLE_RECORD_TYPE = 'himnodia-bdr-lifecycle-record' as const;
export const VERIFICATION_RECORD_TYPE = 'himnodia-bdr-verification-record' as const;
export const ORPHAN_RECORD_TYPE = 'himnodia-bdr-orphan-record' as const;

export const CAPTURE_MANIFEST_SCHEMA_VERSION = '1.0.0' as const;
export const LIFECYCLE_RECORD_SCHEMA_VERSION = '1.0.0' as const;
export const VERIFICATION_RECORD_SCHEMA_VERSION = '1.0.0' as const;
export const ORPHAN_RECORD_SCHEMA_VERSION = '1.0.0' as const;

export const SUPPORTED_CAPTURE_MANIFEST_SCHEMA_VERSIONS = ['1.0.0'] as const;

export const BACKUP_TYPES = ['DAILY', 'PRE_CHANGE', 'MANUAL_EMERGENCY'] as const;

export const RETENTION_CLASSES = [
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'YEARLY',
  'PRE_CHANGE',
  'MANUAL_PROTECTED',
] as const;

export const ARTIFACT_STATES = [
  'REQUESTED',
  'EXPORTING',
  'EXPORTED',
  'VALIDATING',
  'VALID',
  'FAILED',
] as const;

export const VERIFICATION_STATES = [
  'UNVERIFIED',
  'VERIFYING',
  'VERIFIED',
  'FAILED',
] as const;

export const VERIFICATION_TYPES = [
  'QUICK_RESTORE_SQLITE',
  'FULL_RESTORE_D1',
] as const;

export const LIFECYCLE_STATES = [
  'ACTIVE',
  'EXPIRED',
  'DELETED',
] as const;

export const HEALTH_STATES = [
  'HEALTHY',
  'WARNING',
  'DEGRADED',
  'CRITICAL',
] as const;

export const ORPHAN_STATES = [
  'DETECTED',
  'INVESTIGATING',
  'RECONCILED',
  'AUTHORIZED_FOR_EXPIRATION',
] as const;

export interface RetentionPolicyDefaults {
  dailyDays: number;
  weeklyDays: number;
  monthlyDays: number;
  yearlyDays: number;
  preChangeDays: number;
  manualProtectedDays: number;
  gracePeriodHours: number;
}

export const DEFAULT_RETENTION_POLICY: RetentionPolicyDefaults = {
  dailyDays: 7,
  weeklyDays: 28,
  monthlyDays: 365,
  yearlyDays: 1825, // 5 years
  preChangeDays: 90,
  manualProtectedDays: 60,
  gracePeriodHours: 72,
};

export const INTERNAL_TABLE_PREFIXES = ['sqlite_', '_cf_'] as const;
