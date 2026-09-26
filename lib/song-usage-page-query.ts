import { encodeSongUsageCursor, songUsagePageLimit, SONG_USAGE_PAGE_LIMIT, SONG_USAGE_PAGE_ORDER, SONG_USAGE_PAGE_PREDICATE, type SongUsagePageCursor } from './song-usage-pagination.ts';

export type SongUsagePageQuery = {
  sql: string;
  params: (number | string)[];
};

/**
 * Completed, non-rehearsal history with a one-row lookahead.
 * All user values are bound by the caller, never interpolated into SQL.
 */
export function buildSongUsagePageQuery(songId: number, cursor: SongUsagePageCursor | null, limit = SONG_USAGE_PAGE_LIMIT, filters: { from?: number; to?: number; kind?: string } = {}): SongUsagePageQuery {
  if (!Number.isSafeInteger(songId) || songId <= 0) throw new Error('Invalid song id');
  const safeLimit = songUsagePageLimit(limit);
  if (cursor) encodeSongUsageCursor(cursor);
  const cursorSql = cursor ? ` AND ${SONG_USAGE_PAGE_PREDICATE}` : '';
  const conditions: string[] = [];
  const params: (number | string)[] = [songId];
  for (const [key, operator] of [['from', '>='], ['to', '<=']] as const) {
    const value = filters[key];
    if (value !== undefined) {
      if (!Number.isFinite(value)) throw new Error('Invalid date filter');
      conditions.push(`me.starts_at ${operator} ?`);
      params.push(value);
    }
  }
  if (filters.kind && filters.kind !== 'all') {
    if (!['service', 'conference', 'special'].includes(filters.kind)) throw new Error('Invalid activity kind');
    conditions.push('me.kind = ?');
    params.push(filters.kind);
  }
  if (cursor) params.push(cursor.startsAt, cursor.startsAt, cursor.eventSongId);
  params.push(safeLimit + 1);
  return {
    sql: `SELECT es.id AS event_song_id, me.id AS event_id, me.title AS event_title, me.kind AS event_kind, me.starts_at, eso.status AS outcome FROM event_songs es INNER JOIN ministry_events me ON me.id = es.event_id LEFT JOIN event_song_outcomes eso ON eso.event_song_id = es.id WHERE es.song_id = ? AND me.status = 'completed' AND me.kind != 'rehearsal' AND EXISTS (SELECT 1 FROM songs s WHERE s.id = es.song_id)${conditions.length ? ' AND ' + conditions.join(' AND ') : ''}${cursorSql} ORDER BY ${SONG_USAGE_PAGE_ORDER} LIMIT ?`,
    params,
  };
}
