import type { SongUsageItem, UsageTimelineItem } from './song-usage-transport.ts';
import { getRotationTier } from './ministry-statistics.ts';

/** Same window semantics as the explorer, with one pass and one date parse per row. */
export function computeSongUsageWindow(songs: SongUsageItem[], reference: Date, cutoff: Date | null, kind: string) {
  const to = reference.getTime();
  const from = cutoff?.getTime() ?? -Infinity;
  return songs.map(song => {
    const filteredTimeline: UsageTimelineItem[] = [];
    const performedDates: Date[] = [];
    let filteredSkipped = 0;
    for (const item of song.timeline) {
      const date = new Date(item.startsAt);
      if (!(date.getTime() <= to && date.getTime() >= from) || (kind !== 'all' && item.eventKind !== kind)) continue;
      filteredTimeline.push(item);
      if (item.status === 'performed') performedDates.push(date);
      if (item.status === 'skipped') filteredSkipped++;
    }
    const filteredPerformed = performedDates.length;
    const daysSince = song.lastPerformedAt
      ? Math.max(0, Math.floor((to - new Date(song.lastPerformedAt).getTime()) / 86_400_000)) : null;
    const status: ReturnType<typeof getRotationTier> | 'stale' = song.performed === 0 ? 'unconfirmed' : filteredPerformed === 0 ? 'stale' : getRotationTier(filteredPerformed);
    return { ...song, filteredTimeline, filteredPerformed, filteredScheduled: filteredTimeline.length,
      filteredSkipped, performedDates, daysSince, status };
  });
}

/** Transitional parity guard. Returns trusted snapshot rows, never unverified links. */
export function verifySongUsagePage(data: unknown, expected: UsageTimelineItem[], offset: number, limit: number): {
  items: UsageTimelineItem[]; nextCursor: string | null;
} {
  if (!data || typeof data !== 'object') throw new Error('Invalid history');
  const page = data as { items?: unknown; nextCursor?: unknown };
  if (!Array.isArray(page.items) || !(page.nextCursor === null ||
    (typeof page.nextCursor === 'string' && page.nextCursor.length > 0 && page.nextCursor.length <= 256))) {
    throw new Error('Invalid history');
  }
  const items = page.items;
  const slice = expected.slice(offset, offset + limit);
  const fields: (keyof UsageTimelineItem)[] = ['eventSongId', 'eventId', 'eventTitle', 'eventKind', 'startsAt', 'status', 'eventPath'];
  if (slice.length !== items.length || slice.some((item, index) => fields.some(field => item[field] !== items[index]?.[field]))) {
    throw new Error('History changed');
  }
  if ((page.nextCursor !== null) !== (offset + slice.length < expected.length)) throw new Error('History boundary changed');
  return { items: slice, nextCursor: page.nextCursor };
}
