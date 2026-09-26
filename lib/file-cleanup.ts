type Database = Pick<D1Database, 'prepare'>;

// Retention policy: nonempty manifests remain pending. No R2 capability is
// accepted: a reference lookup cannot authorize physical deletion safely.
// Only empty jobs can be completed without deleting an object.
export async function finalizeEmptyCleanupJob(db: Database, jobKey: string) {
  if (!jobKey.startsWith('resource_cleanup_v1:')) throw new Error('Invalid cleanup job');
  const job = await db.prepare('SELECT value FROM app_meta WHERE key=?').bind(jobKey).first<{value:string}>();
  if (!job) return true;
  const keys: unknown = JSON.parse(job.value);
  if (!Array.isArray(keys) || !keys.every(key => typeof key === 'string' && key.length > 0)) throw new Error('Invalid cleanup manifest');
  const complete = keys.length === 0;
  if (complete) await db.prepare('DELETE FROM app_meta WHERE key=? AND value=?').bind(jobKey,job.value).run();
  return complete;
}

export async function queueFileRetention(db: Database, keys: string[]) {
  if (!keys.every(key => typeof key === 'string' && key.length > 0)) throw new Error('Invalid cleanup manifest');
  if (!keys.length) return true;
  const jobKey = `resource_cleanup_v1:${crypto.randomUUID()}`;
  await db.prepare('INSERT INTO app_meta(key,value) VALUES(?,?)').bind(jobKey,JSON.stringify([...new Set(keys)])).run();
  return false;
}
