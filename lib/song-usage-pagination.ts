export type SongUsagePageItem = {
  eventSongId: number;
  startsAt: number;
  [key: string]: unknown;
};

export type SongUsagePageCursor = { startsAt: number; eventSongId: number };
export type SongUsagePage<T extends SongUsagePageItem> = { items: T[]; nextCursor: string | null };
export const SONG_USAGE_PAGE_LIMIT = 50;
export const SONG_USAGE_PAGE_PREDICATE = '(me.starts_at < ? OR (me.starts_at = ? AND es.id < ?))';
export const SONG_USAGE_PAGE_ORDER = 'me.starts_at DESC, es.id DESC';

export function songUsagePageLimit(limit: number): number {
  if (!Number.isFinite(limit)) throw new Error('Invalid page limit');
  return Math.max(1, Math.min(SONG_USAGE_PAGE_LIMIT, Math.trunc(limit)));
}

function isValidCursor(value: unknown): value is SongUsagePageCursor {
  return typeof value === 'object' && value !== null
    && Number.isSafeInteger((value as SongUsagePageCursor).startsAt)
    && Number.isSafeInteger((value as SongUsagePageCursor).eventSongId)
    && (value as SongUsagePageCursor).startsAt >= 0
    && (value as SongUsagePageCursor).eventSongId > 0;
}

export function encodeSongUsageCursor(cursor: SongUsagePageCursor): string {
  if (!isValidCursor(cursor)) throw new Error('Invalid song usage cursor');
  return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url');
}

export function decodeSongUsageCursor(value: string | null | undefined): SongUsagePageCursor | null {
  if (!value) return null;
  if (value.length > 256 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as unknown;
    return isValidCursor(decoded) ? decoded : null;
  } catch { return null; }
}

function isAfterCursor<T extends SongUsagePageItem>(item: T, cursor: SongUsagePageCursor | null): boolean {
  return !cursor || item.startsAt < cursor.startsAt
    || (item.startsAt === cursor.startsAt && item.eventSongId < cursor.eventSongId);
}

/** Reference implementation used to prove page boundaries before wiring SQL/UI. */
export function takeSongUsagePage<T extends SongUsagePageItem>(
  items: readonly T[], cursor: SongUsagePageCursor | null = null, limit = SONG_USAGE_PAGE_LIMIT,
): SongUsagePage<T> {
  const safeLimit = songUsagePageLimit(limit);
  const ordered = [...items].sort((a, b) => b.startsAt - a.startsAt || b.eventSongId - a.eventSongId);
  const candidates = ordered.filter(item => isAfterCursor(item, cursor));
  const page = candidates.slice(0, safeLimit);
  const last = page.at(-1);
  return {
    items: page,
    nextCursor: candidates.length > page.length && last
      ? encodeSongUsageCursor({ startsAt: last.startsAt, eventSongId: last.eventSongId }) : null,
  };
}
