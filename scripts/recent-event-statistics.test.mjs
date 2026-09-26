import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { RECENT_EVENT_STATISTICS_SQL } from '../lib/recent-event-statistics.ts';

const oldSql=`SELECT e.id,e.title,e.starts_at*1000 AS startsAt,
 count(DISTINCT CASE WHEN o.status='performed' THEN s.id END) AS performedSongsCount,
 count(DISTINCT CASE WHEN a.status IN ('present','late') THEN a.user_id END) AS presentCount,
 count(DISTINCT a.user_id) AS attendanceRecordsCount
 FROM ministry_events e LEFT JOIN event_songs s ON e.id=s.event_id
 LEFT JOIN event_song_outcomes o ON o.event_song_id=s.id
 LEFT JOIN event_attendance a ON a.event_id=e.id AND a.status!='pending'
 WHERE e.status='completed' AND e.kind!='rehearsal'
 GROUP BY e.id,e.title,e.starts_at ORDER BY e.starts_at DESC LIMIT 5`;

test('resumen reciente conserva conteos sin multiplicar canciones por asistentes',()=>{
 const db=new DatabaseSync(':memory:');
 try {
  db.exec(`CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,starts_at INTEGER,status TEXT,kind TEXT);
   CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER);
   CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT);
   CREATE TABLE event_attendance(event_id INTEGER,user_id TEXT,status TEXT,PRIMARY KEY(event_id,user_id));
   CREATE INDEX event_songs_event ON event_songs(event_id);`);
  assert.deepEqual(db.prepare(RECENT_EVENT_STATISTICS_SQL).all(),[]);
  for(let e=1;e<=120;e++) {
   db.prepare('INSERT INTO ministry_events VALUES(?,?,?,?,?)').run(e,'Culto',e*86400,e===119?'draft':'completed',e===120?'rehearsal':'service');
   for(let i=0;i<10;i++) {
    const id=e*10+i;
    db.prepare('INSERT INTO event_songs VALUES(?,?)').run(id,e);
    db.prepare('INSERT INTO event_song_outcomes VALUES(?,?)').run(id,['performed','skipped','pending'][i%3]);
   }
   for(let u=0;u<27;u++) db.prepare('INSERT INTO event_attendance VALUES(?,?,?)').run(e,String(u),['present','late','absent','excused','pending'][u%5]);
  }
  assert.deepEqual(db.prepare(RECENT_EVENT_STATISTICS_SQL).all(),db.prepare(oldSql).all());
  db.exec('DELETE FROM event_songs WHERE event_id=118; DELETE FROM event_attendance WHERE event_id=117');
  assert.deepEqual(db.prepare(RECENT_EVENT_STATISTICS_SQL).all(),db.prepare(oldSql).all());
 } finally {db.close();}
});

// Explicit opt-in to a local backup; never connects to production.
if(process.env.RECENT_STATS_BACKUP) test('paridad sobre respaldo local, solo lectura',()=>{
 const db=new DatabaseSync(':memory:');
 try {
  db.exec('PRAGMA foreign_keys=OFF');db.exec(readFileSync(process.env.RECENT_STATS_BACKUP,'utf8'));
  db.exec('PRAGMA foreign_keys=ON');assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  db.exec('PRAGMA query_only=ON');
  const before=db.prepare(oldSql).all(),after=db.prepare(RECENT_EVENT_STATISTICS_SQL).all();
  assert.deepEqual(after,before);
  console.log(JSON.stringify({dataset:'local-backup',equalResults:true,returnedEvents:after.length,productionQueries:0}));
 } finally {db.close();}
});
