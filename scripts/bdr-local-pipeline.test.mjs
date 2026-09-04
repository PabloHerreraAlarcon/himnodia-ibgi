import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  captureLocalSqlArtifact,
  quickRestoreLocal,
  createIsolatedDatabase,
  restoreSqlIntoTemporarySqlite,
  quoteIdentifier,
  discoverTableInventory,
  getTableCounts,
  checkSqliteIntegrity,
  checkForeignKeyViolations,
  inspectRestoredDatabase,
  sha256File,
  validateCaptureManifest,
  compareCanonicalStrings,
  normalizeTableInventory,
  validateTableInventory,
  isApplicationTableName,
} from '../lib/bdr/index.ts';

const VALID_FIXTURE_PATH = path.resolve('scripts/fixtures/bdr/himnodia-valid.sql');

function createTempSqlFile(content, prefix = 'bdr-test-mut-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const filePath = path.join(dir, 'mutation.sql');
  fs.writeFileSync(filePath, content, 'utf8');
  return {
    filePath,
    cleanup: () => {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {
        // ignore
      }
    },
  };
}

test('BDR Local Pipeline: 1. fixture valido captura correctamente', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
    attemptNumber: 1,
    sourceCommit: '47432dceceb87221cbed4b17bc6de0828f8122ab',
    workerVersion: 'test-version-1',
  });

  assert.ok(manifest);
  assert.equal(manifest.manifestType, 'himnodia-bdr-capture-manifest');
  assert.equal(manifest.schemaVersion, '1.0.0');
  assert.equal(manifest.context.environment, 'local');
  assert.equal(manifest.context.databaseName, 'himnodia-test');
});

test('BDR Local Pipeline: 2. inventario dinamico', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const expectedTables = [
    'contributors',
    'd1_migrations',
    'event_song_assignments',
    'event_songs',
    'ministry_events',
    'resources',
    'song_contributors',
    'song_themes',
    'songs',
    'themes',
    'users',
  ];

  assert.deepEqual(manifest.databaseSnapshot.tableInventory, expectedTables);
});

test('BDR Local Pipeline: 3. tableCounts correctos', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const counts = manifest.databaseSnapshot.tableCounts;
  assert.equal(counts.users, 1);
  assert.equal(counts.songs, 1);
  assert.equal(counts.contributors, 1);
  assert.equal(counts.song_contributors, 1);
  assert.equal(counts.themes, 1);
  assert.equal(counts.song_themes, 1);
  assert.equal(counts.resources, 1);
  assert.equal(counts.ministry_events, 1);
  assert.equal(counts.event_songs, 1);
  assert.equal(counts.event_song_assignments, 1);
  assert.equal(counts.d1_migrations, 1);
});

test('BDR Local Pipeline: 4. SHA correcto', async () => {
  const actualSha = await sha256File(VALID_FIXTURE_PATH);
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  assert.equal(manifest.artifact.sha256, actualSha);
});

test('BDR Local Pipeline: 5. Capture Manifest valido', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const validation = validateCaptureManifest(manifest);
  assert.equal(validation.valid, true);
  assert.deepEqual(validation.errors, []);
});

test('BDR Local Pipeline: 6. Quick Restore valido -> VERIFIED', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const result = await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: manifest,
  });

  assert.equal(result.record.state, 'VERIFIED');
  assert.equal(result.record.failureReason, null);
  assert.equal(result.record.checks.sha256Match, true);
  assert.equal(result.record.checks.integrityCheck, 'ok');
  assert.equal(result.record.checks.foreignKeyViolations, 0);
  assert.equal(result.record.checks.dynamicTablesMatched, true);
  assert.equal(result.record.checks.invariantsPassed, true);
  assert.equal(result.record.checks.orphanRecordsDetected, 0);
  assert.ok(result.detailedChecks.every((c) => c.passed));
});

test('BDR Local Pipeline: 7. Capture Manifest no mutado', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const beforeJson = JSON.stringify(manifest);
  await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: manifest,
  });
  const afterJson = JSON.stringify(manifest);

  assert.equal(afterJson, beforeJson);
  assert.ok(Object.isFrozen(manifest));
});

