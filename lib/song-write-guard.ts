// Only server-authored SQL is accepted. Each related mutation must explicitly
// include the marker; omitting it fails before any batch can execute.
export function songWriteGuard(db: Pick<D1Database, 'prepare'>, id: number, token: string) {
  return {
    prepare(query: string) {
      if (!query.endsWith('/* song-write */')) throw new Error('Missing song write guard');
      const guarded = query.replace('/* song-write */', 'EXISTS (SELECT 1 FROM songs WHERE id=? AND edit_token=?)');
      return { bind(...values: unknown[]) { return db.prepare(guarded).bind(...values, id, token); } };
    },
  };
}
