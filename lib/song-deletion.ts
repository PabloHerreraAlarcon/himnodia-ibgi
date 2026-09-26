type DeletionDatabase = Pick<D1Database, 'prepare' | 'batch'>;
type PendingDeletion = { title: string; objectKeys: string[] };

export function songDeletionKey(id: number) { return `song_file_cleanup_v1:${id}`; }

export async function deleteSongRecoverably(db: DeletionDatabase, id: number, actor: string) {
  const key = songDeletionKey(id);
  let pending = await db.prepare('SELECT value FROM app_meta WHERE key=?').bind(key).first<{ value: string }>();
  if (!pending) {
    // The manifest and relational deletion commit together. A restrictive FK
    // or any SQL failure rolls back everything. Physical files are retained.
    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO app_meta (key,value)
        SELECT ?, json_object('title',title,'objectKeys',json(coalesce((
          SELECT json_group_array(object_key) FROM resources WHERE song_id=songs.id AND object_key IS NOT NULL
        ),'[]'))) FROM songs
        WHERE id=? AND deleted_at IS NOT NULL
          AND NOT EXISTS (SELECT 1 FROM event_songs WHERE song_id=songs.id)`).bind(key,id),
      db.prepare(`INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at)
        SELECT ?, 'song.deleted_permanently', 'song', ?, json_object('title',songs.title), ?
        FROM songs WHERE id=? AND deleted_at IS NOT NULL
          AND EXISTS (SELECT 1 FROM app_meta WHERE key=?)`).bind(actor,String(id),Math.floor(Date.now()/1000),id,key),
      db.prepare('DELETE FROM songs WHERE id=? AND deleted_at IS NOT NULL AND EXISTS (SELECT 1 FROM app_meta WHERE key=?)').bind(id,key),
    ]);
    pending = await db.prepare('SELECT value FROM app_meta WHERE key=?').bind(key).first<{ value: string }>();
  }
  if (!pending) return { status: 'conflict' as const };
  // Never clean up if the song still exists (including a manually restored ID).
  if (await db.prepare('SELECT id FROM songs WHERE id=?').bind(id).first()) return { status: 'conflict' as const };
  const parsed: unknown = JSON.parse(pending.value);
  if (!parsed || typeof parsed !== 'object' || !('objectKeys' in parsed)
      || !Array.isArray(parsed.objectKeys) || !parsed.objectKeys.every(key => typeof key === 'string' && key.length > 0)) {
    throw new Error('Invalid song cleanup manifest');
  }
  const manifest = parsed as PendingDeletion;
  if (manifest.objectKeys.length) return { status: 'pending' as const };
  await db.prepare('DELETE FROM app_meta WHERE key=? AND value=?').bind(key,pending.value).run();
  return { status: 'deleted' as const };
}
