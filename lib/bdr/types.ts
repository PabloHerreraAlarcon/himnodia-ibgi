import type {
  BACKUP_TYPES,
  RETENTION_CLASSES,
  ARTIFACT_STATES,
  VERIFICATION_STATES,
  VERIFICATION_TYPES,
  LIFECYCLE_STATES,
  HEALTH_STATES,
  ORPHAN_STATES,
  CAPTURE_MANIFEST_TYPE,
  CAPTURE_MANIFEST_SCHEMA_VERSION,
  LIFECYCLE_RECORD_TYPE,
  LIFECYCLE_RECORD_SCHEMA_VERSION,
  VERIFICATION_RECORD_TYPE,
  VERIFICATION_RECORD_SCHEMA_VERSION,
  ORPHAN_RECORD_TYPE,
  ORPHAN_RECORD_SCHEMA_VERSION,
} from './constants.ts';

export type BackupType = (typeof BACKUP_TYPES)[number];
export type RetentionClass = (typeof RETENTION_CLASSES)[number];
export type ArtifactState = (typeof ARTIFACT_STATES)[number];
export type VerificationState = (typeof VERIFICATION_STATES)[number];
export type VerificationType = (typeof VERIFICATION_TYPES)[number];
export type LifecycleState = (typeof LIFECYCLE_STATES)[number];
export type HealthState = (typeof HEALTH_STATES)[number];
export type OrphanState = (typeof ORPHAN_STATES)[number];

export interface DatabaseSchemaMetadata {
  latestMigration: string | null;
  migrationCount: number | null;
}

export interface DatabaseSnapshotMetadata {
  tableInventory: string[];
  tableCounts: Record<string, number>;
}

export interface CaptureManifestIdentity {
  backupId: string;
  jobAttemptId: string;
  attemptNumber: number;
}

export interface CaptureManifestContext {
  environment: string;
  databaseName: string;
  databaseId: string;
  tenantId: string;
  sourceCommit: string | null;
  workerVersion: string | null;
  databaseSchema: DatabaseSchemaMetadata;
}

export interface CaptureManifestArtifact {
  filename: string;
  r2Key: string;
  sizeBytes: number;
  sha256: string;
  mimeType: string;
}

export interface CaptureManifestCapture {
  backupType: BackupType;
  scheduledAt: string;
  startedAt: string;
  completedAt: string;
}

export interface CaptureManifestAudit {
  createdBy: string;
  triggerType: string;
}

export interface CaptureManifest {
  manifestType: typeof CAPTURE_MANIFEST_TYPE;
  schemaVersion: typeof CAPTURE_MANIFEST_SCHEMA_VERSION;
  identity: CaptureManifestIdentity;
  context: CaptureManifestContext;
  databaseSnapshot: DatabaseSnapshotMetadata;
  artifact: CaptureManifestArtifact;
  capture: CaptureManifestCapture;
  audit: CaptureManifestAudit;
}

export interface VerificationChecks {
  sha256Match: boolean;
  integrityCheck: string;
  foreignKeyViolations: number;
  tablesDiscovered: number;
  dynamicTablesMatched: boolean;
  invariantsPassed: boolean;
  orphanRecordsDetected: number;
}

export interface VerificationRecord {
  recordType: typeof VERIFICATION_RECORD_TYPE;
  schemaVersion: typeof VERIFICATION_RECORD_SCHEMA_VERSION;
  verificationId: string;
  backupId: string;
  verificationType: VerificationType;
  environment: string;
  state: VerificationState;
  startedAt: string;
  completedAt: string | null;
  durationMs: number | null;
  checks: VerificationChecks;
  failureReason: string | null;
}

export interface LifecycleProtection {
  deletionProtected: boolean;
  protectionReason: string | null;
}

export interface LifecycleRecord {
  recordType: typeof LIFECYCLE_RECORD_TYPE;
  schemaVersion: typeof LIFECYCLE_RECORD_SCHEMA_VERSION;
  backupId: string;
  lifecycleState: LifecycleState;
  retentionClasses: RetentionClass[];
  createdAt: string;
  expiresAt: string;
  markedExpiredAt: string | null;
  deletedAt: string | null;
  protection: LifecycleProtection;
  lastEvaluatedAt: string;
}

export interface OrphanRecord {
  recordType: typeof ORPHAN_RECORD_TYPE;
  schemaVersion: typeof ORPHAN_RECORD_SCHEMA_VERSION;
  orphanId: string;
  objectKey: string;
  firstSeenAt: string;
  lastSeenAt: string;
  sizeBytes: number;
  sha256: string | null;
  candidateBackupId: string | null;
  reason: string;
  status: OrphanState;
}

export interface DeletionEligibilityResult {
  eligible: boolean;
  reasons: string[];
}
