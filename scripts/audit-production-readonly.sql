-- Run only against the confirmed database. No DDL, DML or personal data output.
PRAGMA quick_check;
PRAGMA foreign_key_check;
SELECT name FROM d1_migrations ORDER BY id;
SELECT type,name,tbl_name,sql FROM sqlite_master
WHERE type IN ('table','index','trigger') AND name NOT LIKE 'sqlite_%'
ORDER BY type,name;
SELECT 'songs' AS entity,count(*) AS total FROM songs
UNION ALL SELECT 'events',count(*) FROM ministry_events
UNION ALL SELECT 'resources',count(*) FROM resources
UNION ALL SELECT 'event_songs',count(*) FROM event_songs
UNION ALL SELECT 'attendance',count(*) FROM event_attendance;
SELECT 'cross_event_section' AS check_name,count(*) AS anomalies
FROM event_songs es JOIN event_sections s ON s.id=es.section_id WHERE s.event_id<>es.event_id
UNION ALL
SELECT 'invalid_event_range',count(*) FROM ministry_events WHERE ends_at IS NOT NULL AND ends_at<starts_at
UNION ALL
SELECT 'invalid_assignment_mode',count(*) FROM ministry_events WHERE assignment_mode NOT IN ('fixed','song')
UNION ALL
SELECT 'invalid_voice_count',count(*) FROM event_song_settings WHERE voice_count NOT BETWEEN 1 AND 4
UNION ALL
SELECT 'invalid_override',count(*) FROM event_song_settings WHERE override_instruments NOT IN (0,1)
UNION ALL
SELECT 'resource_without_location',count(*) FROM resources WHERE coalesce(object_key,'')='' AND coalesce(external_url,'')=''
UNION ALL
SELECT 'resource_with_two_locations',count(*) FROM resources WHERE coalesce(object_key,'')<>'' AND coalesce(external_url,'')<>'';
-- Duplicate locations are candidates for review, not authorization to remove.
SELECT 'duplicate_resource_location_groups' AS check_name,count(*) AS candidates FROM (
  SELECT song_id,kind,object_key,external_url FROM resources
  GROUP BY song_id,kind,object_key,external_url HAVING count(*)>1
);
SELECT assignment_mode,count(*) AS events FROM ministry_events GROUP BY assignment_mode;
SELECT 'pending_file_cleanup' AS check_name,count(*) AS total FROM app_meta
WHERE key LIKE 'song_file_cleanup_v1:%' OR key LIKE 'resource_cleanup_v1:%';
