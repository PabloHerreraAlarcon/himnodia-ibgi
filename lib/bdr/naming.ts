import type { BackupType } from './types.ts';
import { BACKUP_TYPES } from './constants.ts';

export function sanitizePathComponent(component: string): string {
  if (typeof component !== 'string' || !component.trim()) {
    throw new Error('Path component must be a non-empty string');
  }

  const trimmed = component.trim();

  // Reject path traversal and dangerous characters
  if (
    trimmed.includes('..') ||
    trimmed.includes('/') ||
    trimmed.includes('\\') ||
    trimmed.includes('\0') ||
    /[\x00-\x1f\x7f]/.test(trimmed)
  ) {
    throw new Error(`Unsafe path component rejected: "${component}"`);
  }

  // Allow alphanumeric, dash, underscore, dot
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
    throw new Error(`Invalid characters in path component: "${component}"`);
  }

  return trimmed;
}

/**
 * Canonical deterministic string comparator for BDR contracts.
 * Performs code point ordering (< and >) independent of host OS locale or collation rules.
 */
export function compareCanonicalStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function formatTimestampSlug(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO timestamp: "${isoString}"`);
  }
  // YYYY-MM-DDTHH-mm-ssZ
  return date.toISOString().replace(/:/g, '-').replace(/\.\d{3}/, '');
}

export function parseYearMonth(isoString: string): { year: string; month: string } {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO timestamp: "${isoString}"`);
  }
  const year = date.getUTCFullYear().toString().padStart(4, '0');
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  return { year, month };
}

export function slugifyBackupId(backupId: string): string {
  if (typeof backupId !== 'string' || !backupId.trim()) {
    throw new Error('backupId must be a non-empty string');
  }
  // replace colons with dashes for filesystem/key safety
  return backupId.trim().replace(/:/g, '-');
}

export interface BuildSnapshotFilenameParams {
  environment: string;
  backupType: BackupType;
  timestampIso: string;
  extension?: string;
}

export function buildSnapshotFilename(params: BuildSnapshotFilenameParams): string {
  const env = sanitizePathComponent(params.environment.toLowerCase());
  const ext = sanitizePathComponent(params.extension || 'sql');

  if (!BACKUP_TYPES.includes(params.backupType)) {
    throw new Error(`Invalid backupType: "${params.backupType}"`);
  }

  const typeSlug = params.backupType.toLowerCase().replace(/_/g, '-');
  const timeSlug = formatTimestampSlug(params.timestampIso);

  return `himnodia-${env}-${typeSlug}-${timeSlug}.${ext}`;
}

export interface BuildObjectKeyParams {
  prefix?: string;
  environment: string;
  database: string;
  tenantScope?: string | null;
  timestampIso: string;
  filename: string;
}

/**
 * Builds the canonical R2 object key for a database snapshot.
 * Physical DB backup:  <prefix>/environments/<env>/databases/<database>/snapshots/<YYYY>/<MM>/<filename>
 * Logical Tenant export: <prefix>/environments/<env>/databases/<database>/tenants/<tenant>/snapshots/<YYYY>/<MM>/<filename>
 */
export function buildSnapshotObjectKey(params: BuildObjectKeyParams): string {
  const prefix = sanitizePathComponent(params.prefix || 'v1');
  const env = sanitizePathComponent(params.environment.toLowerCase());
  const db = sanitizePathComponent(params.database.toLowerCase());
  const filename = sanitizePathComponent(params.filename);
  const { year, month } = parseYearMonth(params.timestampIso);

  if (params.tenantScope) {
    const tenant = sanitizePathComponent(params.tenantScope.toLowerCase());
    return `${prefix}/environments/${env}/databases/${db}/tenants/${tenant}/snapshots/${year}/${month}/${filename}`;
  }

  return `${prefix}/environments/${env}/databases/${db}/snapshots/${year}/${month}/${filename}`;
}

export function buildManifestObjectKey(params: BuildObjectKeyParams): string {
  const prefix = sanitizePathComponent(params.prefix || 'v1');
  const env = sanitizePathComponent(params.environment.toLowerCase());
  const db = sanitizePathComponent(params.database.toLowerCase());
  const filename = sanitizePathComponent(params.filename);
  const { year, month } = parseYearMonth(params.timestampIso);

  const manifestFilename = filename.endsWith('.sql')
    ? filename.replace(/\.sql$/, '.manifest.json')
    : `${filename}.manifest.json`;

  if (params.tenantScope) {
    const tenant = sanitizePathComponent(params.tenantScope.toLowerCase());
    return `${prefix}/environments/${env}/databases/${db}/tenants/${tenant}/manifests/${year}/${month}/${manifestFilename}`;
  }

  return `${prefix}/environments/${env}/databases/${db}/manifests/${year}/${month}/${manifestFilename}`;
}

export interface BuildLifecycleObjectKeyParams {
  prefix?: string;
  environment: string;
  database: string;
  tenantScope?: string | null;
  backupId: string;
}

export function buildLifecycleObjectKey(params: BuildLifecycleObjectKeyParams): string {
  const prefix = sanitizePathComponent(params.prefix || 'v1');
  const env = sanitizePathComponent(params.environment.toLowerCase());
  const db = sanitizePathComponent(params.database.toLowerCase());
  const slug = sanitizePathComponent(slugifyBackupId(params.backupId));

  if (params.tenantScope) {
    const tenant = sanitizePathComponent(params.tenantScope.toLowerCase());
    return `${prefix}/environments/${env}/databases/${db}/tenants/${tenant}/lifecycle/${slug}.lifecycle.json`;
  }

  return `${prefix}/environments/${env}/databases/${db}/lifecycle/${slug}.lifecycle.json`;
}

export interface BuildVerificationObjectKeyParams {
  prefix?: string;
  environment: string;
  database: string;
  tenantScope?: string | null;
  backupId: string;
  verificationId: string;
}

export function buildVerificationObjectKey(params: BuildVerificationObjectKeyParams): string {
  const prefix = sanitizePathComponent(params.prefix || 'v1');
  const env = sanitizePathComponent(params.environment.toLowerCase());
  const db = sanitizePathComponent(params.database.toLowerCase());
  const slug = sanitizePathComponent(slugifyBackupId(params.backupId));
  const verId = sanitizePathComponent(params.verificationId);

  if (params.tenantScope) {
    const tenant = sanitizePathComponent(params.tenantScope.toLowerCase());
    return `${prefix}/environments/${env}/databases/${db}/tenants/${tenant}/verifications/${slug}/${verId}.verify.json`;
  }

  return `${prefix}/environments/${env}/databases/${db}/verifications/${slug}/${verId}.verify.json`;
}

export interface BuildOrphanObjectKeyParams {
  prefix?: string;
  environment: string;
  database: string;
  tenantScope?: string | null;
  orphanId: string;
}

export function buildOrphanObjectKey(params: BuildOrphanObjectKeyParams): string {
  const prefix = sanitizePathComponent(params.prefix || 'v1');
  const env = sanitizePathComponent(params.environment.toLowerCase());
  const db = sanitizePathComponent(params.database.toLowerCase());
  const orphanId = sanitizePathComponent(params.orphanId);

  if (params.tenantScope) {
    const tenant = sanitizePathComponent(params.tenantScope.toLowerCase());
    return `${prefix}/environments/${env}/databases/${db}/tenants/${tenant}/orphans/${orphanId}.json`;
  }

  return `${prefix}/environments/${env}/databases/${db}/orphans/${orphanId}.json`;
}
