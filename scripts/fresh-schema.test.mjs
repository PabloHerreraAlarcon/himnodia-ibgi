import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import './schema-parity.test.mjs';
import './schema-read-compatibility.test.mjs';
import './migration-generation.test.mjs';
import './migration-readiness.test.mjs';
import './migration-status.test.mjs';
import './event-create-atomic.test.mjs';
import './event-input-validation.test.mjs';
import './event-duplicate-client.test.mjs';
import './event-create-client.test.mjs';
import './calendar-load-race.test.mjs';

test('instalación limpia: todas las migraciones SQL construyen el esquema en memoria',()=>{
  const db=new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys=ON');
    const directory=new URL('../drizzle/',import.meta.url);
    const files=readdirSync(directory).filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
    assert.ok(files.length>=23);
    assert.equal(new Set(files.map(name=>name.slice(0,4))).size,files.length,'Números de migración duplicados');
    for(const file of files) {
      assert.doesNotThrow(()=>db.exec(readFileSync(new URL(file,directory),'utf8')),file);
    }
    assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok');
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
    const columns=table=>db.prepare(`PRAGMA table_info(${table})`).all().map(row=>row.name);
    assert.ok(columns('ministry_events').includes('designation_write_token'));
    assert.ok(columns('ministry_events').includes('attendance_write_token'));
    assert.ok(columns('songs').includes('edit_token'));
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type='trigger' AND name='songs_invalidate_edit_token'").get());
    assert.deepEqual(db.prepare("PRAGMA index_info('idx_songs_active_title')").all().map(row=>row.name),['published','archived_at','deleted_at','title','id']);
  } finally {db.close();}
});
