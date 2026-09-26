// Alias s is fixed by callers; no user input is interpolated. Editorial
// availability must not erase participation in completed activities.
export const SONG_USAGE_SCOPE_SQL = `(s.published=1 AND s.archived_at IS NULL AND s.deleted_at IS NULL)
 OR EXISTS (SELECT 1 FROM event_songs scope_es JOIN ministry_events scope_e ON scope_e.id=scope_es.event_id
 WHERE scope_es.song_id=s.id AND scope_e.status='completed' AND scope_e.kind!='rehearsal')`;

export const SONG_USAGE_CATALOG_SQL = `SELECT s.id AS songId,s.title,s.author,s.category,s.theme,
 CASE WHEN s.deleted_at IS NOT NULL THEN 'En papelera' WHEN s.archived_at IS NOT NULL THEN 'Archivada'
 WHEN s.published=0 THEN 'Borrador' ELSE 'Activa' END AS editorialState
 FROM songs s WHERE ${SONG_USAGE_SCOPE_SQL} ORDER BY s.title,s.id`;
