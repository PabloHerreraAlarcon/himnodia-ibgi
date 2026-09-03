import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

import {
  CAPTURE_MANIFEST_TYPE,
  CAPTURE_MANIFEST_SCHEMA_VERSION,
  buildBackupId,
  parseBackupId,
  createJobAttemptId,
  isValidBackupId,
  isValidJobAttemptId,
  buildSnapshotFilename,
  buildSnapshotObjectKey,
  buildManifestObjectKey,
  buildLifecycleObjectKey,
  buildVerificationObjectKey,
  buildOrphanObjectKey,
  sanitizePathComponent,
  sha256Buffer,
  sha256File,
  isValidSha256,
  normalizeTableInventory,
  validateTableInventory,
  validateTableCountParity,
  validateCaptureManifest,
  isValidIsoUtcTimestamp,
  buildCaptureManifest,
  classifyRetention,
  buildInitialLifecycleRecord,
  deriveConservativeLifecycleState,
  evaluateDeletionEligibility,
  buildVerificationRecord,
  createOrphanRecord,
  transitionOrphanStatus,
  isOrphanEligibleForGfsEvaluation,
  CRITICAL_DATABASE_INVARIANTS,
} from '../lib/bdr/index.ts';

// Helper to create valid base CaptureManifest params
function createValidManifestParams() {
  return {
    backupId: 'himnodia:production:himnodia-ibgi:daily:2026-09-04',
    jobAttemptId: 'att-00000000-0000-4000-8000-000000000001',
    attemptNumber: 1,
    environment: 'production',
    databaseName: 'himnodia-ibgi-production',
    databaseId: 'test-db-id',
    tenantId: 'ibgi',
    sourceCommit: '0123456789abcdef0123456789abcdef01234567',
    workerVersion: null,
    databaseSchema: {
      latestMigration: '0018_test',
      migrationCount: 18,
    },
    tableInventory: ['audit_log', 'songs', 'users'],
    tableCounts: {
      audit_log: 10,
      songs: 182,
      users: 5,
    },
    filename: 'himnodia-production-daily-2026-09-04T03-00-00Z.sql',
    r2Key: 'v1/environments/production/databases/himnodia-ibgi/snapshots/2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.sql',
    sizeBytes: 1024,
    sha256: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    mimeType: 'application/sql',
    backupType: 'DAILY',
    scheduledAt: '2026-09-04T03:00:00.000Z',
    startedAt: '2026-09-04T03:00:05.000Z',
    completedAt: '2026-09-04T03:00:15.000Z',
    createdBy: 'github-actions:backup-d1',
    triggerType: 'scheduled_cron',
  };
}

// =========================================================================
// A. MANIFEST TESTS & RUNTIME IMMUTABILITY
// =========================================================================

test('A.1: buildCaptureManifest builds valid manifest and preserves exact types', () => {
  const params = createValidManifestParams();
  const manifest = buildCaptureManifest(params);

  assert.equal(manifest.manifestType, CAPTURE_MANIFEST_TYPE);
  assert.equal(manifest.schemaVersion, CAPTURE_MANIFEST_SCHEMA_VERSION);
  assert.equal(manifest.identity.backupId, params.backupId);
  assert.equal(manifest.identity.jobAttemptId, params.jobAttemptId);
  assert.equal(manifest.artifact.sizeBytes, 1024);
  assert.equal(manifest.artifact.sha256, params.sha256);
  assert.equal(manifest.context.workerVersion, null);
  assert.equal(manifest.context.sourceCommit, params.sourceCommit);
  assert.deepEqual(manifest.databaseSnapshot.tableInventory, ['audit_log', 'songs', 'users']);
});

test('A.2: buildCaptureManifest enforces runtime immutability with deepFreeze', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  assert.equal(Object.isFrozen(manifest), true);
  assert.equal(Object.isFrozen(manifest.identity), true);
  assert.equal(Object.isFrozen(manifest.databaseSnapshot), true);

  // In strict mode, direct mutation must throw TypeError
  assert.throws(() => {
    manifest.manifestType = 'mutated';
  }, TypeError);

  assert.throws(() => {
    manifest.databaseSnapshot.tableCounts.songs = 9999;
  }, TypeError);
});

