import type {
  CaptureManifest,
  LifecycleRecord,
  VerificationRecord,
  OrphanRecord,
  BackupType,
} from './types.ts';
import {
  CAPTURE_MANIFEST_TYPE,
  LIFECYCLE_RECORD_TYPE,
  VERIFICATION_RECORD_TYPE,
  ORPHAN_RECORD_TYPE,
  SUPPORTED_CAPTURE_MANIFEST_SCHEMA_VERSIONS,
  BACKUP_TYPES,
  RETENTION_CLASSES,
  LIFECYCLE_STATES,
  VERIFICATION_STATES,
  VERIFICATION_TYPES,
  ORPHAN_STATES,
  INTERNAL_TABLE_PREFIXES,
} from './constants.ts';
import { isValidSha256 } from './hashing.ts';
import { isValidBackupId } from './ids.ts';
import { compareCanonicalStrings } from './naming.ts';

export interface ValidationResult<T> {
  valid: boolean;
  errors: string[];
  data?: T;
}

// Canonical ISO-8601 UTC timestamp regex ending strictly in 'Z'
const STRICT_ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

export function isValidIsoUtcTimestamp(val: unknown): boolean {
  if (typeof val !== 'string' || !val.trim()) return false;
  const trimmed = val.trim();
  if (!STRICT_ISO_UTC_REGEX.test(trimmed)) return false;
  const d = new Date(trimmed);
  return !Number.isNaN(d.getTime());
}

/**
 * Determines whether a table name represents an application or user table.
 *
 * Rejects engine and provider internal tables:
 * - SQLite internal tables (prefixed with "sqlite_")
 * - Cloudflare D1 internal tables (prefixed with "_cf_")
 * - Empty strings or non-string values
 *
 * Performs deterministic, locale-independent ASCII lowercasing.
 */
export function isApplicationTableName(name: unknown): name is string {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  for (const prefix of INTERNAL_TABLE_PREFIXES) {
    if (lower.startsWith(prefix)) {
      return false;
    }
  }

  return true;
}

export function normalizeTableInventory(tables: string[]): string[] {
  if (!Array.isArray(tables)) {
    throw new Error('tables must be an array');
  }
  const unique = Array.from(new Set(tables.map((t) => t.trim()))).filter(isApplicationTableName);
  return unique.sort(compareCanonicalStrings);
}

export function validateTableInventory(tables: unknown): {
  valid: boolean;
  errors: string[];
  normalized?: string[];
} {
  const errors: string[] = [];
  if (!Array.isArray(tables)) {
    return { valid: false, errors: ['tableInventory must be an array'] };
  }

  if (tables.length === 0) {
    errors.push('tableInventory must not be empty');
  }

  const seen = new Set<string>();
  let isSorted = true;

  for (let i = 0; i < tables.length; i++) {
    const item = tables[i];
    if (typeof item !== 'string' || !item.trim()) {
      errors.push(`tableInventory[${i}] must be a non-empty string`);
      continue;
    }
    const trimmed = item.trim();

    if (!isApplicationTableName(trimmed)) {
      errors.push(`tableInventory contains internal engine/provider table: "${trimmed}"`);
    }

    if (seen.has(trimmed)) {
      errors.push(`tableInventory contains duplicate table: "${trimmed}"`);
    }
    seen.add(trimmed);

    if (i > 0 && typeof tables[i - 1] === 'string') {
      const prev = tables[i - 1].trim();
      if (compareCanonicalStrings(prev, trimmed) > 0) {
        isSorted = false;
      }
    }
  }

  if (!isSorted) {
    errors.push('tableInventory must be deterministically sorted in lexicographical order');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], normalized: Array.from(seen) };
}

