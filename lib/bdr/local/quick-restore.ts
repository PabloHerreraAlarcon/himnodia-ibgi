import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import type {
  CaptureManifest,
  VerificationRecord,
  VerificationChecks,
} from '../types.ts';
import { sha256File } from '../hashing.ts';
import { compareCanonicalStrings } from '../naming.ts';
import { buildVerificationRecord } from '../verification.ts';
import {
  restoreSqlIntoTemporarySqlite,
  type IsolatedDatabaseContext,
} from './sqlite-adapter.ts';
import { inspectRestoredDatabase } from './snapshot-inspector.ts';

export interface VerificationCheckDetail {
  id: string;
  passed: boolean;
  details?: string;
}

export interface QuickRestoreLocalParams {
  sqlPath: string;
  captureManifest: CaptureManifest;
  verificationId?: string;
  environment?: string;
}

export interface QuickRestoreResult {
  record: VerificationRecord;
  detailedChecks: VerificationCheckDetail[];
}

/**
 * Executes a local isolated Quick Restore of a SQL artifact against a Capture Manifest.
 *
 * Verifies:
 * A. File existence (ARTIFACT_EXISTS)
 * B. File size parity (SIZE_MATCH)
 * C. SHA-256 digest parity (SHA256_MATCH)
 * D. Safe isolated SQLite import (SQL_IMPORT)
 * E. Dynamic table inventory match (TABLE_INVENTORY_MATCH)
 * F. Table row counts match (TABLE_COUNTS_MATCH)
 * G. SQLite structural integrity (SQLITE_INTEGRITY)
 * H. Foreign key constraints check (FOREIGN_KEY_CHECK)
 * I. Critical domain invariants check (CRITICAL_INVARIANTS)
 *
 * Returns a canonical VerificationRecord (state 'VERIFIED' or 'FAILED')
 * and detailed check results.
 *
 * Never mutates the input Capture Manifest.
 * Guarantees cleanup of the temporary SQLite database in all scenarios.
 */