test('A.3: validateCaptureManifest rejects invalid or missing manifestType', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const invalid = { ...manifest, manifestType: 'unknown-manifest' };
  const res = validateCaptureManifest(invalid);
  assert.equal(res.valid, false);
  assert.match(res.errors[0], /Invalid or missing manifestType/);
});

test('A.4: validateCaptureManifest rejects unsupported schemaVersion', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const invalid = { ...manifest, schemaVersion: '2.0.0' };
  const res = validateCaptureManifest(invalid);
  assert.equal(res.valid, false);
  assert.match(res.errors[0], /Unsupported or missing schemaVersion/);
});

test('A.5: validateCaptureManifest rejects malformed SHA-256 and invalid sizeBytes (zero, negative, NaN, Infinity)', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());

  const badSha = { ...manifest, artifact: { ...manifest.artifact, sha256: 'not-a-sha' } };
  assert.equal(validateCaptureManifest(badSha).valid, false);

  const badSize = { ...manifest, artifact: { ...manifest.artifact, sizeBytes: -5 } };
  assert.equal(validateCaptureManifest(badSize).valid, false);

  const zeroSize = { ...manifest, artifact: { ...manifest.artifact, sizeBytes: 0 } };
  assert.equal(validateCaptureManifest(zeroSize).valid, false);

  const nanSize = { ...manifest, artifact: { ...manifest.artifact, sizeBytes: NaN } };
  assert.equal(validateCaptureManifest(nanSize).valid, false);

  const infSize = { ...manifest, artifact: { ...manifest.artifact, sizeBytes: Infinity } };
  assert.equal(validateCaptureManifest(infSize).valid, false);
});

test('A.6: validateCaptureManifest accepts null optional metadata without error', () => {
  const params = createValidManifestParams();
  params.workerVersion = null;
  params.sourceCommit = null;
  params.databaseSchema = { latestMigration: null, migrationCount: null };
  const manifest = buildCaptureManifest(params);
  const res = validateCaptureManifest(manifest);
  assert.equal(res.valid, true);
});

// =========================================================================
// B. TIMESTAMPS: STRICT CANONICAL ISO-8601 UTC AND CHRONOLOGICAL ORDER
// =========================================================================

test('B.1: isValidIsoUtcTimestamp requires strict UTC "Z" and rejects local timezone offsets', () => {
  assert.equal(isValidIsoUtcTimestamp('2026-09-04T03:00:00.000Z'), true);
  assert.equal(isValidIsoUtcTimestamp('2026-09-04T03:00:00Z'), true);

  // Rejected: timezone offset instead of Z
  assert.equal(isValidIsoUtcTimestamp('2026-09-04T03:00:00-04:00'), false);
  assert.equal(isValidIsoUtcTimestamp('2026-09-04T03:00:00+02:00'), false);

  // Rejected: missing T or Z, or arbitrary text
  assert.equal(isValidIsoUtcTimestamp('2026-09-04 03:00:00'), false);
  assert.equal(isValidIsoUtcTimestamp('invalid-date'), false);
  assert.equal(isValidIsoUtcTimestamp(null), false);
});

test('B.2: validateCaptureManifest enforces chronological order (startedAt <= completedAt)', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());

  // startedAt after completedAt
  const inverted = {
    ...manifest,
    capture: {
      ...manifest.capture,
      startedAt: '2026-09-04T03:00:20.000Z',
      completedAt: '2026-09-04T03:00:10.000Z',
    },
  };

  const res = validateCaptureManifest(inverted);
  assert.equal(res.valid, false);
  assert.match(res.errors[0], /startedAt cannot be after capture\.completedAt/);
});

// =========================================================================
// C. TABLE INVENTORY & COUNTS (FINITE INTEGERS & PARITY)
// =========================================================================

test('C.1: validateTableInventory detects duplicates, unsorted order and empty arrays', () => {
  assert.equal(validateTableInventory([]).valid, false);

  const dupes = validateTableInventory(['songs', 'users', 'songs']);
  assert.equal(dupes.valid, false);
  assert.match(dupes.errors[0], /duplicate table/);

  const unsorted = validateTableInventory(['users', 'audit_log', 'songs']);
  assert.equal(unsorted.valid, false);
  assert.match(unsorted.errors[0], /deterministically sorted/);

  const sorted = validateTableInventory(['audit_log', 'songs', 'users']);
  assert.equal(sorted.valid, true);
});

