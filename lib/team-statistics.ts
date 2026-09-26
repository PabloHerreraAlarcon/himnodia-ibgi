export type TeamTotals = {userId:string;name:string;present:number;late:number;absent:number;excused:number};

// Aggregate the complete history in D1, returning one row per member rather
// than one row per attendance record. Pending records do not count.
export const TEAM_STATISTICS_SQL = `SELECT u.id AS userId,
  u.first_name || ' ' || u.last_name AS name,
  sum(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS present,
  sum(CASE WHEN a.status='late' THEN 1 ELSE 0 END) AS late,
  sum(CASE WHEN a.status='absent' THEN 1 ELSE 0 END) AS absent,
  sum(CASE WHEN a.status='excused' THEN 1 ELSE 0 END) AS excused
  FROM event_attendance a
  INNER JOIN ministry_events e ON e.id=a.event_id
  INNER JOIN users u ON u.id=a.user_id
  WHERE e.status='completed' AND e.kind!='rehearsal' AND a.status!='pending'
  GROUP BY u.id, u.first_name, u.last_name`;

export function teamMembersFromTotals(rows: TeamTotals[]) {
  return rows.map(member=>({
    ...member,
    rate:member.present+member.late+member.absent>0
      ? Math.round((member.present+member.late)/(member.present+member.late+member.absent)*100) : null,
  })).sort((a,b)=>a.name.localeCompare(b.name,'es',{sensitivity:'base'}));
}
