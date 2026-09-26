import type { AttendanceInput } from './attendance';

type Input = {
  eventId: number; expectedToken: string; token: string; actor: string;
  now: number; records: AttendanceInput[]; auditDetails: string;
};

// The caller validates membership and roles. The batch protects the revision
// through commit, independently of program/designation changes.
export async function saveAttendance(db: Pick<D1Database, 'prepare' | 'batch'>, input: Input) {
  const { eventId, expectedToken, token, actor, now } = input;
  if (!token || token === expectedToken) throw new Error('A fresh attendance token is required');
  const gate = 'EXISTS (SELECT 1 FROM ministry_events WHERE id=? AND attendance_write_token=?)';
  const results = await db.batch([
    db.prepare("UPDATE ministry_events SET attendance_write_token=? WHERE id=? AND attendance_write_token=? AND status!='cancelled'")
      .bind(token, eventId, expectedToken),
    db.prepare(`DELETE FROM event_attendance WHERE event_id=? AND ${gate}`).bind(eventId, eventId, token),
    db.prepare(`INSERT INTO event_attendance(event_id,user_id,status,recorded_by,updated_at)
      SELECT ?,json_extract(value,'$.userId'),json_extract(value,'$.status'),?,?
      FROM json_each(?) WHERE ${gate}`).bind(eventId, actor, now, JSON.stringify(input.records), eventId, token),
    db.prepare(`INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details,created_at)
      SELECT ?,'ministry_event.attendance_updated','ministry_event',?,?,? WHERE ${gate}`)
      .bind(actor, String(eventId), input.auditDetails, now, eventId, token),
  ]);
  return results[0].meta.changes === 1;
}
