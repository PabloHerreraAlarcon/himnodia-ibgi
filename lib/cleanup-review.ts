type Job = {key:string;value:string};

export const RETENTION_WINDOW_DAYS = 30;
export const RETENTION_WINDOW_MS = RETENTION_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export type RetentionStatus = 'in_retention' | 'review_eligible' | 'unknown_age';

export interface CleanupJobItem {
  id: string;
  files: number;
  protectedFiles: number;
  valid: boolean;
  title: string | null;
  origin: string;
  reason: string;
  retiredAt: string | null;
  minReviewDate: string | null;
  retentionStatus: RetentionStatus;
  daysRemaining: number | null;
}

export interface RetentionBudgetSummary {
  totalJobs: number;
  totalFiles: number;
  protectedFiles: number;
  unreferencedFiles: number;
  inRetentionJobs: number;
  reviewEligibleJobs: number;
  unknownAgeJobs: number;
  retentionWindowDays: number;
  safePolicyNote: string;
}

export function parseCleanupReview(job: Job) {
  try {
    const parsed: unknown = JSON.parse(job.value);
    const list = job.key.startsWith('song_file_cleanup_v1:') && parsed && typeof parsed === 'object' && 'objectKeys' in parsed
      ? (parsed as { objectKeys: unknown }).objectKeys
      : (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'keys' in parsed)
        ? (parsed as { keys: unknown }).keys
        : parsed;
    if (!Array.isArray(list) || list.length > 1000 || !list.every(key => typeof key === 'string' && key.length > 0)) return null;
    return [...new Set<string>(list)];
  } catch { return null; }
}

export function parseCleanupDetails(job: Job, now = Date.now()) {
  const keys = parseCleanupReview(job);
  if (!keys) {
    return {
      valid: false,
      keys: null,
      title: null,
      origin: 'Manifiesto no interpretable',
      reason: 'unknown',
      retiredAt: null,
      minReviewDate: null,
      retentionStatus: 'unknown_age' as RetentionStatus,
      daysRemaining: null,
    };
  }

  let title: string | null = null;
  let origin = 'Origen no clasificado';
  let reason = 'unknown';
  let rawRetiredAt: number | null = null;

  try {
    const parsed: unknown = JSON.parse(job.value);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      if (typeof obj.title === 'string' && obj.title.trim()) {
        title = obj.title.trim();
      }
      if (typeof obj.retiredAt === 'number' && Number.isFinite(obj.retiredAt)) {
        rawRetiredAt = obj.retiredAt < 2000000000 ? obj.retiredAt * 1000 : obj.retiredAt;
      } else if (typeof obj.retiredAt === 'string') {
        const parsedTime = Date.parse(obj.retiredAt);
        if (!Number.isNaN(parsedTime)) rawRetiredAt = parsedTime;
      }
      if (typeof obj.reason === 'string') {
        reason = obj.reason;
      }
    }
  } catch {
    // handled gracefully
  }

  if (job.key.startsWith('song_file_cleanup_v1:')) {
    const idNum = job.key.replace('song_file_cleanup_v1:', '');
    origin = `Ficha de himno #${idNum}${title ? ` («${title}»)` : ''} (eliminación definitiva)`;
    if (reason === 'unknown') reason = 'song.deleted_permanently';
  } else if (job.key.startsWith('resource_cleanup_v1:')) {
    origin = 'Edición de recursos (reemplazo o desvinculación)';
    if (reason === 'unknown') reason = 'resource.replaced';
  }

  let retiredAt: string | null = null;
  let minReviewDate: string | null = null;
  let retentionStatus: RetentionStatus = 'unknown_age';
  let daysRemaining: number | null = null;

  if (rawRetiredAt !== null && rawRetiredAt > 0 && rawRetiredAt < 4102444800000) {
    retiredAt = new Date(rawRetiredAt).toISOString();
    const minReviewMs = rawRetiredAt + RETENTION_WINDOW_MS;
    minReviewDate = new Date(minReviewMs).toISOString();
    if (now < minReviewMs) {
      retentionStatus = 'in_retention';
      daysRemaining = Math.max(1, Math.ceil((minReviewMs - now) / (24 * 60 * 60 * 1000)));
    } else {
      retentionStatus = 'review_eligible';
      daysRemaining = 0;
    }
  }

  return {
    valid: true,
    keys,
    title,
    origin,
    reason,
    retiredAt,
    minReviewDate,
    retentionStatus,
    daysRemaining,
  };
}

export function computeRetentionBudget(
  jobs: Array<Pick<CleanupJobItem, 'files' | 'protectedFiles' | 'retentionStatus'>>
): RetentionBudgetSummary {
  const totalJobs = jobs.length;
  const totalFiles = jobs.reduce((sum, j) => sum + j.files, 0);
  const protectedFiles = jobs.reduce((sum, j) => sum + j.protectedFiles, 0);
  const unreferencedFiles = Math.max(0, totalFiles - protectedFiles);
  const inRetentionJobs = jobs.filter(j => j.retentionStatus === 'in_retention').length;
  const reviewEligibleJobs = jobs.filter(j => j.retentionStatus === 'review_eligible').length;
  const unknownAgeJobs = jobs.filter(j => j.retentionStatus === 'unknown_age').length;

  return {
    totalJobs,
    totalFiles,
    protectedFiles,
    unreferencedFiles,
    inRetentionJobs,
    reviewEligibleJobs,
    unknownAgeJobs,
    retentionWindowDays: RETENTION_WINDOW_DAYS,
    safePolicyNote: 'La política de retención de 30 días conserva los objetos en almacenamiento sin borrado físico automático. Cumplir 30 días habilita la revisión de descarte seguro, pero nunca elimina archivos por sí misma.',
  };
}

// Read only: two bounded queries per page, no R2 calls and no cleanup execution.
export async function listCleanupReview(db: Pick<D1Database, 'prepare'>, cursor = '', now = Date.now()) {
  const result = await db.prepare(`SELECT key,value FROM app_meta
    WHERE (key GLOB 'resource_cleanup_v1:*' OR key GLOB 'song_file_cleanup_v1:*') AND key>?
    ORDER BY key LIMIT 21`).bind(cursor).all<Job>();
  const page = result.results.slice(0, 20);
  const parsed = page.map(job => ({ job, details: parseCleanupDetails(job, now) }));
  const allKeys = [...new Set(parsed.flatMap(row => row.details.keys ?? []))];
  const references = allKeys.length ? await db.prepare(`SELECT object_key FROM resources WHERE object_key IN (SELECT value FROM json_each(?))
    UNION SELECT object_key FROM study_materials WHERE object_key IN (SELECT value FROM json_each(?))`)
    .bind(JSON.stringify(allKeys), JSON.stringify(allKeys)).all<{ object_key: string }>() : { results: [] };
  const used = new Set(references.results.map(row => row.object_key));

  const items: CleanupJobItem[] = parsed.map(({ job, details }) => {
    const keys = details.keys;
    const files = keys?.length ?? 0;
    const protectedFiles = keys?.filter(key => key.startsWith('profiles/') || used.has(key)).length ?? 0;
    return {
      id: job.key,
      files,
      protectedFiles,
      valid: details.valid,
      title: details.title,
      origin: details.origin,
      reason: details.reason,
      retiredAt: details.retiredAt,
      minReviewDate: details.minReviewDate,
      retentionStatus: details.retentionStatus,
      daysRemaining: details.daysRemaining,
    };
  });

  const budget = computeRetentionBudget(items);

  return {
    jobs: items,
    budget,
    nextCursor: result.results.length > 20 ? page.at(-1)!.key : null,
  };
}

