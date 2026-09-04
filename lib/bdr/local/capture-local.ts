import fs from 'node:fs';
import type { BackupType, CaptureManifest, DatabaseSchemaMetadata } from '../types.ts';
import { sha256File } from '../hashing.ts';
import { buildBackupId } from '../ids.ts';
import {
  buildSnapshotFilename,
  buildSnapshotObjectKey,
  formatTimestampSlug,
} from '../naming.ts';
import { buildCaptureManifest } from '../manifests.ts';
import { validateCaptureManifest } from '../validation.ts';
import {
  restoreSqlIntoTemporarySqlite,
  discoverTableInventory,
  getTableCounts,
} from './sqlite-adapter.ts';

export interface CaptureLocalSqlArtifactParams {
  sqlPath: string;
  environment: string;
  database: string;
  tenantScope?: string | null;
  backupType: BackupType;
  scheduledAt: string;
  startedAt: string;
  completedAt: string;
  jobAttemptId: string;
  attemptNumber?: number;
  sourceCommit?: string | null;
  workerVersion?: string | null;
  databaseId?: string;
  tenantId?: string;
  createdBy?: string;
  triggerType?: string;
}

/**
 * Captures a local SQL artifact into a canonical Capture Manifest.
 *
 * 1. Verifies the SQL file exists.
 * 2. Obtains file size in bytes.
 * 3. Computes streaming SHA-256.
 * 4. Restores into an ephemeral isolated SQLite database.
 * 5. Discovers table inventory and table counts dynamically.
 * 6. Inspects d1_migrations if present.
 * 7. Constructs canonical backupId, filename, and future r2Key metadata.
 * 8. Builds and validates the Capture Manifest via the pure core.
 * 9. Guarantees cleanup of the temporary SQLite database in all scenarios.
 *
 * NOTE: Does NOT upload anything externally (local-only pipeline).
 */
export async function captureLocalSqlArtifact(
  params: CaptureLocalSqlArtifactParams
): Promise<Readonly<CaptureManifest>> {
  if (!fs.existsSync(params.sqlPath)) {
    throw new Error(`SQL file not found at path: ${params.sqlPath}`);
  }

  const stat = fs.statSync(params.sqlPath);
  if (!stat.isFile()) {
    throw new Error(`Specified path is not a file: ${params.sqlPath}`);
  }

  const sizeBytes = stat.size;
  const sha256 = await sha256File(params.sqlPath);

  // Isolate and restore
  const ctx = restoreSqlIntoTemporarySqlite(params.sqlPath);
  let tableInventory: string[] = [];
  let tableCounts: Record<string, number> = {};
  let schemaMeta: DatabaseSchemaMetadata | null = null;

  try {
    tableInventory = discoverTableInventory(ctx.db);
    tableCounts = getTableCounts(ctx.db, tableInventory);

    if (tableInventory.includes('d1_migrations')) {
      const latestRow = ctx.db
        .prepare('SELECT name FROM d1_migrations ORDER BY id DESC LIMIT 1;')
        .get() as { name: string } | undefined;
      const countRow = ctx.db
        .prepare('SELECT COUNT(*) as count FROM d1_migrations;')
        .get() as { count: number | bigint };

      schemaMeta = {
        latestMigration: latestRow ? latestRow.name : null,
        migrationCount: Number(countRow.count),
      };
    }
  } finally {
    ctx.destroy();
  }

  const windowId = formatTimestampSlug(params.completedAt);

  const backupId = buildBackupId({
    environment: params.environment,
    database: params.database,
    tenantScope: params.tenantScope,
    backupType: params.backupType,
    windowIdentifier: windowId,
  });

  const filename = buildSnapshotFilename({
    environment: params.environment,
    backupType: params.backupType,
    timestampIso: params.completedAt,
    extension: 'sql',
  });

  const r2Key = buildSnapshotObjectKey({
    environment: params.environment,
    database: params.database,
    tenantScope: params.tenantScope,
    timestampIso: params.completedAt,
    filename,
  });

  const manifest = buildCaptureManifest({
    backupId,
    jobAttemptId: params.jobAttemptId,
    attemptNumber: params.attemptNumber ?? 1,
    environment: params.environment,
    databaseName: params.database,
    databaseId: params.databaseId ?? `${params.database}-local-id`,
    tenantId: params.tenantId ?? params.tenantScope ?? 'global',
    sourceCommit: params.sourceCommit ?? null,
    workerVersion: params.workerVersion ?? null,
    databaseSchema: schemaMeta,
    tableInventory,
    tableCounts,
    filename,
    r2Key,
    sizeBytes,
    sha256,
    mimeType: 'application/x-sqlite-sql',
    backupType: params.backupType,
    scheduledAt: params.scheduledAt,
    startedAt: params.startedAt,
    completedAt: params.completedAt,
    createdBy: params.createdBy ?? 'bdr-local-pipeline',
    triggerType: params.triggerType ?? 'LOCAL_CAPTURE',
  });

  const val = validateCaptureManifest(manifest);
  if (!val.valid) {
    throw new Error(`Failed to create valid Capture Manifest: ${val.errors.join(', ')}`);
  }

  return manifest;
}