test('C.2: normalizeTableInventory deterministically sorts and deduplicates', () => {
  const raw = ['users', 'songs', 'audit_log', 'songs ', 'users'];
  const normalized = normalizeTableInventory(raw);
  assert.deepEqual(normalized, ['audit_log', 'songs', 'users']);
});

test('C.3: validateTableCountParity rejects negative, NaN, Infinity, decimal, missing or extra keys', () => {
  const inventory = ['audit_log', 'songs', 'users'];

  // Negative count
  assert.equal(validateTableCountParity(inventory, { audit_log: 1, songs: -2, users: 3 }).valid, false);

  // Decimal count
  assert.equal(validateTableCountParity(inventory, { audit_log: 1.5, songs: 2, users: 3 }).valid, false);

  // NaN and Infinity
  assert.equal(validateTableCountParity(inventory, { audit_log: NaN, songs: 2, users: 3 }).valid, false);
  assert.equal(validateTableCountParity(inventory, { audit_log: Infinity, songs: 2, users: 3 }).valid, false);

  // Missing key from inventory
  assert.equal(validateTableCountParity(inventory, { audit_log: 1, songs: 2 }).valid, false);

  // Extra key not in inventory
  assert.equal(validateTableCountParity(inventory, { audit_log: 1, songs: 2, users: 3, extra_table: 0 }).valid, false);

  // Exact parity
  assert.equal(validateTableCountParity(inventory, { audit_log: 0, songs: 100, users: 5 }).valid, true);
});

// =========================================================================
// D. IDENTIFIERS (DISAMBIGUATED DATABASE & TENANT SCOPE)
// =========================================================================

test('D.1: buildBackupId disambiguates physical database from logical tenant scope', () => {
  // Physical DB backup: no tenantScope
  const physicalId = buildBackupId({
    environment: 'production',
    database: 'himnodia-ibgi',
    backupType: 'DAILY',
    windowIdentifier: '2026-09-04',
  });

  assert.equal(physicalId, 'himnodia:production:himnodia-ibgi:daily:2026-09-04');
  const parsedPhysical = parseBackupId(physicalId);
  assert.equal(parsedPhysical.database, 'himnodia-ibgi');
  assert.equal(parsedPhysical.tenantScope, null);
  assert.equal(parsedPhysical.backupType, 'DAILY');

  // Logical Tenant export: with explicit tenantScope
  const tenantId = buildBackupId({
    environment: 'production',
    database: 'himnodia-ibgi',
    tenantScope: 'ibgi',
    backupType: 'DAILY',
    windowIdentifier: '2026-09-04',
  });

  assert.equal(tenantId, 'himnodia:production:himnodia-ibgi:tenant-ibgi:daily:2026-09-04');
  const parsedTenant = parseBackupId(tenantId);
  assert.equal(parsedTenant.database, 'himnodia-ibgi');
  assert.equal(parsedTenant.tenantScope, 'ibgi');
  assert.equal(parsedTenant.backupType, 'DAILY');
});

test('D.2: buildBackupId handles PRE_CHANGE and MANUAL_EMERGENCY with distinct labels', () => {
  const preChangeId = buildBackupId({
    environment: 'production',
    database: 'himnodia-ibgi',
    backupType: 'PRE_CHANGE',
    windowIdentifier: 'migration-0019:2026-09-10T14-00-00Z',
  });

  assert.equal(
    preChangeId,
    'himnodia:production:himnodia-ibgi:pre-change:migration-0019:2026-09-10T14-00-00Z'
  );
  assert.equal(isValidBackupId(preChangeId), true);
});

test('D.3: createJobAttemptId generates valid UUID and supports deterministic injection', () => {
  const auto = createJobAttemptId();
  assert.equal(isValidJobAttemptId(auto), true);
  assert.match(auto, /^att-[0-9a-f]{8}-[0-9a-f]{4}/);

  const injectedUuid = '550e8400-e29b-41d4-a716-446655440000';
  const injected = createJobAttemptId(injectedUuid);
  assert.equal(injected, `att-${injectedUuid}`);
  assert.equal(isValidJobAttemptId(injected), true);
});

// =========================================================================
// E. STORAGE NAMING & SEPARATION (PHYSICAL DB VS LOGICAL TENANT)
// =========================================================================

