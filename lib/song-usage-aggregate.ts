export type SongUsageAggregate = { songId: number; performed: number; firstPerformedAt: number | null; lastPerformedAt: number | null; filteredScheduled: number; filteredPerformed: number; filteredSkipped: number; intervalCount: number; intervalSum: number };
import { SONG_USAGE_SCOPE_SQL } from './song-usage-scope.ts';
// Bound parameters: inclusive from (null = all), inclusive to, activity kind.
// Every completed non-rehearsal occurrence already satisfies the historical
// eligibility rule. Apply catalog eligibility once, at the final song join.
export const SONG_USAGE_AGGREGATE_SQL = `
WITH eligible AS (
 SELECT s.id FROM songs s WHERE ${SONG_USAGE_SCOPE_SQL}
), history AS (
 SELECT es.song_id,es.id,e.starts_at,e.kind,coalesce(o.status,'pending') AS outcome
 FROM event_songs es
 JOIN ministry_events e ON e.id=es.event_id
 LEFT JOIN event_song_outcomes o ON o.event_song_id=es.id
 WHERE e.status='completed' AND e.kind!='rehearsal'
), lifetime AS (
 SELECT song_id,sum(outcome='performed') AS performed,
 min(CASE WHEN outcome='performed' THEN starts_at END) AS firstPerformedAt,
 max(CASE WHEN outcome='performed' THEN starts_at END) AS lastPerformedAt
 FROM history GROUP BY song_id
), windowed AS (
 SELECT * FROM history WHERE (?1 IS NULL OR starts_at>=?1) AND starts_at<=?2
 AND (?3='all' OR kind=?3)
), totals AS (
 SELECT song_id,count(*) AS filteredScheduled,sum(outcome='performed') AS filteredPerformed,
 sum(outcome='skipped') AS filteredSkipped FROM windowed GROUP BY song_id
), consecutive AS (
 SELECT song_id,starts_at,
 lag(starts_at) OVER (PARTITION BY song_id ORDER BY starts_at,id) AS previous
 FROM windowed WHERE outcome='performed'
), intervals AS (
 SELECT song_id,count(previous) AS intervalCount,
 coalesce(sum(CASE WHEN previous IS NOT NULL THEN cast((starts_at-previous)/86400.0+0.5 AS INTEGER) END),0) AS intervalSum
 FROM consecutive GROUP BY song_id
)
SELECT a.id AS songId,coalesce(l.performed,0) AS performed,l.firstPerformedAt,l.lastPerformedAt,
 coalesce(t.filteredScheduled,0) AS filteredScheduled,coalesce(t.filteredPerformed,0) AS filteredPerformed,
 coalesce(t.filteredSkipped,0) AS filteredSkipped,coalesce(i.intervalCount,0) AS intervalCount,
 coalesce(i.intervalSum,0) AS intervalSum
FROM eligible a LEFT JOIN lifetime l ON l.song_id=a.id LEFT JOIN totals t ON t.song_id=a.id
LEFT JOIN intervals i ON i.song_id=a.id ORDER BY a.id`;
