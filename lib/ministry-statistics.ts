import type { RepertoireEventKind } from './event-kinds.ts';
export type StatisticsEvent = { id: number; title: string; startsAt: Date };
export type StatisticsAttendance = { eventId: number; userId: string; name: string; status: 'pending' | 'present' | 'late' | 'absent' | 'excused' };
export type StatisticsSong = { eventId: number; songId: number; title: string; status: 'pending' | 'performed' | 'skipped' };

export type SongUsageCatalogSong = {
  songId: number;
  title: string;
  author: string;
  category: string;
  theme: string | null;
};

export type SongUsageEntry = {
  eventSongId: number;
  eventId: number;
  eventTitle: string;
  eventKind: RepertoireEventKind;
  eventStartsAt: Date;
  eventStatus: 'published' | 'completed';
  songId: number;
  outcome: 'pending' | 'performed' | 'skipped' | null;
};

export type SongUsageTimelineItem = {
  eventSongId: number;
  eventId: number;
  eventTitle: string;
  eventKind: RepertoireEventKind;
  startsAt: Date;
  status: 'performed' | 'skipped' | 'planned' | 'pending';
};

export type RotationTier = 'frequent' | 'regular' | 'low' | 'unconfirmed';

export function getRotationTier(performedCount: number): RotationTier {
  if (performedCount >= 6) return 'frequent';
  if (performedCount >= 2) return 'regular';
  if (performedCount === 1) return 'low';
  return 'unconfirmed';
}

export function rotationTierLabel(tier: RotationTier): string {
  switch (tier) {
    case 'frequent': return 'Frecuentes (≥ 6 veces)';
    case 'regular': return 'Uso regular (2–5 veces)';
    case 'low': return 'Uso bajo (1 vez)';
    case 'unconfirmed': return 'Sin uso (0 veces)';
  }
}

export function buildSongUsageCatalog(catalog: SongUsageCatalogSong[], entries: SongUsageEntry[]) {
  const usage = new Map(catalog.map(song => [song.songId, {
    ...song,
    scheduled: 0,
    performed: 0,
    skipped: 0,
    firstPerformedAt: null as Date | null,
    lastPerformedAt: null as Date | null,
    timeline: [] as SongUsageTimelineItem[],
  }]));

  for (const entry of entries) {
    const song = usage.get(entry.songId);
    if (!song) continue;
    song.scheduled += 1;
    const confirmed = entry.eventStatus === 'completed';
    const status = confirmed && entry.outcome === 'performed'
      ? 'performed'
      : confirmed && entry.outcome === 'skipped'
        ? 'skipped'
        : confirmed
          ? 'pending'
          : 'planned';
    if (status === 'performed') {
      song.performed += 1;
      if (!song.firstPerformedAt || entry.eventStartsAt < song.firstPerformedAt) song.firstPerformedAt = entry.eventStartsAt;
      if (!song.lastPerformedAt || entry.eventStartsAt > song.lastPerformedAt) song.lastPerformedAt = entry.eventStartsAt;
    }
    if (status === 'skipped') song.skipped += 1;
    song.timeline.push({
      eventSongId: entry.eventSongId,
      eventId: entry.eventId,
      eventTitle: entry.eventTitle,
      eventKind: entry.eventKind,
      startsAt: entry.eventStartsAt,
      status,
    });
  }

  return [...usage.values()].map(song => ({
    ...song,
    timeline: song.timeline.sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime()),
  })).sort((a, b) => b.performed - a.performed
    || (b.lastPerformedAt?.getTime() ?? 0) - (a.lastPerformedAt?.getTime() ?? 0)
    || a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }));
}

export function buildMinistryStatistics(events: StatisticsEvent[], attendance: StatisticsAttendance[], songs: StatisticsSong[]) {
  const eventById = new Map(events.map(event => [event.id, event]));
  const attended = attendance.filter(row => row.status === 'present' || row.status === 'late').length;
  const absent = attendance.filter(row => row.status === 'absent').length;
  const excused = attendance.filter(row => row.status === 'excused').length;
  const attendanceBase = attended + absent;
  const performedRows = songs.filter(row => row.status === 'performed');

  const members = new Map<string, { userId: string; name: string; present: number; late: number; absent: number; excused: number }>();
  for (const row of attendance) {
    if (row.status === 'pending') continue;
    const current = members.get(row.userId) ?? { userId: row.userId, name: row.name, present: 0, late: 0, absent: 0, excused: 0 };
    if (row.status === 'present') current.present += 1;
    if (row.status === 'late') current.late += 1;
    if (row.status === 'absent') current.absent += 1;
    if (row.status === 'excused') current.excused += 1;
    members.set(row.userId, current);
  }

  const songMap = new Map<number, { songId: number; title: string; times: number; lastAt: Date }>();
  for (const row of performedRows) {
    const event = eventById.get(row.eventId);
    if (!event) continue;
    const current = songMap.get(row.songId);
    if (!current) songMap.set(row.songId, { songId: row.songId, title: row.title, times: 1, lastAt: event.startsAt });
    else {
      current.times += 1;
      if (event.startsAt > current.lastAt) current.lastAt = event.startsAt;
    }
  }

  const recentEvents = [...events].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime()).slice(0, 6).map(event => {
    const eventAttendance = attendance.filter(row => row.eventId === event.id);
    return {
      ...event,
      present: eventAttendance.filter(row => row.status === 'present' || row.status === 'late').length,
      absent: eventAttendance.filter(row => row.status === 'absent').length,
      excused: eventAttendance.filter(row => row.status === 'excused').length,
      performed: performedRows.filter(row => row.eventId === event.id).length,
    };
  });

  return {
    totalEvents: events.length,
    attendanceRate: attendanceBase ? Math.round((attended / attendanceBase) * 100) : null,
    attended,
    absent,
    excused,
    uniqueSongs: songMap.size,
    totalPerformances: performedRows.length,
    members: [...members.values()].map(member => ({
      ...member,
      rate: member.present + member.late + member.absent > 0
        ? Math.round(((member.present + member.late) / (member.present + member.late + member.absent)) * 100)
        : null,
    })).sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })),
    songs: [...songMap.values()].sort((a, b) => b.times - a.times || b.lastAt.getTime() - a.lastAt.getTime() || a.title.localeCompare(b.title, 'es', { sensitivity: 'base' })),
    recentEvents,
  };
}

export type CoverageAndRotationSummary = {
  total_active: number;
  active_used: number;
  active_unused: number;
  frequent_count: number;
  regular_count: number;
  low_count: number;
  unused_count: number;
  unique_songs_performed: number;
};

export function computeCoverageAndRotation(
  activeSongIds: number[],
  performedSongCounts: { songId: number; times: number }[],
): CoverageAndRotationSummary {
  const total_active = activeSongIds.length;
  const unique_songs_performed = performedSongCounts.length;

  const countBySong = new Map<number, number>();
  for (const row of performedSongCounts) {
    countBySong.set(row.songId, Number(row.times));
  }

  let active_used = 0;
  let frequent_count = 0;
  let regular_count = 0;
  let low_count = 0;
  let unused_count = 0;

  for (const id of activeSongIds) {
    const times = countBySong.get(id) ?? 0;
    if (times >= 6) {
      frequent_count++;
      active_used++;
    } else if (times >= 2) {
      regular_count++;
      active_used++;
    } else if (times === 1) {
      low_count++;
      active_used++;
    } else {
      unused_count++;
    }
  }

  const active_unused = total_active - active_used;

  return {
    total_active,
    active_used,
    active_unused,
    frequent_count,
    regular_count,
    low_count,
    unused_count,
    unique_songs_performed,
  };
}