test('BDR Local Pipeline: 8. SHA mismatch -> FAILED', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  // Create a mutable copy with invalid SHA
  const corruptedManifest = JSON.parse(JSON.stringify(manifest));
  corruptedManifest.artifact.sha256 = '0000000000000000000000000000000000000000000000000000000000000000';

  const result = await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: corruptedManifest,
  });

  assert.equal(result.record.state, 'FAILED');
  assert.ok(result.record.failureReason?.includes('SHA256_MATCH'));
  assert.equal(result.record.checks.sha256Match, false);
});

test('BDR Local Pipeline: 9. size mismatch -> FAILED', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const corruptedManifest = JSON.parse(JSON.stringify(manifest));
  corruptedManifest.artifact.sizeBytes += 999;

  const result = await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: corruptedManifest,
  });

  assert.equal(result.record.state, 'FAILED');
  assert.ok(result.record.failureReason?.includes('SIZE_MATCH'));
});

test('BDR Local Pipeline: 10. table inventory mismatch -> FAILED', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const corruptedManifest = JSON.parse(JSON.stringify(manifest));
  corruptedManifest.databaseSnapshot.tableInventory.push('extra_unexpected_table');

  const result = await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: corruptedManifest,
  });

  assert.equal(result.record.state, 'FAILED');
  assert.ok(result.record.failureReason?.includes('TABLE_INVENTORY_MATCH'));
  assert.equal(result.record.checks.dynamicTablesMatched, false);
});

test('BDR Local Pipeline: 11. table count mismatch -> FAILED', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const corruptedManifest = JSON.parse(JSON.stringify(manifest));
  corruptedManifest.databaseSnapshot.tableCounts.users = 999;

  const result = await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: corruptedManifest,
  });

  assert.equal(result.record.state, 'FAILED');
  assert.ok(result.record.failureReason?.includes('TABLE_COUNTS_MATCH'));
});

test('BDR Local Pipeline: 12. foreign key violation -> FAILED', async () => {
  const baseSql = fs.readFileSync(VALID_FIXTURE_PATH, 'utf8');
  // Mutate: insert an event_song referencing a non-existent song_id (999) with foreign keys temporarily deferred in import
  const mutatedSql = baseSql + '\nINSERT INTO "event_songs" ("id", "event_id", "song_id", "position") VALUES (99, 1, 999, 1);\n';
  const temp = createTempSqlFile(mutatedSql);

  try {
    const now = '2026-09-03T18:31:45Z';
    const manifest = await captureLocalSqlArtifact({
      sqlPath: temp.filePath,
      environment: 'local',
      database: 'himnodia-test',
      backupType: 'DAILY',
      scheduledAt: now,
      startedAt: now,
      completedAt: now,
      jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
    });

    const result = await quickRestoreLocal({
      sqlPath: temp.filePath,
      captureManifest: manifest,
    });

    assert.equal(result.record.state, 'FAILED');
    assert.ok(result.record.failureReason?.includes('FOREIGN_KEY_CHECK'));
    assert.ok(result.record.checks.foreignKeyViolations > 0);
  } finally {
    temp.cleanup();
  }
});

test('BDR Local Pipeline: 13. critical orphan relation -> FAILED', async () => {
  const baseSql = fs.readFileSync(VALID_FIXTURE_PATH, 'utf8');
  // Mutate: insert resource referencing non-existent song
  const mutatedSql = baseSql + "\nINSERT INTO \"resources\" (\"id\", \"song_id\", \"kind\", \"label\", \"created_at\") VALUES (99, 999, 'score', 'Orphan', 1725300000);\n";
  const temp = createTempSqlFile(mutatedSql);

  try {
    const now = '2026-09-03T18:31:45Z';
    const manifest = await captureLocalSqlArtifact({
      sqlPath: temp.filePath,
      environment: 'local',
      database: 'himnodia-test',
      backupType: 'DAILY',
      scheduledAt: now,
      startedAt: now,
      completedAt: now,
      jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
    });

    const result = await quickRestoreLocal({
      sqlPath: temp.filePath,
      captureManifest: manifest,
    });

    assert.equal(result.record.state, 'FAILED');
    assert.equal(result.record.checks.invariantsPassed, false);
    assert.ok(result.record.checks.orphanRecordsDetected > 0);
  } finally {
    temp.cleanup();
  }
});

