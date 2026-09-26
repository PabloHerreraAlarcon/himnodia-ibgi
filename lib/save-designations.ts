type Assignment = { userId: string; role: string; position: number };
type SongAssignment = Assignment & { eventSongId: number };
type SongSettings = { eventSongId: number; voiceCount: number; overrideInstruments: boolean };
type Input = {
  eventId: number; expectedToken: string; token: string; actor: string; now: number;
  assignmentMode: string; base: Assignment[]; seating: Assignment[] | null;
  settings: SongSettings[]; assignments: SongAssignment[];
  expectedSongIds: number[];
  auditDetails: string;
};

export async function saveDesignations(db: Pick<D1Database, 'prepare' | 'batch'>, input: Input) {
  const { eventId, expectedToken, token, actor, now } = input;
  if (!token || token === expectedToken) throw new Error('A fresh designation token is required');
  const expectedIds = new Set(input.expectedSongIds);
  if (expectedIds.size !== input.expectedSongIds.length
      || input.expectedSongIds.some(id => !Number.isSafeInteger(id) || id < 1)
      || input.settings.length !== expectedIds.size
      || new Set(input.settings.map(row => row.eventSongId)).size !== expectedIds.size
      || input.settings.some(row => !expectedIds.has(row.eventSongId))
      || input.assignments.some(row => !expectedIds.has(row.eventSongId))) {
    throw new Error('Designations must match the expected program');
  }
  const gate = 'EXISTS (SELECT 1 FROM ministry_events WHERE id=? AND designation_write_token=?)';
  const statements = [
    db.prepare(`UPDATE ministry_events SET designation_write_token=?, assignment_mode=?, updated_at=?, updated_by=?
      WHERE id=? AND designation_write_token=?
        AND (SELECT count(*) FROM event_songs WHERE event_id=?)=?
        AND NOT EXISTS (SELECT 1 FROM event_songs WHERE event_id=? AND id NOT IN (SELECT value FROM json_each(?)))`)
      .bind(token,input.assignmentMode,now,actor,eventId,expectedToken,eventId,expectedIds.size,eventId,JSON.stringify(input.expectedSongIds)),
    db.prepare(`DELETE FROM event_assignments WHERE event_id=? AND role IN ('piano','drums','bass','electric_guitar','acoustic_guitar') AND ${gate}`).bind(eventId,eventId,token),
  ];
  if (input.seating !== null) {
    statements.push(db.prepare(`DELETE FROM event_assignments WHERE event_id=? AND role IN ('brass','mandolin','other') AND ${gate}`).bind(eventId,eventId,token));
  }
  statements.push(db.prepare(`INSERT INTO event_assignments (event_id,user_id,role,position)
    SELECT ?,json_extract(value,'$.userId'),json_extract(value,'$.role'),json_extract(value,'$.position')
    FROM json_each(?) WHERE ${gate}`).bind(eventId,JSON.stringify([...input.base,...(input.seating ?? [])]),eventId,token));
  for (const table of ['event_song_assignments','event_song_settings']) {
    statements.push(db.prepare(`DELETE FROM ${table} WHERE event_song_id IN (SELECT id FROM event_songs WHERE event_id=?) AND ${gate}`).bind(eventId,eventId,token));
  }
  statements.push(db.prepare(`INSERT INTO event_song_settings (event_song_id,voice_count,override_instruments)
    SELECT json_extract(value,'$.eventSongId'),json_extract(value,'$.voiceCount'),json_extract(value,'$.overrideInstruments')
    FROM json_each(?) WHERE ${gate}`).bind(JSON.stringify(input.settings),eventId,token));
  statements.push(db.prepare(`INSERT INTO event_song_assignments (event_song_id,user_id,role,position)
    SELECT json_extract(value,'$.eventSongId'),json_extract(value,'$.userId'),json_extract(value,'$.role'),json_extract(value,'$.position')
    FROM json_each(?) WHERE ${gate}`).bind(JSON.stringify(input.assignments),eventId,token));
  statements.push(db.prepare(`INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at)
    SELECT ?,'ministry_event.designations_updated','ministry_event',?,?,? WHERE ${gate}`)
    .bind(actor,String(eventId),input.auditDetails,now,eventId,token));
  const results = await db.batch(statements);
  return results[0].meta.changes === 1;
}
