import type { OrphanRecord, OrphanState } from './types.ts';
import {
  ORPHAN_RECORD_TYPE,
  ORPHAN_RECORD_SCHEMA_VERSION,
} from './constants.ts';
import { validateOrphanRecord } from './validation.ts';

export interface CreateOrphanRecordParams {
  orphanId: string;
  objectKey: string;
  firstSeenAt?: string;
  sizeBytes: number;
  sha256?: string | null;
  candidateBackupId?: string | null;
  reason: string;
}

export function createOrphanRecord(params: CreateOrphanRecordParams): OrphanRecord {
  const now = new Date().toISOString();
  const record: OrphanRecord = {
    recordType: ORPHAN_RECORD_TYPE,
    schemaVersion: ORPHAN_RECORD_SCHEMA_VERSION,
    orphanId: params.orphanId,
    objectKey: params.objectKey,
    firstSeenAt: params.firstSeenAt || now,
    lastSeenAt: now,
    sizeBytes: params.sizeBytes,
    sha256: params.sha256 ?? null,
    candidateBackupId: params.candidateBackupId ?? null,
    reason: params.reason,
    status: 'DETECTED',
  };

  const val = validateOrphanRecord(record);
  if (!val.valid) {
    throw new Error(`Cannot build invalid OrphanRecord: ${val.errors.join(', ')}`);
  }

  return record;
}

export interface TransitionOrphanParams {
  currentRecord: OrphanRecord;
  nextStatus: OrphanState;
  nowUtc?: string;
  sha256?: string | null;
  candidateBackupId?: string | null;
}

const ALLOWED_ORPHAN_TRANSITIONS: Record<OrphanState, OrphanState[]> = {
  DETECTED: ['INVESTIGATING', 'RECONCILED', 'AUTHORIZED_FOR_EXPIRATION'],
  INVESTIGATING: ['RECONCILED', 'AUTHORIZED_FOR_EXPIRATION'],
  RECONCILED: [], // Terminal resolved state (reconciled with valid manifest)
  AUTHORIZED_FOR_EXPIRATION: [], // Terminal authorized state for GFS expiration queue
};

/**
 * CRITICAL SAFETY INVARIANT:
 * AUTHORIZED_FOR_EXPIRATION is purely a logical classification flag indicating that an
 * authorized administrator has examined the orphan and approved it to enter the formal GFS
 * expiration evaluation pipeline.
 *
 * It DOES NOT execute physical file deletion, nor does it authorize deletion outside the
 * strict evaluateDeletionEligibility protocol (72h grace period, immunity checks, verified backups).
 */
export function isOrphanEligibleForGfsEvaluation(record: OrphanRecord): boolean {
  return record.status === 'AUTHORIZED_FOR_EXPIRATION';
}

export function transitionOrphanStatus(params: TransitionOrphanParams): OrphanRecord {
  const allowed = ALLOWED_ORPHAN_TRANSITIONS[params.currentRecord.status];
  if (!allowed.includes(params.nextStatus)) {
    throw new Error(
      `Invalid orphan state transition from "${params.currentRecord.status}" to "${params.nextStatus}"`
    );
  }

  const now = params.nowUtc || new Date().toISOString();

  const updated: OrphanRecord = {
    ...params.currentRecord,
    status: params.nextStatus,
    lastSeenAt: now,
    sha256: params.sha256 !== undefined ? params.sha256 : params.currentRecord.sha256,
    candidateBackupId:
      params.candidateBackupId !== undefined
        ? params.candidateBackupId
        : params.currentRecord.candidateBackupId,
  };

  const val = validateOrphanRecord(updated);
  if (!val.valid) {
    throw new Error(`Cannot transition to invalid OrphanRecord: ${val.errors.join(', ')}`);
  }

  return updated;
}
