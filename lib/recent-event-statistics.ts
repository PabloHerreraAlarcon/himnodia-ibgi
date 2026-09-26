export type RecentEventStatistics = {
  id: number; title: string; startsAt: number;
  performedSongsCount: number; presentCount: number; attendanceRecordsCount: number;
};

// Select the five displayed events before counting independent one-to-many
// relations. Joining songs to attendance multiplies intermediate rows.
export const RECENT_EVENT_STATISTICS_SQL = `
  WITH recent AS (
    SELECT id,title,starts_at FROM ministry_events
    WHERE status='completed' AND kind!='rehearsal'
    ORDER BY starts_at DESC LIMIT 5
  )
  SELECT e.id,e.title,e.starts_at * 1000 AS startsAt,
    (SELECT count(DISTINCT es.id) FROM event_songs es
      JOIN event_song_outcomes o ON o.event_song_id=es.id
      WHERE es.event_id=e.id AND o.status='performed') AS performedSongsCount,
    (SELECT count(DISTINCT a.user_id) FROM event_attendance a
      WHERE a.event_id=e.id AND a.status IN ('present','late')) AS presentCount,
    (SELECT count(DISTINCT a.user_id) FROM event_attendance a
      WHERE a.event_id=e.id AND a.status!='pending') AS attendanceRecordsCount
  FROM recent e ORDER BY e.starts_at DESC`;
