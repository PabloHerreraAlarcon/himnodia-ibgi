import { randomUUID } from 'node:crypto';
import type { BackupType } from './types.ts';
import { BACKUP_TYPES } from './constants.ts';

export interface BuildBackupIdParams {
  environment: string;
  database: string;
  tenantScope?: string | null;
  backupType: BackupType;
  windowIdentifier: string;
}

export interface ParsedBackupId {
  prefix: string;
  environment: string;
  database: string;
  tenantScope: string | null;
  backupType: BackupType;
  windowIdentifier: string;
}

const BACKUP_ID_SEGMENT_REGEX = /^[a-z0-9-_]+$/;
const JOB_ATTEMPT_REGEX = /^att-[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function buildBackupId(params: BuildBackupIdParams): string {
  const env = params.environment.trim().toLowerCase();
  const db = params.database.trim().toLowerCase();
  const type = params.backupType;
  const windowId = params.windowIdentifier.trim();
  const tenant = params.tenantScope ? params.tenantScope.trim().toLowerCase() : null;

  if (!env || !BACKUP_ID_SEGMENT_REGEX.test(env)) {
    throw new Error(`Invalid environment segment in backupId: "${params.environment}"`);
  }
  if (!db || !BACKUP_ID_SEGMENT_REGEX.test(db)) {
    throw new Error(`Invalid database segment in backupId: "${params.database}"`);
  }
  if (tenant !== null && (!tenant || !BACKUP_ID_SEGMENT_REGEX.test(tenant))) {
    throw new Error(`Invalid tenantScope segment in backupId: "${params.tenantScope}"`);
  }
  if (!BACKUP_TYPES.includes(type)) {
    throw new Error(`Invalid backupType: "${params.backupType}"`);
  }
  if (!windowId || /\s/.test(windowId)) {
    throw new Error(`Invalid windowIdentifier in backupId: "${params.windowIdentifier}"`);
  }

  const normalizedType = type.toLowerCase().replace(/_/g, '-');

  // Physical database backup format: himnodia:<env>:<database>:<type>:<window>
  // Logical tenant export format:    himnodia:<env>:<database>:tenant-<tenant>:<type>:<window>
  if (tenant) {
    return `himnodia:${env}:${db}:tenant-${tenant}:${normalizedType}:${windowId}`;
  }

  return `himnodia:${env}:${db}:${normalizedType}:${windowId}`;
}

export function parseBackupId(backupId: string): ParsedBackupId {
  if (typeof backupId !== 'string' || !backupId.trim()) {
    throw new Error('backupId must be a non-empty string');
  }

  const parts = backupId.split(':');
  if (parts.length < 5 || parts[0] !== 'himnodia') {
    throw new Error(`Malformed backupId structure: "${backupId}"`);
  }

  const prefix = parts[0];
  const environment = parts[1];
  const database = parts[2];

  let tenantScope: string | null = null;
  let rawType = parts[3];
  let windowParts = parts.slice(4);

  // Check if 4th segment is tenant scope: "tenant-<slug>"
  if (parts[3].startsWith('tenant-')) {
    tenantScope = parts[3].slice(7);
    rawType = parts[4];
    windowParts = parts.slice(5);
  }

  if (windowParts.length === 0) {
    throw new Error(`Missing windowIdentifier in backupId: "${backupId}"`);
  }

  const windowIdentifier = windowParts.join(':');
  const normalizedTypeUpper = rawType.toUpperCase().replace(/-/g, '_');

  if (!BACKUP_TYPES.includes(normalizedTypeUpper as BackupType)) {
    throw new Error(`Unrecognized backupType in backupId: "${rawType}"`);
  }

  return {
    prefix,
    environment,
    database,
    tenantScope,
    backupType: normalizedTypeUpper as BackupType,
    windowIdentifier,
  };
}

export function isValidBackupId(id: unknown): id is string {
  if (typeof id !== 'string' || !id.trim()) return false;
  try {
    parseBackupId(id);
    return true;
  } catch {
    return false;
  }
}

export function createJobAttemptId(injectedUuid?: string): string {
  if (injectedUuid !== undefined) {
    const trimmed = injectedUuid.trim();
    if (!UUID_REGEX.test(trimmed)) {
      throw new Error(`Invalid injected UUID for jobAttemptId: "${injectedUuid}"`);
    }
    return `att-${trimmed}`;
  }
  return `att-${randomUUID()}`;
}

export function isValidJobAttemptId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  return JOB_ATTEMPT_REGEX.test(id.trim());
}