test('BDR Local Pipeline: 14. corrupt SQL -> FAILED', async () => {
  const temp = createTempSqlFile('THIS IS NOT VALID SQL SYNTAX AT ALL;;;');

  try {
    const manifest = {
      manifestType: 'himnodia-bdr-capture-manifest',
      schemaVersion: '1.0.0',
      identity: {
        backupId: 'himnodia:local:test:daily:2026-09-03t18-31-45z',
        jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
        attemptNumber: 1,
      },
      context: {
        environment: 'local',
        databaseName: 'test',
        databaseId: 'test-id',
        tenantId: 'global',
        sourceCommit: null,
        workerVersion: null,
        databaseSchema: { latestMigration: null, migrationCount: null },
      },
      databaseSnapshot: { tableInventory: ['users'], tableCounts: { users: 1 } },
      artifact: {
        filename: 'himnodia-local-daily-2026-09-03t18-31-45z.sql',
        r2Key: 'v1/environments/local/databases/test/snapshots/2026/09/himnodia-local-daily-2026-09-03t18-31-45z.sql',
        sizeBytes: fs.statSync(temp.filePath).size,
        sha256: await sha256File(temp.filePath),
        mimeType: 'application/x-sqlite-sql',
      },
      capture: {
        backupType: 'DAILY',
        scheduledAt: '2026-09-03T18:31:45Z',
        startedAt: '2026-09-03T18:31:45Z',
        completedAt: '2026-09-03T18:31:45Z',
      },
      audit: { createdBy: 'test', triggerType: 'TEST' },
    };

    const result = await quickRestoreLocal({
      sqlPath: temp.filePath,
      captureManifest: manifest,
    });

    assert.equal(result.record.state, 'FAILED');
    assert.ok(result.record.failureReason?.includes('SQL_IMPORT'));
  } finally {
    temp.cleanup();
  }
});

test('BDR Local Pipeline: 15. missing SQL file -> FAILED', async () => {
  const missingPath = path.resolve(os.tmpdir(), 'non-existent-himnodia-file.sql');

  const manifest = {
    manifestType: 'himnodia-bdr-capture-manifest',
    schemaVersion: '1.0.0',
    identity: {
      backupId: 'himnodia:local:test:daily:2026-09-03t18-31-45z',
      jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
      attemptNumber: 1,
    },
    context: {
      environment: 'local',
      databaseName: 'test',
      databaseId: 'test-id',
      tenantId: 'global',
      sourceCommit: null,
      workerVersion: null,
      databaseSchema: { latestMigration: null, migrationCount: null },
    },
    databaseSnapshot: { tableInventory: ['users'], tableCounts: { users: 1 } },
    artifact: {
      filename: 'missing.sql',
      r2Key: 'v1/environments/local/databases/test/snapshots/2026/09/missing.sql',
      sizeBytes: 100,
      sha256: '0000000000000000000000000000000000000000000000000000000000000000',
      mimeType: 'application/x-sqlite-sql',
    },
    capture: {
      backupType: 'DAILY',
      scheduledAt: '2026-09-03T18:31:45Z',
      startedAt: '2026-09-03T18:31:45Z',
      completedAt: '2026-09-03T18:31:45Z',
    },
    audit: { createdBy: 'test', triggerType: 'TEST' },
  };

  const result = await quickRestoreLocal({
    sqlPath: missingPath,
    captureManifest: manifest,
  });

  assert.equal(result.record.state, 'FAILED');
  assert.ok(result.record.failureReason?.includes('ARTIFACT_EXISTS'));
});

