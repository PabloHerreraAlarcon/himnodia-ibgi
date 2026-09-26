import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { buildMinistryStatistics } from '../lib/ministry-statistics.ts';
import { TEAM_STATISTICS_SQL, teamMembersFromTotals } from '../lib/team-statistics.ts';

const db=new DatabaseSync(':memory:');
try {
  const path=process.argv[2];
  if(path) {
    db.exec('PRAGMA foreign_keys=OFF');
    db.exec(readFileSync(path,'utf8'));
    db.exec('PRAGMA foreign_keys=ON');
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  } else {
    db.exec(`CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,starts_at INTEGER,status TEXT,kind TEXT);
      CREATE TABLE users(id TEXT PRIMARY KEY,first_name TEXT,last_name TEXT);
      CREATE TABLE event_attendance(event_id INTEGER,user_id TEXT,status TEXT);`);
    for(let u=0;u<27;u++) db.prepare('INSERT INTO users VALUES(?,?,?)').run(String(u),'Integrante',String(u));
    for(let e=1;e<=120;e++) {
      db.prepare("INSERT INTO ministry_events VALUES(?,?,?,'completed','service')").run(e,'Culto',e*86400);
      for(let u=0;u<27;u++) db.prepare('INSERT INTO event_attendance VALUES(?,?,?)').run(e,String(u),['present','late','absent','excused','pending'][(e+u)%5]);
    }
  }
  db.exec('PRAGMA query_only=ON');
  const events=db.prepare("SELECT id,title,starts_at AS startsAt FROM ministry_events WHERE status='completed' AND kind!='rehearsal' ORDER BY starts_at DESC").all();
  const attendance=db.prepare(`SELECT a.event_id AS eventId,u.id AS userId,u.first_name AS firstName,u.last_name AS lastName,a.status
    FROM event_attendance a INNER JOIN users u ON a.user_id=u.id
    WHERE a.event_id IN (SELECT id FROM ministry_events WHERE status='completed' AND kind!='rehearsal')`).all();
  const totals=db.prepare(TEAM_STATISTICS_SQL).all();
  const before=buildMinistryStatistics(events.map(e=>({...e,startsAt:new Date(e.startsAt*1000)})),attendance.map(a=>({...a,name:a.firstName+' '+a.lastName})),[]).members;
  const after=teamMembersFromTotals(totals);
  // SQLite uses null-prototype rows; compare canonical serialized results.
  assert.equal(JSON.stringify(after),JSON.stringify(before));
  console.log(JSON.stringify({dataset:path?'local-backup':'synthetic-120-events-27-members',
    equalResults:true,events:events.length,attendance:attendance.length,
    returnedRowsBefore:events.length+attendance.length,returnedRowsAfter:totals.length,
    resultJsonBytesBefore:Buffer.byteLength(JSON.stringify(events))+Buffer.byteLength(JSON.stringify(attendance)),
    resultJsonBytesAfter:Buffer.byteLength(JSON.stringify(totals)),
    dataQueriesBefore:2,dataQueriesAfter:1,productionQueries:0}));
} finally { db.close(); }
