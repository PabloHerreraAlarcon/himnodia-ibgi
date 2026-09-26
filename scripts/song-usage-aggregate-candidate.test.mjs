import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { SONG_USAGE_AGGREGATE_CANDIDATE } from './song-usage-aggregate-candidate.mjs';
import { summarizeSongUsage } from '../lib/song-usage-summary.ts';

test('agregados candidatos: binding D1 aislado conserva intervalos y catálogo sin uso',async()=>{
 const require=createRequire(import.meta.url);
 const {Miniflare,convertV4MiniflareOptions}=require(require.resolve('miniflare',{paths:[require.resolve('wrangler/package.json')]}));
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'usage-aggregate-test',modules:true,
 script:'export default {fetch(){return new Response("test")}}',compatibilityDate:'2026-08-20',d1Databases:['DB']}],d1Persist:false}));
 try {
  const db=await mf.getD1Database('DB');
  await db.batch([
   'CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER)',
   'INSERT INTO songs VALUES(1,1,NULL,NULL),(2,1,NULL,NULL),(3,0,NULL,NULL)',
   'CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,starts_at INTEGER,kind TEXT,status TEXT)',
   "INSERT INTO ministry_events VALUES(1,100000,'service','completed'),(2,143200,'service','completed'),(3,229600,'special','completed')",
   'CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER)',
   'INSERT INTO event_songs VALUES(1,1,1),(2,2,1),(3,3,1),(4,1,3)',
   'CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT)',
   "INSERT INTO event_song_outcomes VALUES(1,'performed'),(2,'performed'),(3,'performed'),(4,'performed')",
  ].map(sql=>db.prepare(sql)));
  const result=await db.prepare(SONG_USAGE_AGGREGATE_CANDIDATE).bind(null,300000,'all').all();
  assert.deepEqual(result.results,[
   {songId:1,performed:3,firstPerformedAt:100000,lastPerformedAt:229600,filteredScheduled:3,filteredPerformed:3,filteredSkipped:0,intervalCount:2,intervalSum:2},
   {songId:2,performed:0,firstPerformedAt:null,lastPerformedAt:null,filteredScheduled:0,filteredPerformed:0,filteredSkipped:0,intervalCount:0,intervalSum:0},
   {songId:3,performed:1,firstPerformedAt:100000,lastPerformedAt:100000,filteredScheduled:1,filteredPerformed:1,filteredSkipped:0,intervalCount:0,intervalSum:0},
  ]);
  const filtered=await db.prepare(SONG_USAGE_AGGREGATE_CANDIDATE).bind(143200,300000,'service').all();
  assert.equal(filtered.results[0].filteredPerformed,1);
  assert.equal(filtered.results[0].intervalCount,0);
  assert.equal(filtered.results[0].performed,3);
  const plan=await db.prepare('EXPLAIN QUERY PLAN '+SONG_USAGE_AGGREGATE_CANDIDATE).bind(null,300000,'all').all();
  assert.ok(plan.results.length>0);
  console.log(JSON.stringify({scope:'isolated-D1',returnedRows:result.results.length,planSteps:plan.results.length,temporarySorts:plan.results.filter(row=>row.detail.includes('TEMP B-TREE')).length,productionQueries:0}));
  assert.equal(await db.prepare('SELECT count(*) FROM event_songs').first('count(*)'),4);
 }finally{await mf.dispose();}
});

test('agregados candidatos: paridad por canción e intervalos con límites, empates y estados',()=>{
 const db=new DatabaseSync(':memory:');
 try {
  db.exec(`CREATE TABLE songs(id INTEGER,published INTEGER,archived_at INTEGER,deleted_at INTEGER);
  CREATE TABLE ministry_events(id INTEGER,starts_at INTEGER,kind TEXT,status TEXT);
  CREATE TABLE event_songs(id INTEGER,event_id INTEGER,song_id INTEGER);
  CREATE TABLE event_song_outcomes(event_song_id INTEGER,status TEXT);`);
  const history=[];
  for(let s=1;s<=8;s++)db.prepare('INSERT INTO songs VALUES(?,?,?,?)').run(s,s===6?0:1,s===7?1:null,s===8?1:null);
  for(let i=0;i<240;i++){
   const startsAt=1700000000+Math.floor(i/2)*43200;
   const kind=['service','conference','special','rehearsal'][i%4];
   const status=i%11===0?'published':'completed';
   const outcome=['performed','performed','skipped','pending',null][i%5];
   const songId=i%4+1;
   db.prepare('INSERT INTO ministry_events VALUES(?,?,?,?)').run(i,startsAt,kind,status);
   db.prepare('INSERT INTO event_songs VALUES(?,?,?)').run(i,i,songId);
   if(outcome)db.prepare('INSERT INTO event_song_outcomes VALUES(?,?)').run(i,outcome);
   history.push({songId,startsAt,kind,status,outcome});
  }
  db.exec('PRAGMA query_only=ON');
  for(const from of [null,1700000000,1701000000,1800000000])for(const kind of ['all','service','conference','special']){
   const to=1704000000;
   const rows=db.prepare(SONG_USAGE_AGGREGATE_CANDIDATE).all(from,to,kind);
   assert.equal(rows.length,5);
   const reference=[];
   for(const row of rows){
    const all=history.filter(h=>h.songId===row.songId&&h.status==='completed'&&h.kind!=='rehearsal');
    const performed=all.filter(h=>h.outcome==='performed');
    const window=all.filter(h=>(from===null||h.startsAt>=from)&&h.startsAt<=to&&(kind==='all'||h.kind===kind));
    const dates=window.filter(h=>h.outcome==='performed').map(h=>h.startsAt).sort((a,b)=>a-b);
    assert.equal(row.performed,performed.length);
    assert.equal(row.firstPerformedAt,performed.length?Math.min(...performed.map(h=>h.startsAt)):null);
    assert.equal(row.lastPerformedAt,performed.length?Math.max(...performed.map(h=>h.startsAt)):null);
    assert.equal(row.filteredScheduled,window.length);
    assert.equal(row.filteredPerformed,dates.length);
    assert.equal(row.filteredSkipped,window.filter(h=>h.outcome==='skipped').length);
    assert.equal(row.intervalCount,Math.max(0,dates.length-1));
    assert.equal(row.intervalSum,dates.slice(1).reduce((sum,date,i)=>sum+Math.round((date-dates[i])/86400),0));
    reference.push({performed:performed.length,filteredPerformed:dates.length,performedDates:dates.map(d=>new Date(d*1000))});
   }
   const count=rows.reduce((n,r)=>n+r.intervalCount,0),sum=rows.reduce((n,r)=>n+r.intervalSum,0);
   assert.equal(count?Math.round(sum/count):null,summarizeSongUsage(reference).averageInterval);
  }
 }finally{db.close();}
});