test('BDR Local Pipeline: 16. temp cleanup success', async () => {
  const beforePrefixDirs = fs
    .readdirSync(os.tmpdir())
    .filter((d) => d.startsWith('himnodia-bdr-'));

  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: manifest,
  });

  const afterPrefixDirs = fs
    .readdirSync(os.tmpdir())
    .filter((d) => d.startsWith('himnodia-bdr-'));

  // No leftover temp directories should remain
  assert.equal(afterPrefixDirs.length, beforePrefixDirs.length);
});

test('BDR Local Pipeline: 17. temp cleanup failure', async () => {
  const beforePrefixDirs = fs
    .readdirSync(os.tmpdir())
    .filter((d) => d.startsWith('himnodia-bdr-'));

  const temp = createTempSqlFile('INVALID SQL SYNTAX;');

  try {
    assert.throws(() => {
      restoreSqlIntoTemporarySqlite(temp.filePath);
    });

    const afterPrefixDirs = fs
      .readdirSync(os.tmpdir())
      .filter((d) => d.startsWith('himnodia-bdr-'));

    assert.equal(afterPrefixDirs.length, beforePrefixDirs.length);
  } finally {
    temp.cleanup();
  }
});

test('BDR Local Pipeline: 18. deterministic backupId preserved', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest1 = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'production',
    database: 'himnodia-ibgi',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  const manifest2 = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'production',
    database: 'himnodia-ibgi',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-22222222-2222-4222-8222-222222222222',
  });

  assert.equal(manifest1.identity.backupId, manifest2.identity.backupId);
  assert.equal(
    manifest1.identity.backupId,
    'himnodia:production:himnodia-ibgi:daily:2026-09-03T18-31-45Z'
  );
});

test('BDR Local Pipeline: 19. r2Key metadata canonical', async () => {
  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'production',
    database: 'himnodia-ibgi',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  assert.equal(
    manifest.artifact.r2Key,
    'v1/environments/production/databases/himnodia-ibgi/snapshots/2026/09/himnodia-production-daily-2026-09-03T18-31-45Z.sql'
  );
  assert.equal(
    manifest.artifact.filename,
    'himnodia-production-daily-2026-09-03T18-31-45Z.sql'
  );
});

test('BDR Local Pipeline: 20. no external interaction and path safety', async () => {
  // Verify that the SQL input file is NOT removed or altered
  const statBefore = fs.statSync(VALID_FIXTURE_PATH);
  assert.ok(statBefore.size > 0);

  const now = '2026-09-03T18:31:45Z';
  const manifest = await captureLocalSqlArtifact({
    sqlPath: VALID_FIXTURE_PATH,
    environment: 'local',
    database: 'himnodia-test',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId: 'att-11111111-1111-4111-8111-111111111111',
  });

  await quickRestoreLocal({
    sqlPath: VALID_FIXTURE_PATH,
    captureManifest: manifest,
  });

  const statAfter = fs.statSync(VALID_FIXTURE_PATH);
  assert.equal(statAfter.size, statBefore.size);

  // Verify identifier quoting escapes special characters
  assert.equal(quoteIdentifier('users'), '"users"');
  assert.equal(quoteIdentifier('user"table'), '"user""table"');
  assert.throws(() => quoteIdentifier(''), /non-empty string/);
  assert.throws(() => quoteIdentifier('bad\0table'), /null bytes/);
});

