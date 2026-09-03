import type {
  CaptureManifest,
  BackupType,
  DatabaseSchemaMetadata,
} from './types.ts';
import {
  CAPTURE_MANIFEST_TYPE,
  CAPTURE_MANIFEST_SCHEMA_VERSION,
} from './constants.ts';
import { normalizeTableInventory, validateCaptureManifest } from './validation.ts';

export interface BuildCaptureManifestParams {
  backupId: string;
  jobAttemptId: string;
  attemptNumber?: number;
  environment: string;
  databaseName: string;
  databaseId: string;
  tenantId: string;
  sourceCommit?: string | null;
  workerVersion?: string | null;
  databaseSchema?: DatabaseSchemaMetadata | null;
  tableInventory: string[];
  tableCounts: Record<string, number>;
  filename: string;
  r2Key: string;
  sizeBytes: number;
  sha256: string;
  mimeType?: string;
  backupType: BackupType;
  scheduledAt: string;
  startedAt: string;
  completedAt: string;
  createdBy?: string;
  triggerType?: string;
}

export function deepFreeze<T extends object>(obj: T): Readonly<T> {
  Object.freeze(obj);
  for (const key of Object.keys(obj)) {
    const val = (obj as Record<string, unknown>)[key];
    if (val !== null && typeof val === 'object' && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  }
  return obj;
}

export function buildCaptureManifest(params: BuildCaptureManifestParams): Readonly<CaptureManifest> {
  const normalizedInventory = normalizeTableInventory(params.tableInventory);

  const manifest: CaptureManifest = {
    manifestType: CAPTURE_MANIFEST_TYPE,
    schemaVersion: CAPTURE_MANIFEST_SCHEMA_VERSION,
    identity: {
      backupId: params.backupId,
      jobAttemptId: params.jobAttemptId,
      attemptNumber: params.attemptNumber ?? 1,
    },
    context: {
      environment: params.environment,
      databaseName: params.databaseName,
      databaseId: params.databaseId,
      tenantId: params.tenantId,
      sourceCommit: params.sourceCommit ?? null,
      workerVersion: params.workerVersion ?? null,
      databaseSchema: {
        latestMigration: params.databaseSchema?.latestMigration ?? null,
        migrationCount: params.databaseSchema?.migrationCount ?? null,
      },
    },
    databaseSnapshot: {
      tableInventory: normalizedInventory,
      tableCounts: { ...params.tableCounts },
    },
    artifact: {
      filename: params.filename,
      r2Key: params.r2Key,
      sizeBytes: params.sizeBytes,
      sha256: params.sha256.toLowerCase(),
      mimeType: params.mimeType || 'application/sql',
    },
    capture: {
      backupType: params.backupType,
      scheduledAt: params.scheduledAt,
      startedAt: params.startedAt,
      completedAt: params.completedAt,
    },
    audit: {
      createdBy: params.createdBy || 'github-actions:backup-d1',
      triggerType: params.triggerType || 'scheduled_cron',
    },
  };

  const validation = validateCaptureManifest(manifest);
  if (!validation.valid) {
    throw new Error(
      `Cannot construct invalid CaptureManifest:\n- ${validation.errors.join('\n- ')}`
    );
  }

  // Guarantee runtime immutability
  return deepFreeze(manifest);
}
