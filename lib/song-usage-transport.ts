import type { RepertoireEventKind } from './event-kinds.ts';

export type UsageTimelineItem = {
  eventSongId: number;
  eventId: number;
  eventTitle: string;
  eventKind: RepertoireEventKind;
  startsAt: string;
  status: 'performed' | 'skipped' | 'planned' | 'pending';
  eventPath: string;
};

export type SongUsageItem = {
  songId: number;
  title: string;
  author: string;
  category: string;
  theme: string | null;
  scheduled: number;
  performed: number;
  skipped: number;
  firstPerformedAt: string | null;
  lastPerformedAt: string | null;
  timeline: UsageTimelineItem[];
};

type Event = Omit<UsageTimelineItem, 'eventSongId' | 'status'>;
// Internal server-to-client transport only; never persisted. Named tuple fields
// keep the positional contract explicit without repeating keys for every row.
type Entry = [eventSongId: number, eventId: number, status: UsageTimelineItem['status']];
export type SongUsageTransport = {
  songs: (Omit<SongUsageItem, 'timeline'> & { timeline: Entry[] })[];
  events: Event[];
};

// Event metadata is identical across songs from the same service. Send it once
// while preserving every occurrence, outcome and the original ordering.
export function packSongUsage(songs: SongUsageItem[]): SongUsageTransport {
  const events = new Map<number, Event>();
  return {
    songs: songs.map(song => ({
      ...song,
      timeline: song.timeline.map(({ eventSongId, status, ...event }) => {
        const existing = events.get(event.eventId);
        if (existing && (existing.eventTitle !== event.eventTitle || existing.eventKind !== event.eventKind
          || existing.startsAt !== event.startsAt || existing.eventPath !== event.eventPath)) {
          throw new Error('Inconsistent song usage event');
        }
        events.set(event.eventId, event);
        return [eventSongId, event.eventId, status] satisfies Entry;
      }),
    })),
    events: [...events.values()],
  };
}

export function unpackSongUsage(payload: SongUsageTransport): SongUsageItem[] {
  const events = new Map(payload.events.map(event => [event.eventId, event]));
  return payload.songs.map(song => ({
    ...song,
    timeline: song.timeline.map(([eventSongId, eventId, status]) => {
      const event = events.get(eventId);
      if (!event) throw new Error('Missing song usage event');
      return { ...event, eventSongId, eventId, status };
    }),
  }));
}
