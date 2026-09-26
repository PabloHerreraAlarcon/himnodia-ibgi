import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { SONG_USAGE_CATALOG_SQL } from '../lib/song-usage-scope.ts';
import { SONG_USAGE_AGGREGATE_SQL } from '../lib/song-usage-aggregate.ts';
import { buildSongUsagePageQuery } from '../lib/song-usage-page-query.ts';

test('historial conserva archivo, papelera y restauración sin incluir borradores sin historia', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE songs(id INTEGER PRIMARY KEY,title TEXT,author TEXT,category TEXT,theme TEXT,published INTEGER,archived_at INTEGER,deleted_at INTEGER);
      INSERT INTO songs VALUES(1,'Histórica','Autor','Himno',NULL,1,NULL,NULL),(2,'Sin uso','Autor','Himno',NULL,1,NULL,NULL),(3,'Solo ensayo','Autor','Himno',NULL,0,NULL,NULL),(4,'Solo plan','Autor','Himno',NULL,0,NULL,NULL);
      CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,starts_at INTEGER,kind TEXT,status TEXT);
      INSERT INTO ministry_events VALUES(1,'Culto',100000,'service','completed'),(2,'Ensayo',200000,'rehearsal','completed'),(3,'Futuro',300000,'service','published');
      CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER);
      INSERT INTO event_songs VALUES(1,1,1),(2,2,3),(3,3,4);
      CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT);
      INSERT INTO event_song_outcomes VALUES(1,'performed');`);
    const aggregate=()=>db.prepare(SONG_USAGE_AGGREGATE_SQL).all(null,400000,'all');
    const query=buildSongUsagePageQuery(1,null);
    const detail=()=>db.prepare(query.sql).all(...query.params);
    const before=aggregate(), history=detail();
    for (const [published,archived,deleted,label] of [[0,null,null,'Borrador'],[1,1,null,'Archivada'],[1,1,2,'En papelera'],[1,null,null,'Activa']]) {
      db.prepare('UPDATE songs SET published=?,archived_at=?,deleted_at=? WHERE id=1').run(published,archived,deleted);
      assert.deepEqual(aggregate(),before);
      assert.deepEqual(detail(),history);
      const catalog=db.prepare(SONG_USAGE_CATALOG_SQL).all();
      assert.deepEqual(catalog.map(row=>row.songId),[1,2]);
      assert.equal(catalog[0].editorialState,label);
    }
    assert.equal(db.prepare('SELECT count(*) AS n FROM event_song_outcomes').get().n,1);
  } finally { db.close(); }
});
