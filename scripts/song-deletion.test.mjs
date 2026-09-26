import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { deleteSongRecoverably } from '../lib/song-deletion.ts';
import './cleanup-retention.test.mjs';
import './file-retention-budget.test.mjs';

function fixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE songs(id INTEGER PRIMARY KEY,title TEXT,deleted_at INTEGER);
    CREATE TABLE resources(song_id INTEGER REFERENCES songs(id) ON DELETE CASCADE,object_key TEXT);
    CREATE TABLE study_materials(object_key TEXT);
    CREATE TABLE event_songs(song_id INTEGER REFERENCES songs(id) ON DELETE RESTRICT);
    CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT);
    CREATE TABLE audit_log(actor_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,details TEXT,created_at INTEGER);
    INSERT INTO songs VALUES(1,'Prueba',123);
    INSERT INTO resources VALUES(1,'a'),(1,'b');`);
  const db = {
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        first() { return sqlite.prepare(sql).get(...params) ?? null; },
        run() { return sqlite.prepare(sql).run(...params); },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try { const results = statements.map(s => s.run()); sqlite.exec('COMMIT'); return results; }
      catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
  return { sqlite, db };
}

test('el commit elimina la ficha y conserva el manifiesto de retención', async t => {
  const f = fixture(t);
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM app_meta').get().n,1);
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM audit_log').get().n,1);
});

test('una ficha sin archivos completa la eliminación sin dejar pendiente vacío',async t=>{
 const f=fixture(t);
 f.sqlite.exec('DELETE FROM resources');
 assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'deleted');
 assert.equal(f.sqlite.prepare('SELECT count(*) n FROM app_meta').get().n,0);
 assert.equal(f.sqlite.prepare('SELECT count(*) n FROM songs').get().n,0);
});

test('una referencia de repertorio conserva canción, recursos y archivos', async t => {
  const f = fixture(t);
  f.sqlite.exec('INSERT INTO event_songs VALUES(1)');
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'conflict');
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM resources').get().n,2);
});

test('un fallo SQL revierte el manifiesto y nunca toca R2', async t => {
  const f = fixture(t);
  f.sqlite.exec("CREATE TRIGGER fail_delete BEFORE DELETE ON songs BEGIN SELECT RAISE(ABORT,'simulated'); END;");
  await assert.rejects(deleteSongRecoverably(f.db,1,'admin'),/simulated/);
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM app_meta').get().n,0);
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM songs').get().n,1);
});

test('repetir la operación conserva archivos y no duplica auditoría', async t => {
  const f = fixture(t);
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM app_meta').get().n,1);
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM audit_log').get().n,1);
});

test('restaurar la canción antes del lote impide su eliminación', async t => {
  const f = fixture(t);
  const batch = f.db.batch;
  f.db.batch = async statements => { f.sqlite.exec('UPDATE songs SET deleted_at=NULL'); return batch(statements); };
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'conflict');
});

test('una referencia añadida antes del lote también queda protegida', async t => {
  const f = fixture(t);
  const batch = f.db.batch;
  f.db.batch = async statements => { f.sqlite.exec('INSERT INTO event_songs VALUES(1)'); return batch(statements); };
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'conflict');
});

test('borrar una canción no borra archivos compartidos con otra canción', async t => {
  const f = fixture(t);
  f.sqlite.exec("INSERT INTO songs VALUES(2,'Otra',NULL); INSERT INTO resources VALUES(2,'a');");
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM app_meta').get().n,1);
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM resources WHERE song_id=2').get().n,1);
});

test('materiales de estudio y avatares conservan archivo y manifiesto', async t => {
  const f=fixture(t);
  f.sqlite.exec("INSERT INTO study_materials VALUES('a'); UPDATE resources SET object_key='profiles/avatar' WHERE object_key='b';");
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
  assert.equal(f.sqlite.prepare('SELECT count(*) n FROM app_meta').get().n,1);
});

test('nuevas referencias después del commit conservan todos los archivos', async t => {
  const f=fixture(t);
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
  f.sqlite.exec("INSERT INTO study_materials VALUES('a');");
  assert.equal((await deleteSongRecoverably(f.db,1,'admin')).status,'pending');
});