test('E.1: buildSnapshotObjectKey and buildManifestObjectKey use canonical database layout', () => {
  const filename = buildSnapshotFilename({
    environment: 'production',
    backupType: 'DAILY',
    timestampIso: '2026-09-04T03:00:00.000Z',
  });

  assert.equal(filename, 'himnodia-production-daily-2026-09-04T03-00-00Z.sql');

  // Physical DB snapshot key: databases/<database>/snapshots/...
  const physicalKey = buildSnapshotObjectKey({
    prefix: 'v1',
    environment: 'production',
    database: 'himnodia-ibgi',
    timestampIso: '2026-09-04T03:00:00.000Z',
    filename,
  });

  assert.equal(
    physicalKey,
    'v1/environments/production/databases/himnodia-ibgi/snapshots/2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.sql'
  );

  // Logical tenant snapshot key: databases/<database>/tenants/<tenant>/snapshots/...
  const tenantKey = buildSnapshotObjectKey({
    prefix: 'v1',
    environment: 'production',
    database: 'himnodia-ibgi',
    tenantScope: 'ibgi',
    timestampIso: '2026-09-04T03:00:00.000Z',
    filename,
  });

  assert.equal(
    tenantKey,
    'v1/environments/production/databases/himnodia-ibgi/tenants/ibgi/snapshots/2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.sql'
  );
});

test('E.2: sanitizePathComponent strictly rejects path traversal and dangerous characters', () => {
  assert.throws(() => sanitizePathComponent('../secret'), /Unsafe path component/);
  assert.throws(() => sanitizePathComponent('dir/sub'), /Unsafe path component/);
  assert.throws(() => sanitizePathComponent('dir\\sub'), /Unsafe path component/);
  assert.throws(() => sanitizePathComponent('null\0byte'), /Unsafe path component/);
  assert.throws(() => sanitizePathComponent('has spaces'), /Invalid characters/);
  assert.equal(sanitizePathComponent('himnodia-ibgi-prod_v1'), 'himnodia-ibgi-prod_v1');
});

// =========================================================================
// F. HASHING (SHA-256 STREAMING & BUFFER)
// =========================================================================

test('F.1: sha256Buffer computes correct cryptographic hash and isValidSha256 validates format', () => {
  const data = 'HELLO_HIMNODIA_BDR';
  const hash = sha256Buffer(data);
  assert.equal(hash.length, 64);
  assert.equal(isValidSha256(hash), true);
  assert.equal(isValidSha256('short-hash'), false);
  assert.equal(isValidSha256(''), false);
  assert.equal(isValidSha256(null), false);
});

test('F.2: sha256File streams file contents and matches buffer hash', async () => {
  const tmpDir = os.tmpdir();
  const tmpFile = path.join(tmpDir, `bdr-hash-test-${Date.now()}.sql`);
  const content = 'CREATE TABLE test (id INT); INSERT INTO test VALUES (1);';

  fs.writeFileSync(tmpFile, content, 'utf8');

  try {
    const fileHash = await sha256File(tmpFile);
    const bufHash = sha256Buffer(content);
    assert.equal(fileHash, bufHash);
    assert.equal(isValidSha256(fileHash), true);
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
});

// =========================================================================
// G. RETENTION CLASSIFICATION (GFS IN UTC)
// =========================================================================

test('G.1: classifyRetention handles DAILY and assigns WEEKLY on UTC Sundays', () => {
  // 2026-09-06 is Sunday in UTC
  const resSunday = classifyRetention({
    backupType: 'DAILY',
    scheduledAtUtc: '2026-09-06T03:00:00.000Z',
  });

  assert.deepEqual(resSunday.retentionClasses.sort(), ['DAILY', 'WEEKLY'].sort());

  // 2026-09-04 is Friday in UTC
  const resFriday = classifyRetention({
    backupType: 'DAILY',
    scheduledAtUtc: '2026-09-04T03:00:00.000Z',
  });

  assert.deepEqual(resFriday.retentionClasses, ['DAILY']);
});

test('G.2: classifyRetention assigns multiple retention classes to single physical snapshot', () => {
  // 2026-11-01 is Sunday AND first day of month in UTC
  const multi = classifyRetention({
    backupType: 'DAILY',
    scheduledAtUtc: '2026-11-01T03:00:00.000Z',
  });

  assert.deepEqual(multi.retentionClasses.sort(), ['DAILY', 'MONTHLY', 'WEEKLY'].sort());
  // Expiration must be based on MONTHLY (longest: 365 days)
  const expDate = new Date(multi.expiresAt);
  const schedDate = new Date('2026-11-01T03:00:00.000Z');
  const diffDays = Math.round((expDate.getTime() - schedDate.getTime()) / (24 * 3600 * 1000));
  assert.equal(diffDays, 365);
});

test('G.3: classifyRetention handles PRE_CHANGE and MANUAL_PROTECTED correctly', () => {
  const preChange = classifyRetention({
    backupType: 'PRE_CHANGE',
    scheduledAtUtc: '2026-09-10T14:00:00.000Z',
  });

  assert.deepEqual(preChange.retentionClasses, ['PRE_CHANGE']);

  const manual = classifyRetention({
    backupType: 'MANUAL_EMERGENCY',
    scheduledAtUtc: '2026-09-10T14:00:00.000Z',
  });

  assert.deepEqual(manual.retentionClasses, ['MANUAL_PROTECTED']);
});

// =========================================================================
// H. LIFECYCLE RECONSTRUCTION (FAIL-SAFE)
// =========================================================================

test('H.1: buildInitialLifecycleRecord sets ACTIVE state and computes expiresAt', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const lifecycle = buildInitialLifecycleRecord({ manifest });

  assert.equal(lifecycle.lifecycleState, 'ACTIVE');
  assert.equal(lifecycle.backupId, manifest.identity.backupId);
  assert.equal(lifecycle.markedExpiredAt, null);
  assert.equal(lifecycle.deletedAt, null);
});

