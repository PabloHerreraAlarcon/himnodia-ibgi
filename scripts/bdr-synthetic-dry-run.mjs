#!/usr/bin/env node

/**
 * Himnodia IBGI - BDR Synthetic Dry Run
 *
 * Executes the BDR pipeline using strictly synthetic data and local fixtures.
 * Zero Cloudflare, zero credentials, zero production data.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { captureLocalSqlArtifact } from '../lib/bdr/local/capture-local.ts';
import { quickRestoreLocal } from '../lib/bdr/local/quick-restore.ts';
import { createJobAttemptId } from '../lib/bdr/ids.ts';

const FIXTURE_PATH = path.resolve('scripts/fixtures/bdr/himnodia-valid.sql');

async function main() {
  const startTime = Date.now();
  console.log('====================================================');
  console.log('  HIMNODIA BDR — SYNTHETIC DRY RUN');
  console.log('====================================================');
  console.log('Source:       SYNTHETIC FIXTURE');
  console.log(`Fixture Path: ${FIXTURE_PATH}`);
  console.log('Cloud Access: NONE (Strictly local/offline execution)');
  console.log('Environment:  synthetic');

  if (!fs.existsSync(FIXTURE_PATH)) {
    throw new Error(`Fixture file not found: ${FIXTURE_PATH}`);
  }

  const stat = fs.statSync(FIXTURE_PATH);
  const now = new Date().toISOString();
  const jobAttemptId = createJobAttemptId();

  // 1. Capture Local
  console.log('\n>>> Paso 1: Ejecutando Capture Local sobre fixture sintético...');
  const manifest = await captureLocalSqlArtifact({
    sqlPath: FIXTURE_PATH,
    environment: 'synthetic',
    database: 'himnodia-synthetic',
    backupType: 'DAILY',
    scheduledAt: now,
    startedAt: now,
    completedAt: now,
    jobAttemptId,
    attemptNumber: 1,
    sourceCommit: '0000000000000000000000000000000000000000',
    workerVersion: null,
    createdBy: 'github-actions:bdr-dry-run',
    triggerType: 'workflow_dispatch',
  });

  const shaPrefix = manifest.artifact.sha256.substring(0, 16);
  console.log(`Backup ID:         ${manifest.identity.backupId}`);
  console.log(`Job Attempt ID:    ${manifest.identity.jobAttemptId}`);
  console.log(`Artifact Size:     ${manifest.artifact.sizeBytes} bytes`);
  console.log(`SHA-256 (prefix):  ${shaPrefix}...`);
  console.log(`Tablas en Capture: ${manifest.databaseSnapshot.tableInventory.length}`);

  // 2. Quick Restore SQLite temporal
  console.log('\n>>> Paso 2: Ejecutando Quick Restore aislado en SQLite temporal...');
  const restoreResult = await quickRestoreLocal({
    sqlPath: FIXTURE_PATH,
    captureManifest: manifest,
    environment: 'synthetic',
  });

  const totalDuration = Date.now() - startTime;
  const { record, detailedChecks } = restoreResult;

  console.log('\n================ RESULTADOS QUICK RESTORE ================');
  console.log(`Verification ID:   ${record.verificationId}`);
  console.log(`Verification State: ${record.state}`);
  console.log(`Restore Duration:  ${record.durationMs} ms`);
  console.log(`Total Run Time:    ${totalDuration} ms`);

  console.log('\nDetalle de los 9 checks:');
  let passedCount = 0;
  for (const c of detailedChecks) {
    const status = c.passed ? 'PASSED' : 'FAILED';
    if (c.passed) passedCount++;
    console.log(`  [${c.passed ? '✓' : '✗'}] ${c.id.padEnd(24)} ${status}${c.details ? ` (${c.details})` : ''}`);
  }

  // 3. GitHub Step Summary (if running in GitHub Actions)
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    try {
      const summaryContent = [
        '# Himnodia BDR — Synthetic Dry Run',
        '',
        '- **Source:** `SYNTHETIC FIXTURE` (`scripts/fixtures/bdr/himnodia-valid.sql`)',
        '- **Environment:** `synthetic`',
        '- **Cloud access:** `NONE`',
        `- **Backup ID:** \`${manifest.identity.backupId}\``,
        `- **Job Attempt ID:** \`${jobAttemptId}\``,
        `- **Verification ID:** \`${record.verificationId}\``,
        `- **Size:** ${stat.size} bytes`,
        `- **SHA-256:** \`${shaPrefix}...\``,
        `- **Capture:** \`PASSED\` (${manifest.databaseSnapshot.tableInventory.length} tables)`,
        `- **Quick Restore:** \`${record.state}\``,
        `- **Checks:** \`${passedCount}/${detailedChecks.length} PASSED\``,
        `- **Duration:** ${totalDuration} ms`,
        '',
        '### Detailed Verification Checks',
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

  // 4. Failure assertion
  if (record.state !== 'VERIFIED' || passedCount !== 9) {
    console.error(`\nFALLO CRÍTICO: Quick Restore terminó en ${record.state} con ${passedCount}/9 checks.`);
    process.exit(1);
  }

  console.log('\n====================================================');
  console.log('  SYNTHETIC DRY RUN EXITOSO: VERIFIED (9/9 PASSED)');
  console.log('====================================================');
}

main().catch((err) => {
  console.error('\nError fatal durante BDR Synthetic Dry Run:', err);
  process.exit(1);
});