test('BDR Local Pipeline: 21. deterministic canonical string sorting', () => {
  // Test character/code-point ordering independent of OS locale
  assert.equal(compareCanonicalStrings('a', 'b'), -1);
  assert.equal(compareCanonicalStrings('b', 'a'), 1);
  assert.equal(compareCanonicalStrings('same', 'same'), 0);
  assert.equal(compareCanonicalStrings('A', 'a'), -1); // ASCII 65 < 97
  assert.equal(compareCanonicalStrings('a-b', 'a_b'), -1); // '-' (45) < '_' (95)

  const unordered = ['users', 'song_contributors', 'audit_log', 'song_themes', 'songs'];
  const sorted = [...unordered].sort(compareCanonicalStrings);
  assert.deepEqual(sorted, [
    'audit_log',
    'song_contributors',
    'song_themes',
    'songs',
    'users',
  ]);

  const normalized = normalizeTableInventory(unordered);
  assert.deepEqual(normalized, sorted);

  // Validate that out-of-order inventory fails validation
  const invalidOrder = validateTableInventory(['users', 'audit_log']);
  assert.equal(invalidOrder.valid, false);
  assert.ok(
    invalidOrder.errors.some((e) =>
      e.includes('tableInventory must be deterministically sorted in lexicographical order')
    )
  );

  const validOrder = validateTableInventory(['audit_log', 'users']);
  assert.equal(validOrder.valid, true);
});

test('BDR Local Pipeline: 22. CLI safety and local-only execution', () => {
  const cliScript = path.resolve('scripts/bdr-quick-restore.mjs');

  // Case 1: Missing --sql argument -> exits with code 1
  assert.throws(
    () => {
      execFileSync(process.execPath, [cliScript], { encoding: 'utf8', stdio: 'pipe' });
    },
    (err) => err.status === 1
  );

  // Case 2: Remote URL rejected -> exits with code 1
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [cliScript, '--sql', 'https://malicious.domain.com/dump.sql'],
        { encoding: 'utf8', stdio: 'pipe' }
      );
    },
    (err) => err.status === 1
  );

  // Case 3: Valid local fixture execution -> exits with code 0 and outputs VERIFIED
  const stdout = execFileSync(
    process.execPath,
    [cliScript, '--sql', VALID_FIXTURE_PATH],
    { encoding: 'utf8', stdio: 'pipe' }
  );
  assert.ok(stdout.includes('Estado:           VERIFIED'));
  assert.ok(stdout.includes('Quick Restore exitoso y verificado.'));
});

test('BDR Local Pipeline: 23. provider internal table filtering and classification', () => {
  // Test acceptance of valid application tables
  assert.equal(isApplicationTableName('users'), true);
  assert.equal(isApplicationTableName('songs'), true);
  assert.equal(isApplicationTableName('event_songs'), true);
  assert.equal(isApplicationTableName('d1_migrations'), true);
  assert.equal(isApplicationTableName('audit_log'), true);

  // Test rejection of SQLite and Cloudflare internal tables
  assert.equal(isApplicationTableName('sqlite_sequence'), false);
  assert.equal(isApplicationTableName('sqlite_stat1'), false);
  assert.equal(isApplicationTableName('sqlite_anything'), false);
  assert.equal(isApplicationTableName('_cf_KV'), false);
  assert.equal(isApplicationTableName('_cf_internal'), false);
  assert.equal(isApplicationTableName(''), false);
  assert.equal(isApplicationTableName('   '), false);
  assert.equal(isApplicationTableName(null), false);
  assert.equal(isApplicationTableName(undefined), false);

  // Inventory normalization filters out internal tables and sorts canonically
  const mixed = ['users', 'songs', '_cf_KV', 'sqlite_sequence'];
  const normalized = normalizeTableInventory(mixed);
  assert.deepEqual(normalized, ['songs', 'users']);

  // Table inventory validation rejects internal tables
  const validationWithInternal = validateTableInventory(['songs', 'users', '_cf_KV']);
  assert.equal(validationWithInternal.valid, false);
  assert.ok(
    validationWithInternal.errors.some((e) =>
      e.includes('internal engine/provider table: "_cf_KV"')
    )
  );

  // DatabaseSync discovery excludes internal tables from sqlite_master
  const isolated = createIsolatedDatabase();
  try {
    isolated.db.exec(`
      CREATE TABLE users (id TEXT PRIMARY KEY);
      CREATE TABLE songs (id INT PRIMARY KEY);
      CREATE TABLE _cf_KV (k TEXT, v TEXT);
    `);
    const discovered = discoverTableInventory(isolated.db);
    assert.deepEqual(discovered, ['songs', 'users']);
  } finally {
    isolated.destroy();
  }
});
