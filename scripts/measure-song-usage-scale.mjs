import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';
import { SONG_USAGE_AGGREGATE_SQL } from '../lib/song-usage-aggregate.ts';

// Synthetic, memory-only benchmark. Timings are NOT Cloudflare CPU or billed rows.
for (const scenario of ['active', 'mixed-history']) for (const size of [1000, 10000, 100000]) {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER);
      CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,starts_at INTEGER,kind TEXT,status TEXT);
      CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER);
      CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT);`);
    const song = db.prepare('INSERT INTO songs VALUES(?,1,NULL,NULL)');
    const event = db.prepare("INSERT INTO ministry_events VALUES(?,?,'service','completed')");
    const appearance = db.prepare('INSERT INTO event_songs VALUES(?,?,?)');
    const outcome = db.prepare("INSERT INTO event_song_outcomes VALUES(?,'performed')");
    db.exec('BEGIN');
    for (let id = 1; id <= 200; id++) song.run(id);
    for (let id = 1; id <= size; id++) {
      event.run(id, 1700000000 + id * 60);
      appearance.run(id, id, ((id - 1) % 200) + 1);
      outcome.run(id);
    }
    db.exec('COMMIT');
    db.exec('CREATE INDEX idx_event_songs_song_id ON event_songs(song_id)');
    const baseline=db.prepare(SONG_USAGE_AGGREGATE_SQL).all(null,1800000000,'all');
    if(scenario==='mixed-history') {
      db.exec('UPDATE songs SET archived_at=1 WHERE id%3=0; UPDATE songs SET deleted_at=1 WHERE id%3=1; UPDATE songs SET published=0 WHERE id%3=2;');
      const unused=db.prepare('INSERT INTO songs VALUES(?,0,NULL,NULL)');
      for(let id=201;id<=1000;id++) unused.run(id);
    }
    db.exec('PRAGMA query_only=ON');
    // Reconstruct only the removed join for the before/after comparison.
    const statement = db.prepare(SONG_USAGE_AGGREGATE_SQL.replace('FROM event_songs es\n','FROM event_songs es JOIN eligible a ON a.id=es.song_id\n'));
    const candidate=db.prepare(SONG_USAGE_AGGREGATE_SQL);
    const candidateDurations=[];
    const durations = [];
    let rows;
    for (let run = 0; run < 4; run++) {
      const start = performance.now();
      rows = statement.all(null, 1800000000, 'all');
      if (run > 0) durations.push(performance.now() - start);
      const candidateStart=performance.now();
      const candidateRows=candidate.all(null,1800000000,'all');
      if(run>0)candidateDurations.push(performance.now()-candidateStart);
      assert.deepEqual(candidateRows,rows);
    }
    assert.equal(rows.length, 200);
    assert.deepEqual(rows,baseline,'Editorial state changed historical aggregates');
    assert.equal(rows.reduce((sum, row) => sum + row.filteredPerformed, 0), size);
    assert.equal(rows.reduce((sum, row) => sum + row.intervalCount, 0), size - 200);
    assert.equal(db.prepare('SELECT count(*) n FROM event_songs').get().n, size);
    const body = JSON.stringify({items: rows});
    console.log(JSON.stringify({scope:'synthetic-SQLite-memory',scenario,songRows:scenario==='active'?200:1000, appearances:size, returnedRows:rows.length,
      medianMs:Number(durations.sort((a,b)=>a-b)[1].toFixed(2)),candidateMedianMs:Number(candidateDurations.sort((a,b)=>a-b)[1].toFixed(2)), jsonBytes:Buffer.byteLength(body),
      gzipBytes:gzipSync(body).length, productionQueries:0}));
  } finally { db.close(); }
}
