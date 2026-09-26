import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import { SONG_USAGE_AGGREGATE_SQL } from '../lib/song-usage-aggregate.ts';

// Local D1 emulation only: no credentials, remote calls or persistent database.
const require = createRequire(import.meta.url);
const { Miniflare, convertV4MiniflareOptions } = require(require.resolve('miniflare', {paths:[require.resolve('wrangler/package.json')]}));
const mf = new Miniflare(convertV4MiniflareOptions({workers:[{name:'usage-scale',modules:true,
  script:'export default {fetch(){return new Response("isolated")}}',compatibilityDate:'2026-08-20',d1Databases:['DB']}],d1Persist:false}));
try {
  const db = await mf.getD1Database('DB');
  const schema = [
    'CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER)',
    'CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,starts_at INTEGER,kind TEXT,status TEXT)',
    'CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER,section_id INTEGER,position INTEGER)',
    'CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT)',
    'CREATE INDEX idx_ministry_events_starts_at ON ministry_events(starts_at)',
    'CREATE INDEX idx_ministry_events_status_starts_at ON ministry_events(status,starts_at)',
    'CREATE INDEX idx_event_songs_event_position ON event_songs(event_id,position)',
    'CREATE INDEX idx_event_songs_section_position ON event_songs(section_id,position)',
    'CREATE INDEX idx_event_songs_song_id ON event_songs(song_id)',
    'CREATE INDEX idx_event_song_outcomes_status ON event_song_outcomes(status)',
    'WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<200) INSERT INTO songs SELECT i,1,NULL,NULL FROM n',
  ];
  await db.batch(schema.map(sql=>db.prepare(sql)));
  for (const size of [1000,10000,100000]) {
    await db.batch([
      'DELETE FROM event_song_outcomes','DELETE FROM event_songs','DELETE FROM ministry_events',
      `WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<${size/10}) INSERT INTO ministry_events SELECT i,1700000000+i*86400,CASE WHEN i%5=0 THEN 'conference' ELSE 'service' END,'completed' FROM n`,
      `WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<${size}) INSERT INTO event_songs SELECT i,cast((i-1)/10 AS INTEGER)+1,(i-1)%200+1,NULL,(i-1)%10 FROM n`,
      "INSERT INTO event_song_outcomes SELECT id,CASE WHEN id%7=0 THEN 'skipped' ELSE 'performed' END FROM event_songs",
    ].map(sql=>db.prepare(sql)));
    for (const kind of ['all','conference']) {
      let reference;
      for (const [name,sql] of [['current',SONG_USAGE_AGGREGATE_SQL],['materialized-history',SONG_USAGE_AGGREGATE_SQL.replace('history AS (','history AS MATERIALIZED (')]]) {
        const times=[];
        let result;
        for(let run=0;run<4;run++) {
          const start=performance.now();
          result=await db.prepare(sql).bind(null,3000000000,kind).all();
          if(run) times.push(performance.now()-start);
        }
        if(name==='current') reference=result.results;
        else assert.deepEqual(result.results,reference);
        assert.equal(result.results.length,200);
        if(kind==='all') assert.equal(result.results.reduce((n,r)=>n+r.filteredScheduled,0),size);
        const plan=await db.prepare('EXPLAIN QUERY PLAN '+sql).bind(null,3000000000,kind).all();
        console.log(JSON.stringify({scope:'local-D1-emulation',size,kind,variant:name,medianRoundTripMs:+times.sort((a,b)=>a-b)[1].toFixed(2),rows:result.results.length,temporarySorts:plan.results.filter(r=>r.detail.includes('TEMP B-TREE')).length,productionQueries:0}));
      }
    }
    assert.equal(await db.prepare('SELECT count(*) n FROM event_songs').first('n'),size);
  }
} finally { await mf.dispose(); }
