#!/usr/bin/env node

/**
 * Himnodia IBGI - BDR Production Capture & Publication Orchestrator
 *
 * Safe manual orchestrator for real D1 production snapshots:
 * 1. Validates input parameters, file existence, and sanity bounds.
 * 2. Executes local capture: computes SHA-256, dynamic table inventory, and row counts.
 * 3. Executes isolated Quick Restore test in ephemeral SQLite (9/9 checks).
 * 4. Strictly validates that state is VERIFIED before any remote publication.
 * 5. Publishes artifacts to private R2 storage with no-overwrite protection:
 *    - 1st: SQL Snapshot
 *    - 2nd: Verification Record
 *    - 3rd: Capture Manifest (LAST - logical commit marker)
 * 6. Validates remote objects after each upload (existence and size match).
 * 7. Emits sanitized GitHub Step Summary without printing SQL data, PII, or credentials.
 *
 * PROHIBITED:
 * - NO D1 write / execute / migration
 * - NO D1 restore
 * - NO R2 deletion (zero delete operations)
 * - NO publication of unverified snapshots
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  captureLocalSqlArtifact,
  quickRestoreLocal,
  createJobAttemptId,
  buildSnapshotFilename,
  buildSnapshotObjectKey,
  buildManifestObjectKey,
  buildVerificationObjectKey,
  R2S3Client,
  MockR2StorageClient,
  calculateStreamSha256,
} from '../lib/bdr/index.ts';

// Canonical Production Constants
const CANONICAL_PRODUCTION_DATABASE = 'himnodia-ibgi-production';
const CANONICAL_PRODUCTION_DATABASE_ID = '89c13625-8de3-4c58-8d0b-cb59e4fceb1d';
const CANONICAL_PRODUCTION_BUCKET = 'himnodia-bdr-backups';
const CANONICAL_PRODUCTION_ENV = 'production';

function parseCliArgs() {
  const args = process.argv.slice(2);
  let sqlPath = process.env.SQL_PATH || '';
  let isDryRun = process.env.BDR_DRY_RUN === '1' || process.env.BDR_DRY_RUN === 'true';
  let environment = process.env.BDR_ENVIRONMENT || CANONICAL_PRODUCTION_ENV;
  let database = process.env.BDR_DATABASE || CANONICAL_PRODUCTION_DATABASE;
  let databaseId = process.env.BDR_DATABASE_ID || CANONICAL_PRODUCTION_DATABASE_ID;
  let bucket = process.env.BDR_BUCKET || CANONICAL_PRODUCTION_BUCKET;
  let attemptNumber = parseInt(process.env.GITHUB_RUN_ATTEMPT || '1', 10);
  let jobAttemptId = process.env.GITHUB_RUN_ID ? `gh-${process.env.GITHUB_RUN_ID}-${attemptNumber}` : '';
  let sourceCommit = process.env.GITHUB_SHA || null;
  let triggerReason = process.env.TRIGGER_REASON || 'Manual dispatch';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run') {
      isDryRun = true;
    } else if (arg.startsWith('--sql-path=')) {
      sqlPath = arg.split('=')[1];
    } else if (arg === '--sql-path' && i + 1 < args.length) {
      sqlPath = args[++i];
    } else if (arg.startsWith('--reason=')) {
      triggerReason = arg.split('=')[1];
    } else if (arg === '--reason' && i + 1 < args.length) {
      triggerReason = args[++i];
    }
  }

  if (!jobAttemptId) {
    jobAttemptId = createJobAttemptId();
  }

  return {
    sqlPath,
    isDryRun,
    environment,
    database,
    databaseId,
    bucket,
    attemptNumber,
    jobAttemptId,
    sourceCommit,
    triggerReason,
  };
}

export async function executeProductionCapture(args) {
  const overallStart = Date.now();
  console.log('====================================================');
  console.log('  HIMNODIA BDR — PRODUCTION CAPTURE ORCHESTRATION');
  console.log('====================================================');
  console.log(`Execution Mode:  ${args.isDryRun ? 'DRY-RUN (Mock Storage)' : 'LIVE PRODUCTION'}`);
  console.log(`Database:        ${args.database}`);
  console.log(`Environment:     ${args.environment}`);
  console.log(`Bucket:          ${args.bucket}`);
  console.log(`Job Attempt ID:  ${args.jobAttemptId}`);
  console.log(`Attempt Number:  ${args.attemptNumber}`);
  console.log(`Trigger Reason:  ${args.triggerReason}`);

  // 1. Guardrails check
  if (!args.isDryRun) {
    if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_ACCOUNT_ID.trim()) {
      throw new Error('CRITICAL CONFIGURATION ERROR: CLOUDFLARE_ACCOUNT_ID must be set and non-empty. Fail-closed.');
    }
    if (args.database !== CANONICAL_PRODUCTION_DATABASE) {
      throw new Error(`Guardrail violation: database must be "${CANONICAL_PRODUCTION_DATABASE}", got "${args.database}"`);
    }
    if (args.bucket !== CANONICAL_PRODUCTION_BUCKET) {
      throw new Error(`Guardrail violation: bucket must be "${CANONICAL_PRODUCTION_BUCKET}", got "${args.bucket}"`);
    }
    if (args.environment !== CANONICAL_PRODUCTION_ENV) {
      throw new Error(`Guardrail violation: environment must be "${CANONICAL_PRODUCTION_ENV}", got "${args.environment}"`);
    }
  }

  // 2. SQL File Validation
  if (!args.sqlPath) {
    throw new Error('Missing required argument: --sql-path');
  }

  const resolvedSqlPath = path.resolve(args.sqlPath);
  if (!fs.existsSync(resolvedSqlPath)) {
    throw new Error(`SQL artifact not found at: ${resolvedSqlPath}`);
  }

  const fileStat = fs.statSync(resolvedSqlPath);
  if (!fileStat.isFile()) {
    throw new Error(`Specified path is not a file: ${resolvedSqlPath}`);
  }

  if (fileStat.size < 1024) {
    throw new Error(`SQL artifact is suspiciously small (${fileStat.size} bytes). Aborting to prevent empty backups.`);
  }

  // Sanity check header
  const sampleFd = fs.openSync(resolvedSqlPath, 'r');
  const sampleBuf = Buffer.alloc(1024);
  fs.readSync(sampleFd, sampleBuf, 0, 1024, 0);
  fs.closeSync(sampleFd);
  const sampleStr = sampleBuf.toString('utf8');

  if (sampleStr.includes('<!DOCTYPE html') || sampleStr.includes('<html') || sampleStr.includes('{"errors":')) {
    throw new Error('SQL artifact appears to be an HTML or JSON error page rather than a valid database dump.');
  }

  const nowIso = new Date().toISOString();

  // 3. Local Capture Manifest Generation
  console.log('\n>>> Paso 1: Ejecutando Capture Local (hashing, inventario dinámico, conteos)...');
  const captureStart = Date.now();
  const manifest = await captureLocalSqlArtifact({
    sqlPath: resolvedSqlPath,
    environment: args.environment,
    database: args.database,
    databaseId: args.databaseId,
    backupType: 'DAILY',
    scheduledAt: nowIso,
    startedAt: nowIso,
    completedAt: nowIso,
    jobAttemptId: args.jobAttemptId,
    attemptNumber: args.attemptNumber,
    sourceCommit: args.sourceCommit,
    workerVersion: null,
    createdBy: 'github-actions:bdr-production-manual',
    triggerType: 'workflow_dispatch',
  });
  const captureDurationMs = Date.now() - captureStart;

  const shaPrefix = manifest.artifact.sha256.substring(0, 16);
  console.log(`Backup ID:         ${manifest.identity.backupId}`);
  console.log(`Artifact Size:     ${manifest.artifact.sizeBytes} bytes`);
  console.log(`SHA-256 (prefix):  ${shaPrefix}...`);
  console.log(`Tablas en Capture: ${manifest.databaseSnapshot.tableInventory.length}`);
  console.log(`Capture Duration:  ${captureDurationMs} ms`);

  // 4. Isolated Quick Restore Verification
  console.log('\n>>> Paso 2: Ejecutando Quick Restore aislado en SQLite temporal...');
  const restoreResult = await quickRestoreLocal({
    sqlPath: resolvedSqlPath,
    captureManifest: manifest,
    environment: args.environment,
  });

  const { record, detailedChecks } = restoreResult;
  console.log(`Verification ID:   ${record.verificationId}`);
  console.log(`Verification State: ${record.state}`);
  console.log(`Restore Duration:  ${record.durationMs} ms`);

  let passedCount = 0;
  for (const c of detailedChecks) {
    const status = c.passed ? 'PASSED' : 'FAILED';
    if (c.passed) passedCount++;
    console.log(`  [${c.passed ? '✓' : '✗'}] ${c.id.padEnd(24)} ${status}${c.details ? ` (${c.details})` : ''}`);
  }

  // Invariant: MUST be VERIFIED with 9/9 checks passed
  if (record.state !== 'VERIFIED' || passedCount !== 9) {
    throw new Error(`CRITICAL: Quick Restore failed with state "${record.state}" (${passedCount}/9 checks passed). Aborting remote storage.`);
  }

  // 5. Remote Storage Setup
  console.log('\n>>> Paso 3: Inicializando cliente de almacenamiento R2...');
  let storageClient;

  if (args.customStorageClient) {
    console.log('Utilizando storage client provisto para pruebas.');
    storageClient = args.customStorageClient;
  } else if (args.isDryRun) {
    console.log('Utilizando MockR2StorageClient en memoria (Dry-Run seguro).');
    storageClient = new MockR2StorageClient();
  } else {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

    if (!accountId || !accessKeyId || !secretAccessKey) {
      throw new Error('Missing required R2 credentials. CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY must be set.');
    }

    storageClient = new R2S3Client({
      accountId,
      accessKeyId,
      secretAccessKey,
      bucket: args.bucket,
    });
  }

  // 6. Canonical Remote Keys Construction
  const snapshotFilename = buildSnapshotFilename({
    environment: args.environment,
    backupType: 'DAILY',
    timestampIso: nowIso,
  });

  const snapshotKey = buildSnapshotObjectKey({
    environment: args.environment,
    database: args.database,
    timestampIso: nowIso,
    filename: snapshotFilename,
  });

  const verificationKey = buildVerificationObjectKey({
    environment: args.environment,
    database: args.database,
    backupId: manifest.identity.backupId,
    verificationId: record.verificationId,
  });

  const manifestKey = buildManifestObjectKey({
    environment: args.environment,
    database: args.database,
    timestampIso: nowIso,
    filename: snapshotFilename,
  });

  console.log('\nCanonical R2 Keys:');
  console.log(`  1. SQL Snapshot:         ${snapshotKey}`);
  console.log(`  2. Verification Record:  ${verificationKey}`);
  console.log(`  3. Capture Manifest:     ${manifestKey} (published last - commit marker)`);

  // 7. Strict Ordered Publication State Machine with Atomic No-Overwrite Protection (If-None-Match: *)
  // State 1: LOCAL_VERIFIED -> (uploading SQL) -> SQL_PUBLISHED
  console.log('\n>>> Paso 4 [Transición a SQL_PUBLISHED]: Publicando SQL Snapshot...');
  const existingSnapshot = await storageClient.headObject(snapshotKey);
  if (existingSnapshot.exists) {
    throw new Error(`Refusing to overwrite existing remote snapshot: ${snapshotKey}`);
  }

  const sqlBuffer = fs.readFileSync(resolvedSqlPath);
  await storageClient.putObject(snapshotKey, sqlBuffer, 'application/sql', { ifNoneMatch: '*' });

  // Verify remote upload: HEAD size check
  const verifySnapshot = await storageClient.headObject(snapshotKey);
  if (!verifySnapshot.exists || (verifySnapshot.size !== undefined && verifySnapshot.size !== sqlBuffer.length)) {
    throw new Error(`Remote verification failed for snapshot "${snapshotKey}": existence=${verifySnapshot.exists}, size=${verifySnapshot.size}, expected=${sqlBuffer.length}`);
  }

  // Verify remote upload: GET streaming SHA-256 check
  console.log('    Verificando SHA-256 remoto mediante GET streaming del snapshot...');
  const remoteSqlGet = await storageClient.getObject(snapshotKey);
  const remoteSqlHash = await calculateStreamSha256(remoteSqlGet.stream);
  if (remoteSqlHash.sha256 !== manifest.artifact.sha256) {
    throw new Error(`Remote SHA-256 mismatch for snapshot "${snapshotKey}": remote=${remoteSqlHash.sha256}, expected=${manifest.artifact.sha256}. Aborting before verification/manifest upload.`);
  }
  console.log(`  ✓ SQL Snapshot verificado en R2 (${sqlBuffer.length} bytes, SHA-256 coincidente) [Estado: SQL_PUBLISHED].`);

  // State 2: SQL_PUBLISHED -> (uploading Verification) -> VERIFICATION_PUBLISHED
  // NOTE: If execution aborts here, SQL Snapshot is an uncommitted orphan candidate without manifest.
  console.log('\n>>> Paso 5 [Transición a VERIFICATION_PUBLISHED]: Publicando Verification Record...');
  const existingVerification = await storageClient.headObject(verificationKey);
  if (existingVerification.exists) {
    throw new Error(`Refusing to overwrite existing remote verification record: ${verificationKey}`);
  }

  const verificationPayload = JSON.stringify(record, null, 2);
  const verificationBuffer = Buffer.from(verificationPayload, 'utf8');
  await storageClient.putObject(verificationKey, verificationBuffer, 'application/json', { ifNoneMatch: '*' });

  // Verify remote upload: HEAD size check
  const verifyVerification = await storageClient.headObject(verificationKey);
  if (!verifyVerification.exists || (verifyVerification.size !== undefined && verifyVerification.size !== verificationBuffer.length)) {
    throw new Error(`Remote verification failed for verification record "${verificationKey}": existence=${verifyVerification.exists}, size=${verifyVerification.size}, expected=${verificationBuffer.length}`);
  }

  // Verify remote upload: GET SHA-256 check
  console.log('    Verificando integridad remota mediante GET del verification record...');
  const remoteVerGet = await storageClient.getObject(verificationKey);
  const remoteVerHash = await calculateStreamSha256(remoteVerGet.stream);
  const localVerHash = crypto.createHash('sha256').update(verificationBuffer).digest('hex');
  if (remoteVerHash.sha256 !== localVerHash) {
    throw new Error(`Remote hash mismatch for verification record "${verificationKey}": remote=${remoteVerHash.sha256}, expected=${localVerHash}. Aborting before manifest upload.`);
  }
  console.log(`  ✓ Verification Record verificado en R2 (${verificationBuffer.length} bytes, SHA-256 coincidente) [Estado: VERIFICATION_PUBLISHED].`);

  // State 3: VERIFICATION_PUBLISHED -> (uploading Manifest) -> MANIFEST_PUBLISHED -> REMOTE_COMPLETE
  // NOTE: Capture Manifest is published LAST as the logical commit marker.
  // Prior to this put, remote artifacts are orphan candidates; upon successful manifest put and verification, the backup is REMOTE_COMPLETE.
  console.log('\n>>> Paso 6 [Transición a REMOTE_COMPLETE]: Publicando Capture Manifest (Commit Marker final)...');
  const existingManifest = await storageClient.headObject(manifestKey);
  if (existingManifest.exists) {
    throw new Error(`Refusing to overwrite existing remote capture manifest: ${manifestKey}`);
  }

  const manifestPayload = JSON.stringify(manifest, null, 2);
  const manifestBuffer = Buffer.from(manifestPayload, 'utf8');
  await storageClient.putObject(manifestKey, manifestBuffer, 'application/json', { ifNoneMatch: '*' });

  // Verify remote upload: HEAD size check
  const verifyManifest = await storageClient.headObject(manifestKey);
  if (!verifyManifest.exists || (verifyManifest.size !== undefined && verifyManifest.size !== manifestBuffer.length)) {
    console.error(`\nCRITICAL WARNING: Capture Manifest was PUT to R2, but post-upload HEAD check failed!`);
    console.error(`Remote backup state is UNKNOWN / WARNING / NEEDS_RECONCILIATION. Do NOT delete anything.`);
    throw new Error(`Capture Manifest upload succeeded but post-upload HEAD check failed. Remote backup state is UNKNOWN / NEEDS_RECONCILIATION.`);
  }

  // Verify remote upload: GET SHA-256 check (Commit Marker Confirmation)
  console.log('    Verificando integridad remota mediante GET del capture manifest...');
  try {
    const remoteManGet = await storageClient.getObject(manifestKey);
    const remoteManHash = await calculateStreamSha256(remoteManGet.stream);
    const localManHash = crypto.createHash('sha256').update(manifestBuffer).digest('hex');
    if (remoteManHash.sha256 !== localManHash) {
      throw new Error(`Remote hash mismatch for manifest "${manifestKey}": remote=${remoteManHash.sha256}, expected=${localManHash}`);
    }
  } catch (err) {
    console.error(`\nCRITICAL WARNING: Capture Manifest was PUT to R2, but post-upload GET verification failed!`);
    console.error(`Remote backup state is UNKNOWN / WARNING / NEEDS_RECONCILIATION. Do NOT delete anything.`);
    throw new Error(`Capture Manifest upload succeeded but post-upload GET verification failed: ${err.message}. Remote backup state is UNKNOWN / NEEDS_RECONCILIATION.`);
  }

  console.log(`  ✓ Capture Manifest verificado en R2 (${manifestBuffer.length} bytes, SHA-256 coincidente) [Estado: REMOTE_COMPLETE].`);

  const totalDurationMs = Date.now() - overallStart;

  // 8. GitHub Step Summary Generation
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    try {
      const summaryContent = [
        '# Himnodia BDR — Production Manual Capture',
        '',
        `- **Source:** \`D1 PRODUCTION EXPORT\``,
        `- **Database:** \`${args.database}\``,
        `- **Environment:** \`${args.environment}\``,
        `- **Bucket:** \`${args.bucket}\``,
        `- **Backup ID:** \`${manifest.identity.backupId}\``,
        `- **Job Attempt ID:** \`${args.jobAttemptId}\``,
        `- **Verification ID:** \`${record.verificationId}\``,
        `- **Artifact Size:** ${fileStat.size} bytes`,
        `- **SHA-256 (prefix):** \`${shaPrefix}...\``,
        `- **Dynamic Table Inventory:** ${manifest.databaseSnapshot.tableInventory.length} application tables`,
        `- **Capture Result:** \`PASSED\` (${captureDurationMs} ms)`,
        `- **Quick Restore Result:** \`${record.state}\` (${record.durationMs} ms)`,
        `- **Checks:** \`${passedCount}/${detailedChecks.length} PASSED\``,
        `- **Publication State:** \`REMOTE_COMPLETE\` (All 3 objects verified with atomic \`If-None-Match: *\`)`,
        `- **Total Pipeline Duration:** ${totalDurationMs} ms`,
        '',
        '### Remote R2 Storage Objects (Published in Strict Order)',
        `1. **SQL Snapshot:** \`${snapshotKey}\` (published 1st)`,
        `2. **Verification Record:** \`${verificationKey}\` (published 2nd)`,
        `3. **Capture Manifest:** \`${manifestKey}\` (published 3rd — commit marker)`,
        '',
        '### Verification Checks Detail',
        '| Check | Result | Details |',
        '| :--- | :---: | :--- |',
        ...detailedChecks.map(
          (c) => `| \`${c.id}\` | ${c.passed ? '✅ PASSED' : '❌ FAILED'} | ${c.details || 'OK'} |`
        ),
        '',
      ].join('\n');

      fs.appendFileSync(summaryFile, summaryContent, 'utf8');
      console.log('\nResumen de GitHub Step Summary generado correctamente.');
    } catch (err) {
      console.warn('Aviso: No se pudo escribir GITHUB_STEP_SUMMARY:', err);
    }
  }

  console.log('\n====================================================');
  console.log('  HIMNODIA BDR PRODUCTION CAPTURE: SUCCESSFUL');
  console.log('====================================================');

  return {
    backupId: manifest.identity.backupId,
    verificationId: record.verificationId,
    jobAttemptId: args.jobAttemptId,
    manifest,
    record,
    r2Keys: {
      snapshotKey,
      verificationKey,
      manifestKey,
    },
    durationMs: totalDurationMs,
  };
}

// Only execute when run directly as CLI
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))) {
  const parsed = parseCliArgs();
  executeProductionCapture(parsed).catch((err) => {
    console.error('\nError fatal durante BDR Production Capture:', err.message);
    process.exit(1);
  });
}