export function validateTableCountParity(
  inventory: string[],
  counts: unknown
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) {
    return { valid: false, errors: ['tableCounts must be a non-null object'] };
  }

  const countObj = counts as Record<string, unknown>;
  const countKeys = Object.keys(countObj);

  // Validate values: non-negative finite integers
  for (const key of countKeys) {
    const val = countObj[key];
    if (
      typeof val !== 'number' ||
      !Number.isFinite(val) ||
      !Number.isInteger(val) ||
      val < 0
    ) {
      errors.push(`tableCounts["${key}"] must be a non-negative integer, received: ${String(val)}`);
    }
  }

  // Validate exact key parity
  const sortedInventory = [...inventory].sort(compareCanonicalStrings);

  const missingInCounts = sortedInventory.filter((t) => !countKeys.includes(t));
  const extraInCounts = countKeys.filter((t) => !inventory.includes(t));

  if (missingInCounts.length > 0) {
    errors.push(
      `tableCounts is missing keys present in tableInventory: ${missingInCounts.join(', ')}`
    );
  }
  if (extraInCounts.length > 0) {
    errors.push(
      `tableCounts contains keys not present in tableInventory: ${extraInCounts.join(', ')}`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCaptureManifest(raw: unknown): ValidationResult<CaptureManifest> {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Capture Manifest must be a non-null object'] };
  }

  const m = raw as Record<string, unknown>;

  // 1. Root Contract Identity
  if (m.manifestType !== CAPTURE_MANIFEST_TYPE) {
    errors.push(
      `Invalid or missing manifestType: expected "${CAPTURE_MANIFEST_TYPE}", received "${String(m.manifestType)}"`
    );
  }

  if (
    typeof m.schemaVersion !== 'string' ||
    !SUPPORTED_CAPTURE_MANIFEST_SCHEMA_VERSIONS.includes(
      m.schemaVersion as (typeof SUPPORTED_CAPTURE_MANIFEST_SCHEMA_VERSIONS)[number]
    )
  ) {
    errors.push(
      `Unsupported or missing schemaVersion: received "${String(m.schemaVersion)}", supported: ${SUPPORTED_CAPTURE_MANIFEST_SCHEMA_VERSIONS.join(', ')}`
    );
  }

  // 2. Identity
  const identity = m.identity as Record<string, unknown> | undefined;
  if (!identity || typeof identity !== 'object' || Array.isArray(identity)) {
    errors.push('Missing "identity" block');
  } else {
    if (!isValidBackupId(identity.backupId)) {
      errors.push(`identity.backupId is invalid or malformed: "${String(identity.backupId)}"`);
    }
    if (typeof identity.jobAttemptId !== 'string' || !identity.jobAttemptId.trim()) {
      errors.push('identity.jobAttemptId must be a non-empty string');
    }
    if (
      typeof identity.attemptNumber !== 'number' ||
      !Number.isFinite(identity.attemptNumber) ||
      !Number.isInteger(identity.attemptNumber) ||
      identity.attemptNumber < 1
    ) {
      errors.push('identity.attemptNumber must be an integer >= 1');
    }
  }

  // 3. Context
  const context = m.context as Record<string, unknown> | undefined;
  if (!context || typeof context !== 'object' || Array.isArray(context)) {
    errors.push('Missing "context" block');
  } else {
    if (typeof context.environment !== 'string' || !context.environment.trim()) {
      errors.push('context.environment must be a non-empty string');
    }
    if (typeof context.databaseName !== 'string' || !context.databaseName.trim()) {
      errors.push('context.databaseName must be a non-empty string');
    }
    if (typeof context.databaseId !== 'string' || !context.databaseId.trim()) {
      errors.push('context.databaseId must be a non-empty string');
    }
    if (typeof context.tenantId !== 'string' || !context.tenantId.trim()) {
      errors.push('context.tenantId must be a non-empty string');
    }

    // Optional metadata: sourceCommit, workerVersion
    if (context.sourceCommit !== null && typeof context.sourceCommit !== 'string') {
      errors.push('context.sourceCommit must be a string or null');
    }
    if (context.workerVersion !== null && typeof context.workerVersion !== 'string') {
      errors.push('context.workerVersion must be a string or null');
    }

    // Optional databaseSchema
    const ds = context.databaseSchema as Record<string, unknown> | undefined;
    if (!ds || typeof ds !== 'object' || Array.isArray(ds)) {
      errors.push('context.databaseSchema must be an object');
    } else {
      if (ds.latestMigration !== null && typeof ds.latestMigration !== 'string') {
        errors.push('context.databaseSchema.latestMigration must be a string or null');
      }
      if (
        ds.migrationCount !== null &&
        (typeof ds.migrationCount !== 'number' ||
          !Number.isFinite(ds.migrationCount) ||
          !Number.isInteger(ds.migrationCount) ||
          ds.migrationCount < 0)
      ) {
        errors.push(
          'context.databaseSchema.migrationCount must be a non-negative integer or null'
        );
      }
    }
  }

  // 4. Database Snapshot Metadata
  const snapshot = m.databaseSnapshot as Record<string, unknown> | undefined;
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    errors.push('Missing "databaseSnapshot" block');
  } else {
    const invRes = validateTableInventory(snapshot.tableInventory);
    if (!invRes.valid) {
      errors.push(...invRes.errors);
    } else {
      const parityRes = validateTableCountParity(
        snapshot.tableInventory as string[],
        snapshot.tableCounts
      );
      if (!parityRes.valid) {
        errors.push(...parityRes.errors);
      }
    }
  }

  // 5. Artifact
  const artifact = m.artifact as Record<string, unknown> | undefined;
  if (!artifact || typeof artifact !== 'object' || Array.isArray(artifact)) {
    errors.push('Missing "artifact" block');
  } else {
    if (typeof artifact.filename !== 'string' || !artifact.filename.trim()) {
      errors.push('artifact.filename must be a non-empty string');
    }
    if (typeof artifact.r2Key !== 'string' || !artifact.r2Key.trim()) {
      errors.push('artifact.r2Key must be a non-empty string');
    }
    if (
      typeof artifact.sizeBytes !== 'number' ||
      !Number.isFinite(artifact.sizeBytes) ||
      !Number.isInteger(artifact.sizeBytes) ||
      artifact.sizeBytes <= 0
    ) {
      errors.push('artifact.sizeBytes must be an integer > 0');
    }
    if (!isValidSha256(artifact.sha256)) {
      errors.push('artifact.sha256 must be a valid 64-character hexadecimal string');
    }
    if (typeof artifact.mimeType !== 'string' || !artifact.mimeType.trim()) {
      errors.push('artifact.mimeType must be a non-empty string');
    }
  }

  // 6. Capture Timestamps (strict ISO-8601 UTC and chronological order)
  const capture = m.capture as Record<string, unknown> | undefined;
  if (!capture || typeof capture !== 'object' || Array.isArray(capture)) {
    errors.push('Missing "capture" block');
  } else {
    if (!BACKUP_TYPES.includes(capture.backupType as BackupType)) {
      errors.push(
        `capture.backupType is invalid: received "${String(capture.backupType)}", allowed: ${BACKUP_TYPES.join(', ')}`
      );
    }

    const scheduledValid = isValidIsoUtcTimestamp(capture.scheduledAt);
    const startedValid = isValidIsoUtcTimestamp(capture.startedAt);
    const completedValid = isValidIsoUtcTimestamp(capture.completedAt);

    if (!scheduledValid) {
      errors.push('capture.scheduledAt must be a valid ISO 8601 UTC timestamp ending in Z');
    }
    if (!startedValid) {
      errors.push('capture.startedAt must be a valid ISO 8601 UTC timestamp ending in Z');
    }
    if (!completedValid) {
      errors.push('capture.completedAt must be a valid ISO 8601 UTC timestamp ending in Z');
    }

    if (startedValid && completedValid) {
      const startedMs = new Date(capture.startedAt as string).getTime();
      const completedMs = new Date(capture.completedAt as string).getTime();
      if (startedMs > completedMs) {
        errors.push('capture.startedAt cannot be after capture.completedAt');
      }
    }

    if (scheduledValid && completedValid) {
      const scheduledMs = new Date(capture.scheduledAt as string).getTime();
      const completedMs = new Date(capture.completedAt as string).getTime();
      if (scheduledMs > completedMs) {
        errors.push('capture.scheduledAt cannot be after capture.completedAt');
      }
    }
  }

  // 7. Audit
  const audit = m.audit as Record<string, unknown> | undefined;
  if (!audit || typeof audit !== 'object' || Array.isArray(audit)) {
    errors.push('Missing "audit" block');
  } else {
    if (typeof audit.createdBy !== 'string' || !audit.createdBy.trim()) {
      errors.push('audit.createdBy must be a non-empty string');
    }
    if (typeof audit.triggerType !== 'string' || !audit.triggerType.trim()) {
      errors.push('audit.triggerType must be a non-empty string');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: m as unknown as CaptureManifest };
}

export function validateLifecycleRecord(raw: unknown): ValidationResult<LifecycleRecord> {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Lifecycle Record must be a non-null object'] };
  }

  const r = raw as Record<string, unknown>;

  if (r.recordType !== LIFECYCLE_RECORD_TYPE) {
    errors.push(`Invalid recordType: expected "${LIFECYCLE_RECORD_TYPE}"`);
  }
  if (!isValidBackupId(r.backupId)) {
    errors.push(`Invalid backupId: "${String(r.backupId)}"`);
  }
  if (!LIFECYCLE_STATES.includes(r.lifecycleState as (typeof LIFECYCLE_STATES)[number])) {
    errors.push(`Invalid lifecycleState: "${String(r.lifecycleState)}"`);
  }
  if (!Array.isArray(r.retentionClasses) || r.retentionClasses.length === 0) {
    errors.push('retentionClasses must be a non-empty array');
  } else {
    for (const c of r.retentionClasses) {
      if (!RETENTION_CLASSES.includes(c as (typeof RETENTION_CLASSES)[number])) {
        errors.push(`Invalid retentionClass: "${String(c)}"`);
      }
    }
  }
  if (!isValidIsoUtcTimestamp(r.createdAt)) {
    errors.push('createdAt must be a valid ISO 8601 UTC timestamp ending in Z');
  }
  if (!isValidIsoUtcTimestamp(r.expiresAt)) {
    errors.push('expiresAt must be a valid ISO 8601 UTC timestamp ending in Z');
  }
  if (r.markedExpiredAt !== null && !isValidIsoUtcTimestamp(r.markedExpiredAt)) {
    errors.push('markedExpiredAt must be a valid ISO 8601 UTC timestamp ending in Z or null');
  }
  if (r.deletedAt !== null && !isValidIsoUtcTimestamp(r.deletedAt)) {
    errors.push('deletedAt must be a valid ISO 8601 UTC timestamp ending in Z or null');
  }
  const protection = r.protection as Record<string, unknown> | undefined;
  if (!protection || typeof protection !== 'object' || Array.isArray(protection)) {
    errors.push('Missing "protection" block');
  } else {
    if (typeof protection.deletionProtected !== 'boolean') {
      errors.push('protection.deletionProtected must be a boolean');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: r as unknown as LifecycleRecord };
}

export function validateVerificationRecord(raw: unknown): ValidationResult<VerificationRecord> {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Verification Record must be a non-null object'] };
  }

  const v = raw as Record<string, unknown>;

  if (v.recordType !== VERIFICATION_RECORD_TYPE) {
    errors.push(`Invalid recordType: expected "${VERIFICATION_RECORD_TYPE}"`);
  }
  if (typeof v.verificationId !== 'string' || !v.verificationId.trim()) {
    errors.push('verificationId must be a non-empty string');
  }
  if (!isValidBackupId(v.backupId)) {
    errors.push(`Invalid backupId: "${String(v.backupId)}"`);
  }
  if (!VERIFICATION_TYPES.includes(v.verificationType as (typeof VERIFICATION_TYPES)[number])) {
    errors.push(`Invalid verificationType: "${String(v.verificationType)}"`);
  }
  if (!VERIFICATION_STATES.includes(v.state as (typeof VERIFICATION_STATES)[number])) {
    errors.push(`Invalid state: "${String(v.state)}"`);
  }
  if (!isValidIsoUtcTimestamp(v.startedAt)) {
    errors.push('startedAt must be a valid ISO 8601 UTC timestamp ending in Z');
  }
  if (v.completedAt !== null && !isValidIsoUtcTimestamp(v.completedAt)) {
    errors.push('completedAt must be a valid ISO 8601 UTC timestamp ending in Z or null');
  }
  if (v.durationMs !== null && (typeof v.durationMs !== 'number' || !Number.isFinite(v.durationMs) || v.durationMs < 0)) {
    errors.push('durationMs must be a non-negative finite number or null');
  }

  if (v.completedAt !== null && isValidIsoUtcTimestamp(v.startedAt) && isValidIsoUtcTimestamp(v.completedAt)) {
    const startMs = new Date(v.startedAt as string).getTime();
    const endMs = new Date(v.completedAt as string).getTime();
    if (startMs > endMs) {
      errors.push('startedAt cannot be after completedAt');
    }
  }

  if (!v.checks || typeof v.checks !== 'object' || Array.isArray(v.checks)) {
    errors.push('Missing "checks" block');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: v as unknown as VerificationRecord };
}

