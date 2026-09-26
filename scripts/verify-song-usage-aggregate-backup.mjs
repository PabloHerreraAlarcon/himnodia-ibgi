import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { SONG_USAGE_AGGREGATE_CANDIDATE as query } from './song-usage-aggregate-candidate.mjs';

const db=new DatabaseSync(':memory:');
try {
  db.exec('PRAGMA foreign_keys=OFF');
  db.exec(readFileSync(new URL('../backups/audit-pre-remediation-20260908.sql', import.meta.url),'utf8'));
  db.exec('PRAGMA query_only=ON');
  const history=db.prepare("SELECT es.song_id AS songId,e.starts_at AS startsAt,e.kind,o.status FROM event_songs es JOIN ministry_events e ON e.id=es.event_id LEFT JOIN event_song_outcomes o ON o.event_song_id=es.id WHERE e.status='completed' AND e.kind!='rehearsal'").all();
  let comparisons=0;
  for(const from of [null,1757332800,1767225600,1772971200]) for(const kind of ['all','service','conference','special']) {
    const to=1788868800;
    const rows=db.prepare(query).all(from,to,kind);
    for(const row of rows) {
      const all=history.filter(item=>item.songId===row.songId);
      const window=all.filter(item=>(from===null||item.startsAt>=from)&&item.startsAt<=to&&(kind==='all'||item.kind===kind));
      const performed=all.filter(item=>item.status==='performed');
      const dates=window.filter(item=>item.status==='performed').map(item=>item.startsAt).sort((a,b)=>a-b);
      assert.equal(row.performed,performed.length);
      assert.equal(row.firstPerformedAt,performed.length?Math.min(...performed.map(item=>item.startsAt)):null);
      assert.equal(row.lastPerformedAt,performed.length?Math.max(...performed.map(item=>item.startsAt)):null);
      assert.equal(row.filteredScheduled,window.length);
      assert.equal(row.filteredPerformed,dates.length);
      assert.equal(row.filteredSkipped,window.filter(item=>item.status==='skipped').length);
      assert.equal(row.intervalCount,Math.max(0,dates.length-1));
      assert.equal(row.intervalSum,dates.slice(1).reduce((sum,date,index)=>sum+Math.round((date-dates[index])/86400),0));
      comparisons++;
    }
  }
  console.log(JSON.stringify({dataset:'audit-pre-remediation-20260908.sql',comparisons,equal:true,productionQueries:0}));
} finally { db.close(); }
