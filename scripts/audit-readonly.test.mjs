import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

test('la auditoría ejecuta todas sus consultas en modo SQLite de solo lectura', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`CREATE TABLE d1_migrations(id INTEGER,name TEXT);
    CREATE TABLE songs(id INTEGER PRIMARY KEY);
    CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,starts_at INTEGER,ends_at INTEGER,assignment_mode TEXT);
    CREATE TABLE event_sections(id INTEGER PRIMARY KEY,event_id INTEGER REFERENCES ministry_events(id));
    CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,section_id INTEGER,song_id INTEGER);
    CREATE TABLE resources(song_id INTEGER,kind TEXT,object_key TEXT,external_url TEXT);
    CREATE TABLE event_attendance(event_id INTEGER,user_id TEXT);
    CREATE TABLE event_song_settings(voice_count INTEGER,override_instruments INTEGER);
    CREATE TABLE app_meta(key TEXT,value TEXT);
    INSERT INTO ministry_events VALUES(1,100,50,'invalid'),(2,100,200,'fixed');
    INSERT INTO event_sections VALUES(1,2);
    INSERT INTO event_songs VALUES(1,1,1,1);
    INSERT INTO resources VALUES(1,'audio',NULL,NULL),(1,'audio','a',NULL),(1,'audio','a',NULL);
    INSERT INTO event_song_settings VALUES(5,2);
    INSERT INTO app_meta VALUES('song_file_cleanup_v1:1','{}');`);
  const before = db.prepare('SELECT total_changes() n').get().n;
  db.exec('PRAGMA query_only=ON');
  const source = readFileSync(new URL('./audit-production-readonly.sql',import.meta.url),'utf8');
  // This controlled file has no string literals containing semicolons.
  const statements = source.replace(/^--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean);
  const results = statements.flatMap(sql=>db.prepare(sql).all());
  assert.equal(db.prepare('SELECT total_changes() n').get().n,before);
  for (const check of ['cross_event_section','invalid_event_range','invalid_assignment_mode','invalid_voice_count','invalid_override','resource_without_location']) {
    assert.equal(results.find(row=>row.check_name===check)?.anomalies,1,check);
  }
  assert.equal(results.find(row=>row.check_name==='duplicate_resource_location_groups')?.candidates,1);
  assert.equal(results.find(row=>row.check_name==='pending_file_cleanup')?.total,1);
});