export function validateOrphanRecord(raw: unknown): ValidationResult<OrphanRecord> {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Orphan Record must be a non-null object'] };
  }

  const o = raw as Record<string, unknown>;

  if (o.recordType !== ORPHAN_RECORD_TYPE) {
    errors.push(`Invalid recordType: expected "${ORPHAN_RECORD_TYPE}"`);
  }
  if (typeof o.orphanId !== 'string' || !o.orphanId.trim()) {
    errors.push('orphanId must be a non-empty string');
  }
  if (typeof o.objectKey !== 'string' || !o.objectKey.trim()) {
    errors.push('objectKey must be a non-empty string');
  }
  if (!isValidIsoUtcTimestamp(o.firstSeenAt)) {
    errors.push('firstSeenAt must be a valid ISO 8601 UTC timestamp ending in Z');
  }
  if (!isValidIsoUtcTimestamp(o.lastSeenAt)) {
    errors.push('lastSeenAt must be a valid ISO 8601 UTC timestamp ending in Z');
  }
  if (
    typeof o.sizeBytes !== 'number' ||
    !Number.isFinite(o.sizeBytes) ||
    !Number.isInteger(o.sizeBytes) ||
    o.sizeBytes < 0
  ) {
    errors.push('sizeBytes must be an integer >= 0');
  }
  if (o.sha256 !== null && !isValidSha256(o.sha256)) {
    errors.push('sha256 must be a valid 64-hex string or null');
  }
  if (!ORPHAN_STATES.includes(o.status as (typeof ORPHAN_STATES)[number])) {
    errors.push(`Invalid status: "${String(o.status)}"`);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: o as unknown as OrphanRecord };
}
