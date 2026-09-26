import assert from 'node:assert/strict';
import './designation-editor-save.test.mjs';
import './program-conservation.test.mjs';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { saveDesignations } from '../lib/save-designations.ts';
import { saveAttendance } from '../lib/save-attendance.ts';

test('la ruta conserva validadores y lee token antes del estado sin fallback inseguro',()=>{
  const source=readFileSync(new URL('../app/api/repertoire/[id]/designations/route.ts',import.meta.url),'utf8');
  const token=source.indexOf('SELECT designation_write_token');
  const state=source.indexOf('const [event, currentEventSongs');
  const save=source.indexOf('await saveDesignations');
  assert.ok(token>0 && token<state && state<save);
  for(const validation of ['validateBaseAssignments(body.baseAssignments','validateSongDesignations(body.songDesignations','validateSeatingAssignments(body.seatingAssignments','body.designationRevision !== currentRevision']) {
    assert.ok(source.indexOf(validation)>state && source.indexOf(validation)<save);
  }
  assert.match(source,/expectedSongIds: currentSongIds/);
  assert.match(source,/status: 503/);
  assert.doesNotMatch(source,/await db.batch|db.delete\(/);
});

test('0019 conserva datos existentes y solo añade el token vacío',t=>{
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  db.exec("CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,assignment_mode TEXT); INSERT INTO ministry_events VALUES(35,'Histórico','song'),(58,'Culto','fixed');");
  const before=db.prepare('SELECT id,title,assignment_mode FROM ministry_events').all();
  db.exec(readFileSync(new URL('../drizzle/0019_designation_write_token.sql',import.meta.url),'utf8'));
  assert.deepEqual(db.prepare('SELECT id,title,assignment_mode FROM ministry_events').all(),before);
  assert.equal(db.prepare("SELECT count(*) n FROM ministry_events WHERE designation_write_token='' ").get().n,2);
});

function fixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(()=>sqlite.close());
  sqlite.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,designation_write_token TEXT NOT NULL DEFAULT '',assignment_mode TEXT,updated_at INTEGER,updated_by TEXT);
    CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER REFERENCES ministry_events(id));
    CREATE TABLE event_assignments(event_id INTEGER,user_id TEXT,role TEXT,position INTEGER);
    CREATE TABLE event_song_settings(event_song_id INTEGER PRIMARY KEY REFERENCES event_songs(id),voice_count INTEGER,override_instruments INTEGER);
    CREATE TABLE event_song_assignments(event_song_id INTEGER REFERENCES event_songs(id),user_id TEXT,role TEXT,position INTEGER);
    CREATE TABLE audit_log(actor_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,details TEXT,created_at INTEGER);
    INSERT INTO ministry_events(id) VALUES(1);
    INSERT INTO event_songs VALUES(10,1);
    INSERT INTO event_assignments VALUES(1,'seated','brass',0);`);
  const db = { prepare(sql) { let params=[]; return {
    bind(...values){params=values;return this;},
    run(){const result=sqlite.prepare(sql).run(...params);return {meta:{changes:Number(result.changes)}};},
  }; }, async batch(statements) {
    sqlite.exec('BEGIN');
    try { const results=statements.map(s=>s.run());sqlite.exec('COMMIT');return results; }
    catch(error){sqlite.exec('ROLLBACK');throw error;}
  }};
  const input={eventId:1,expectedToken:'',token:'first',actor:'admin',now:123,assignmentMode:'fixed',expectedSongIds:[10],
    base:[{userId:'pianist',role:'piano',position:0}],seating:null,
    settings:[{eventSongId:10,voiceCount:1,overrideInstruments:true}],
    assignments:[{eventSongId:10,userId:'pianist',role:'piano',position:0}],auditDetails:'{}'};
  return {sqlite,db,input};
}

test('dos guardados con la misma revisión: solo el primero modifica datos',async t=>{
  const {sqlite,db,input}=fixture(t);
  assert.equal(await saveDesignations(db,input),true);
  const before=sqlite.prepare('SELECT * FROM event_assignments').all();
  assert.equal(await saveDesignations(db,{...input,token:'second',base:[],assignments:[]}),false);
  assert.deepEqual(sqlite.prepare('SELECT * FROM event_assignments').all(),before);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM audit_log').get().n,1);
  assert.equal(sqlite.prepare('SELECT override_instruments n FROM event_song_settings').get().n,1);
});

test('un fallo durante el lote revierte también el token',async t=>{
  const {sqlite,db,input}=fixture(t);
  sqlite.exec("CREATE TRIGGER fail_settings BEFORE INSERT ON event_song_settings BEGIN SELECT RAISE(ABORT,'simulated'); END;");
  await assert.rejects(saveDesignations(db,input),/simulated/);
  assert.equal(sqlite.prepare('SELECT designation_write_token t FROM ministry_events').get().t,'');
  assert.equal(sqlite.prepare('SELECT count(*) n FROM event_assignments').get().n,1);
  sqlite.exec('DROP TRIGGER fail_settings');
  assert.equal(await saveDesignations(db,input),true);
});

test('seating omitido se conserva; seating vacío explícito se elimina',async t=>{
  const {sqlite,db,input}=fixture(t);
  await saveDesignations(db,input);
  assert.equal(sqlite.prepare("SELECT count(*) n FROM event_assignments WHERE role='brass'").get().n,1);
  await saveDesignations(db,{...input,expectedToken:'first',token:'next',seating:[]});
  assert.equal(sqlite.prepare("SELECT count(*) n FROM event_assignments WHERE role='brass'").get().n,0);
});

test('un programa ampliado concurrentemente no se sobrescribe',async t=>{
  const {sqlite,db,input}=fixture(t);
  sqlite.exec('INSERT INTO event_songs VALUES(11,1)');
  assert.equal(await saveDesignations(db,input),false);
  assert.equal(sqlite.prepare('SELECT designation_write_token t FROM ministry_events').get().t,'');
  assert.equal(sqlite.prepare('SELECT count(*) n FROM audit_log').get().n,0);
});

test('una canción sustituida con el mismo conteo provoca conflicto',async t=>{
  const {sqlite,db,input}=fixture(t);
  sqlite.exec('DELETE FROM event_songs; INSERT INTO event_songs VALUES(11,1)');
  assert.equal(await saveDesignations(db,input),false);
});

test('no acepta designaciones de otra actividad',async t=>{
  const {sqlite,db,input}=fixture(t);
  sqlite.exec('INSERT INTO ministry_events(id) VALUES(2); INSERT INTO event_songs VALUES(20,2)');
  await assert.rejects(saveDesignations(db,{...input,assignments:[{...input.assignments[0],eventSongId:20}]}),/expected program/);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM audit_log').get().n,0);
});

test('asistencia exitosa y fallida conserva todas las designaciones pobladas',async t=>{
  const {sqlite,db,input}=fixture(t);
  sqlite.exec(`ALTER TABLE ministry_events ADD COLUMN attendance_write_token TEXT NOT NULL DEFAULT '';
    ALTER TABLE ministry_events ADD COLUMN status TEXT NOT NULL DEFAULT 'published';
    CREATE TABLE event_attendance(event_id INTEGER,user_id TEXT,status TEXT,recorded_by TEXT,updated_at INTEGER);`);
  await saveDesignations(db,{...input,assignments:[...input.assignments,{eventSongId:10,userId:'singer',role:'voice_1',position:0}]});
  const snapshot=()=>({
    base:sqlite.prepare('SELECT * FROM event_assignments ORDER BY role,user_id').all(),
    songs:sqlite.prepare('SELECT * FROM event_song_assignments ORDER BY event_song_id,role,user_id').all(),
    settings:sqlite.prepare('SELECT * FROM event_song_settings ORDER BY event_song_id').all(),
    token:sqlite.prepare('SELECT designation_write_token FROM ministry_events').get(),
  });
  const before=snapshot();
  const attendance={eventId:1,expectedToken:'',token:'attendance-1',actor:'admin',now:124,records:[{userId:'singer',status:'present'}],auditDetails:'{}'};
  assert.equal(await saveAttendance(db,attendance),true);
  assert.deepEqual(snapshot(),before);
  const attendanceBefore=sqlite.prepare('SELECT * FROM event_attendance').all();
  sqlite.exec("CREATE TRIGGER fail_attendance_audit BEFORE INSERT ON audit_log WHEN NEW.action='ministry_event.attendance_updated' BEGIN SELECT RAISE(ABORT,'audit failed'); END;");
  await assert.rejects(saveAttendance(db,{...attendance,expectedToken:'attendance-1',token:'attendance-2',records:[]}),/audit failed/);
  assert.deepEqual(snapshot(),before);
  assert.deepEqual(sqlite.prepare('SELECT * FROM event_attendance').all(),attendanceBefore);
});

test('fallo final de designaciones restaura voces, instrumentos, distribución y revisión',async t=>{
  const {sqlite,db,input}=fixture(t);
  await saveDesignations(db,{...input,assignments:[...input.assignments,{eventSongId:10,userId:'singer',role:'voice_1',position:0}]});
  const tables=['ministry_events','event_assignments','event_song_settings','event_song_assignments','audit_log'];
  const snapshot=()=>tables.map(table=>sqlite.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all());
  const before=snapshot();
  sqlite.exec("CREATE TRIGGER fail_final BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'final failure'); END;");
  await assert.rejects(saveDesignations(db,{...input,expectedToken:'first',token:'replacement',base:[],seating:[],assignments:[]}),/final failure/);
  assert.deepEqual(snapshot(),before);
});
