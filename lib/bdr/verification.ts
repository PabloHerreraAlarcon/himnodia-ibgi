import type {
  VerificationRecord,
  VerificationType,
  VerificationState,
  VerificationChecks,
} from './types.ts';
import {
  VERIFICATION_RECORD_TYPE,
  VERIFICATION_RECORD_SCHEMA_VERSION,
} from './constants.ts';
import { validateVerificationRecord } from './validation.ts';

export interface BuildVerificationRecordParams {
  verificationId: string;
  backupId: string;
  verificationType: VerificationType;
  environment?: string;
  state: VerificationState;
  startedAt: string;
  completedAt?: string | null;
  durationMs?: number | null;
  checks: VerificationChecks;
  failureReason?: string | null;
}

export function buildVerificationRecord(
  params: BuildVerificationRecordParams
): VerificationRecord {
  const record: VerificationRecord = {
    recordType: VERIFICATION_RECORD_TYPE,
    schemaVersion: VERIFICATION_RECORD_SCHEMA_VERSION,
    verificationId: params.verificationId,
    backupId: params.backupId,
    verificationType: params.verificationType,
    environment: params.environment || 'local-test-runner',
    state: params.state,
    startedAt: params.startedAt,
    completedAt: params.completedAt ?? null,
    durationMs: params.durationMs ?? null,
    checks: params.checks,
    failureReason: params.failureReason ?? null,
  };

  const val = validateVerificationRecord(record);
  if (!val.valid) {
    throw new Error(`Cannot build invalid VerificationRecord: ${val.errors.join(', ')}`);
  }

  return record;
}