test('H.2: deriveConservativeLifecycleState preserves fail-safe active protection on missing/ambiguous records', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());

  // Missing lifecycle record -> reconstructed conservative state
  const reconstructed = deriveConservativeLifecycleState({
    manifest,
    existingLifecycleRecord: null,
  });

  assert.equal(reconstructed.lifecycleState, 'ACTIVE');
  assert.equal(reconstructed.protection.deletionProtected, true);
  assert.match(reconstructed.protection.protectionReason || '', /fail-safe/);

  // Corrupted lifecycle record -> conservative state protected against deletion
  const corrupted = deriveConservativeLifecycleState({
    manifest,
    existingLifecycleRecord: { corrupt: true },
  });

  assert.equal(corrupted.lifecycleState, 'ACTIVE');
  assert.equal(corrupted.protection.deletionProtected, true);
});

// =========================================================================
// I. DELETION ELIGIBILITY & IMMUNITY RULES
// =========================================================================

test('I.1: evaluateDeletionEligibility denies deletion if lifecycleState is not EXPIRED', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const lifecycle = buildInitialLifecycleRecord({ manifest }); // state = ACTIVE

  const res = evaluateDeletionEligibility({
    lifecycleRecord: lifecycle,
    manifest,
  });

  assert.equal(res.eligible, false);
  assert.match(res.reasons[0], /must be strictly "EXPIRED"/);
});

test('I.2: evaluateDeletionEligibility denies deletion if current time is before expiresAt', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const lifecycle = buildInitialLifecycleRecord({ manifest });

  lifecycle.lifecycleState = 'EXPIRED';
  lifecycle.markedExpiredAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle.expiresAt = new Date('2026-09-20T00:00:00.000Z').toISOString();
  lifecycle.protection.deletionProtected = false;

  const res = evaluateDeletionEligibility({
    lifecycleRecord: lifecycle,
    manifest,
    nowUtc: '2026-09-10T00:00:00.000Z', // Before expiresAt
  });

  assert.equal(res.eligible, false);
  assert.match(res.reasons[0], /has not reached its scheduled expiration date/);
});

test('I.3: evaluateDeletionEligibility enforces 72h grace period after markedExpiredAt', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const lifecycle = buildInitialLifecycleRecord({ manifest });

  // Marked expired only 10 hours ago
  const markedAt = new Date('2026-09-10T00:00:00.000Z');
  const now = new Date('2026-09-10T10:00:00.000Z');

  lifecycle.lifecycleState = 'EXPIRED';
  lifecycle.markedExpiredAt = markedAt.toISOString();
  lifecycle.expiresAt = new Date('2026-09-09T00:00:00.000Z').toISOString();
  lifecycle.protection.deletionProtected = false;

  const res = evaluateDeletionEligibility({
    lifecycleRecord: lifecycle,
    manifest,
    nowUtc: now.toISOString(),
  });

  assert.equal(res.eligible, false);
  assert.match(res.reasons[0], /Grace period of 72h has not elapsed/);
});