export async function quickRestoreLocal(
  params: QuickRestoreLocalParams
): Promise<QuickRestoreResult> {
  const startedAt = new Date().toISOString();
  const startTimeMs = Date.now();
  const detailedChecks: VerificationCheckDetail[] = [];

  const manifest = params.captureManifest;
  const verificationId = params.verificationId ?? `ver-${randomUUID()}`;
  const environment = params.environment ?? manifest.context.environment ?? 'local-quick-restore';

  let sha256Match = false;
  let integrityCheck = 'pending';
  let foreignKeyViolations = 0;
  let tablesDiscovered = 0;
  let dynamicTablesMatched = false;
  let invariantsPassed = false;
  let orphanRecordsDetected = 0;

  // A. Check artifact exists
  if (!fs.existsSync(params.sqlPath)) {
    detailedChecks.push({
      id: 'ARTIFACT_EXISTS',
      passed: false,
      details: `File does not exist: ${params.sqlPath}`,
    });
  } else {
    detailedChecks.push({
      id: 'ARTIFACT_EXISTS',
      passed: true,
    });
  }

  // B. Check size match
  if (fs.existsSync(params.sqlPath)) {
    const actualSize = fs.statSync(params.sqlPath).size;
    const sizeMatches = actualSize === manifest.artifact.sizeBytes;
    detailedChecks.push({
      id: 'SIZE_MATCH',
      passed: sizeMatches,
      details: sizeMatches
        ? undefined
        : `Size mismatch: expected ${manifest.artifact.sizeBytes}, got ${actualSize}`,
    });
  } else {
    detailedChecks.push({
      id: 'SIZE_MATCH',
      passed: false,
      details: 'File missing, cannot inspect size',
    });
  }

  // C. Check SHA-256 match
  if (fs.existsSync(params.sqlPath)) {
    try {
      const actualSha = await sha256File(params.sqlPath);
      sha256Match = actualSha.toLowerCase() === manifest.artifact.sha256.toLowerCase();
      detailedChecks.push({
        id: 'SHA256_MATCH',
        passed: sha256Match,
        details: sha256Match
          ? undefined
          : `SHA mismatch: expected ${manifest.artifact.sha256}, got ${actualSha}`,
      });
    } catch (err) {
      sha256Match = false;
      detailedChecks.push({
        id: 'SHA256_MATCH',
        passed: false,
        details: `Failed to compute SHA256: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  } else {
    detailedChecks.push({
      id: 'SHA256_MATCH',
      passed: false,
      details: 'File missing, cannot compute SHA256',
    });
  }

  // D. Import SQL into ephemeral SQLite database
  let ctx: IsolatedDatabaseContext | null = null;
  let importPassed = false;

  if (fs.existsSync(params.sqlPath)) {
    try {
      ctx = restoreSqlIntoTemporarySqlite(params.sqlPath);
      importPassed = true;
      detailedChecks.push({
        id: 'SQL_IMPORT',
        passed: true,
      });
    } catch (err) {
      importPassed = false;
      integrityCheck = 'import_failed';
      detailedChecks.push({
        id: 'SQL_IMPORT',
        passed: false,
        details: `SQL restore failed: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  } else {
    detailedChecks.push({
      id: 'SQL_IMPORT',
      passed: false,
      details: 'File missing, cannot import SQL',
    });
  }

  // E, F, G, H, I: If import succeeded, inspect database inside try/finally
  if (ctx && importPassed) {
    try {
      const inspection = inspectRestoredDatabase(ctx.db);
      tablesDiscovered = inspection.tableInventory.length;
      integrityCheck = inspection.integrityCheck;
      foreignKeyViolations = inspection.foreignKeyViolations;

      // E. Table Inventory match
      const manifestInventory = [...manifest.databaseSnapshot.tableInventory].sort(
        compareCanonicalStrings
      );
      const restoredInventory = inspection.tableInventory;

      const missingInRestored = manifestInventory.filter((t) => !restoredInventory.includes(t));
      const extraInRestored = restoredInventory.filter((t) => !manifestInventory.includes(t));
      dynamicTablesMatched = missingInRestored.length === 0 && extraInRestored.length === 0;

      detailedChecks.push({
        id: 'TABLE_INVENTORY_MATCH',
        passed: dynamicTablesMatched,
        details: dynamicTablesMatched
          ? undefined
          : `Table inventory mismatch: missing=[${missingInRestored.join(', ')}], extra=[${extraInRestored.join(', ')}]`,
      });

      // F. Table Counts match
      let countsMatched = true;
      const countMismatches: string[] = [];
      for (const [tbl, expectedCount] of Object.entries(manifest.databaseSnapshot.tableCounts)) {
        const actualCount = inspection.tableCounts[tbl];
        if (actualCount !== expectedCount) {
          countsMatched = false;
          countMismatches.push(`${tbl}: expected ${expectedCount}, got ${actualCount}`);
        }
      }

      detailedChecks.push({
        id: 'TABLE_COUNTS_MATCH',
        passed: countsMatched,
        details: countsMatched
          ? undefined
          : `Table counts mismatch: ${countMismatches.join('; ')}`,
      });

      // G. SQLite Integrity
      const integrityPassed = inspection.integrityCheck === 'ok';
      detailedChecks.push({
        id: 'SQLITE_INTEGRITY',
        passed: integrityPassed,
        details: integrityPassed
          ? undefined
          : `PRAGMA integrity_check failed: ${inspection.integrityCheck}`,
      });

      // H. Foreign Key Check
      const fkPassed = inspection.foreignKeyViolations === 0;
      detailedChecks.push({
        id: 'FOREIGN_KEY_CHECK',
        passed: fkPassed,
        details: fkPassed
          ? undefined
          : `PRAGMA foreign_key_check detected ${inspection.foreignKeyViolations} violation(s)`,
      });

      // I. Critical Invariants
      const failedInvariants = inspection.criticalInvariantResults.filter((r) => !r.passed);
      invariantsPassed = failedInvariants.length === 0;

      // Count orphan rows detected from orphan queries
      for (const res of inspection.criticalInvariantResults) {
        if (!res.passed && res.details && res.details.includes('found ')) {
          const match = res.details.match(/found (\d+) violating/);
          if (match) {
            orphanRecordsDetected += parseInt(match[1], 10);
          } else {
            orphanRecordsDetected += 1;
          }
        }
      }

      detailedChecks.push({
        id: 'CRITICAL_INVARIANTS',
        passed: invariantsPassed,
        details: invariantsPassed
          ? undefined
          : `Failed invariants: ${failedInvariants.map((f) => `${f.id} (${f.details || 'failed'})`).join('; ')}`,
      });
    } finally {
      ctx.destroy();
    }
  } else {
    // If not imported, mark dependent checks as failed
    detailedChecks.push({
      id: 'TABLE_INVENTORY_MATCH',
      passed: false,
      details: 'Database was not imported',
    });
    detailedChecks.push({
      id: 'TABLE_COUNTS_MATCH',
      passed: false,
      details: 'Database was not imported',
    });
    detailedChecks.push({
      id: 'SQLITE_INTEGRITY',
      passed: false,
      details: 'Database was not imported',
    });
    detailedChecks.push({
      id: 'FOREIGN_KEY_CHECK',
      passed: false,
      details: 'Database was not imported',
    });
    detailedChecks.push({
      id: 'CRITICAL_INVARIANTS',
      passed: false,
      details: 'Database was not imported',
    });
  }

  const allPassed = detailedChecks.every((c) => c.passed);
  const state = allPassed ? 'VERIFIED' : 'FAILED';
  const firstFailure = detailedChecks.find((c) => !c.passed);
  const failureReason = firstFailure
    ? `${firstFailure.id}: ${firstFailure.details || 'check failed'}`
    : null;

  const completedAt = new Date().toISOString();
  const durationMs = Math.max(0, Date.now() - startTimeMs);

  const checks: VerificationChecks = {
    sha256Match,
    integrityCheck,
    foreignKeyViolations,
    tablesDiscovered,
    dynamicTablesMatched,
    invariantsPassed,
    orphanRecordsDetected,
  };

  const record = buildVerificationRecord({
    verificationId,
    backupId: manifest.identity.backupId,
    verificationType: 'QUICK_RESTORE_SQLITE',
    environment,
    state,
    startedAt,
    completedAt,
    durationMs,
    checks,
    failureReason,
  });

  return {
    record,
    detailedChecks,
  };
}