test('I.4: evaluateDeletionEligibility protects sole MONTHLY representative of active month', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const lifecycle = buildInitialLifecycleRecord({ manifest });

  lifecycle.lifecycleState = 'EXPIRED';
  lifecycle.markedExpiredAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle.expiresAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle.retentionClasses = ['DAILY', 'MONTHLY'];
  lifecycle.protection.deletionProtected = false;

  const res = evaluateDeletionEligibility({
    lifecycleRecord: lifecycle,
    manifest,
    allActiveManifests: [manifest], // Sole monthly for 2026-09
    nowUtc: '2026-09-10T00:00:00.000Z',
  });

  assert.equal(res.eligible, false);
  assert.match(res.reasons[0], /sole MONTHLY representative/);
});

test('I.5: evaluateDeletionEligibility denies deletion for the sole remaining VERIFIED backup', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const lifecycle = buildInitialLifecycleRecord({ manifest });

  // Satisfy 72h grace period
  lifecycle.lifecycleState = 'EXPIRED';
  lifecycle.markedExpiredAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle.expiresAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle.protection.deletionProtected = false;

  const verRecord = buildVerificationRecord({
    verificationId: 'ver-01',
    backupId: manifest.identity.backupId,
    verificationType: 'QUICK_RESTORE_SQLITE',
    state: 'VERIFIED',
    startedAt: '2026-09-01T01:00:00.000Z',
    checks: {
      sha256Match: true,
      integrityCheck: 'ok',
      foreignKeyViolations: 0,
      tablesDiscovered: 3,
      dynamicTablesMatched: true,
      invariantsPassed: true,
      orphanRecordsDetected: 0,
    },
  });

  const res = evaluateDeletionEligibility({
    lifecycleRecord: lifecycle,
    manifest,
    verificationRecords: [verRecord],
    allActiveManifests: [manifest], // Sole backup in registry!
    nowUtc: '2026-09-10T00:00:00.000Z',
  });

  assert.equal(res.eligible, false);
  assert.match(res.reasons[0], /sole remaining VERIFIED backup/);
});

test('I.6: evaluateDeletionEligibility approves deletion when all safety prerequisites and immunity rules pass', () => {
  const manifest1 = buildCaptureManifest(createValidManifestParams());
  const params2 = createValidManifestParams();
  params2.backupId = 'himnodia:production:himnodia-ibgi:daily:2026-09-05';
  const manifest2 = buildCaptureManifest(params2);

  const lifecycle1 = buildInitialLifecycleRecord({ manifest: manifest1 });
  lifecycle1.lifecycleState = 'EXPIRED';
  lifecycle1.markedExpiredAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle1.expiresAt = new Date('2026-09-01T00:00:00.000Z').toISOString();
  lifecycle1.protection.deletionProtected = false;

  // Another backup is also verified
  const ver2 = buildVerificationRecord({
    verificationId: 'ver-02',
    backupId: manifest2.identity.backupId,
    verificationType: 'QUICK_RESTORE_SQLITE',
    state: 'VERIFIED',
    startedAt: '2026-09-05T01:00:00.000Z',
    checks: {
      sha256Match: true,
      integrityCheck: 'ok',
      foreignKeyViolations: 0,
      tablesDiscovered: 3,
      dynamicTablesMatched: true,
      invariantsPassed: true,
      orphanRecordsDetected: 0,
    },
  });

  const res = evaluateDeletionEligibility({
    lifecycleRecord: lifecycle1,
    manifest: manifest1,
    verificationRecords: [ver2],
    allActiveManifests: [manifest1, manifest2],
    nowUtc: '2026-09-10T00:00:00.000Z',
  });

  assert.equal(res.eligible, true);
  assert.equal(res.reasons.length, 0);
});

// =========================================================================
// J. VERIFICATION RECORD TESTS
// =========================================================================

test('J.1: buildVerificationRecord builds valid record without mutating CaptureManifest', () => {
  const manifest = buildCaptureManifest(createValidManifestParams());
  const manifestClone = JSON.parse(JSON.stringify(manifest));

  const ver = buildVerificationRecord({
    verificationId: 'ver-quick-001',
    backupId: manifest.identity.backupId,
    verificationType: 'QUICK_RESTORE_SQLITE',
    state: 'VERIFIED',
    startedAt: '2026-09-04T03:10:00.000Z',
    completedAt: '2026-09-04T03:10:15.000Z',
    durationMs: 15000,
    checks: {
      sha256Match: true,
      integrityCheck: 'ok',
      foreignKeyViolations: 0,
      tablesDiscovered: 3,
      dynamicTablesMatched: true,
      invariantsPassed: true,
      orphanRecordsDetected: 0,
    },
  });

  assert.equal(ver.state, 'VERIFIED');
  assert.equal(ver.backupId, manifest.identity.backupId);
  assert.deepEqual(manifest, manifestClone, 'CaptureManifest must remain strictly immutable');
});

// =========================================================================
// K. ORPHAN RECORD TESTS (QUARANTINE & ZERO DELETE AUTHORITY)
// =========================================================================

test('K.1: createOrphanRecord and transitionOrphanStatus manage logical quarantine without file moving', () => {
  const orphan = createOrphanRecord({
    orphanId: 'orph-001',
    objectKey: 'v1/environments/production/databases/himnodia-ibgi/snapshots/2026/09/stray.sql',
    sizeBytes: 4096,
    reason: 'SNAPSHOT_WITHOUT_MANIFEST',
  });

  assert.equal(orphan.status, 'DETECTED');
  assert.equal(orphan.sizeBytes, 4096);
  assert.equal(isOrphanEligibleForGfsEvaluation(orphan), false);

  // Transition DETECTED -> INVESTIGATING
  const investigating = transitionOrphanStatus({
    currentRecord: orphan,
    nextStatus: 'INVESTIGATING',
    candidateBackupId: 'himnodia:production:himnodia-ibgi:daily:2026-09-04',
  });

  assert.equal(investigating.status, 'INVESTIGATING');
  assert.equal(investigating.candidateBackupId, 'himnodia:production:himnodia-ibgi:daily:2026-09-04');
  assert.equal(isOrphanEligibleForGfsEvaluation(investigating), false);

  // Transition INVESTIGATING -> AUTHORIZED_FOR_EXPIRATION
  const authorized = transitionOrphanStatus({
    currentRecord: investigating,
    nextStatus: 'AUTHORIZED_FOR_EXPIRATION',
  });

  assert.equal(authorized.status, 'AUTHORIZED_FOR_EXPIRATION');
  assert.equal(isOrphanEligibleForGfsEvaluation(authorized), true);

  // Disallowed transition from terminal AUTHORIZED_FOR_EXPIRATION throws error
  assert.throws(
    () => transitionOrphanStatus({ currentRecord: authorized, nextStatus: 'DETECTED' }),
    /Invalid orphan state transition/
  );
});

// =========================================================================
// L. CRITICAL DATABASE INVARIANTS DEFINITION TESTS
// =========================================================================

test('L.1: CRITICAL_DATABASE_INVARIANTS contains required canonical invariants', () => {
  const ids = CRITICAL_DATABASE_INVARIANTS.map((inv) => inv.id);

  assert.ok(ids.includes('PRAGMA_INTEGRITY_CHECK'));
  assert.ok(ids.includes('PRAGMA_FOREIGN_KEY_CHECK'));
  assert.ok(ids.includes('USERS_NOT_EMPTY'));
  assert.ok(ids.includes('RESOURCES_SONG_RELATION'));
  assert.ok(ids.includes('SONG_CONTRIBUTORS_SONG_RELATION'));
  assert.ok(ids.includes('SONG_CONTRIBUTORS_CONTRIBUTOR_RELATION'));
  assert.ok(ids.includes('SONG_THEMES_SONG_RELATION'));
  assert.ok(ids.includes('SONG_THEMES_THEME_RELATION'));
  assert.ok(ids.includes('EVENT_SONGS_EVENT_RELATION'));
  assert.ok(ids.includes('EVENT_SONGS_SONG_RELATION'));
  assert.ok(ids.includes('EVENT_SONG_ASSIGNMENTS_EVENT_SONG_RELATION'));
  assert.ok(ids.includes('EVENT_SONG_ASSIGNMENTS_USER_RELATION'));
  assert.ok(ids.includes('D1_MIGRATIONS_PRESENT'));
});
