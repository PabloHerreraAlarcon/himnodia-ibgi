import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const path=process.argv[2];
if(!path) throw Error('Provide a local SQL backup path');
const data=readFileSync(path);
const db=new DatabaseSync(':memory:');
try {
  // Export tables can precede their parents. Restore only in isolated memory,
  // then enable and explicitly verify all foreign keys.
  db.exec('PRAGMA foreign_keys=OFF');
  db.exec(data.toString());
  db.exec('PRAGMA foreign_keys=ON');
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  const query='SELECT id,title,author FROM songs WHERE published=1 AND archived_at IS NULL AND deleted_at IS NULL ORDER BY title ASC,id ASC';
  const indexName='idx_songs_active_title';
  assert.equal(db.prepare('SELECT count(*) n FROM sqlite_master WHERE type=\'index\' AND name=?').get(indexName).n,0,'Backup already has candidate index; review baseline before testing removal');
  const catalogBefore=db.prepare(query).all();
  const schemaBefore=db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name').all();
  const indexSql=readFileSync(new URL('../drizzle/0022_active_songs_title_index.sql',import.meta.url),'utf8');
  const beforePlan=db.prepare(`EXPLAIN QUERY PLAN ${query}`).all().map(row=>row.detail);
  db.exec(indexSql);
  assert.deepEqual(db.prepare(`PRAGMA index_info('${indexName}')`).all().map(row=>row.name),['published','archived_at','deleted_at','title','id']);
  const indexedSchema=db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name').all();
  db.exec(indexSql);
  assert.deepEqual(db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name').all(),indexedSchema,'Index migration is not idempotent');
  assert.deepEqual(db.prepare(query).all(),catalogBefore,'Catalog changed after index');
  const afterPlan=db.prepare(`EXPLAIN QUERY PLAN ${query}`).all().map(row=>row.detail);
  assert.ok(afterPlan.some(detail=>detail.includes(indexName)),'Planner did not use candidate index');
  // Rollback rehearsal on this in-memory database ONLY, never an existing database.
  db.exec('DROP INDEX idx_songs_active_title');
  assert.deepEqual(db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name').all(),schemaBefore);
  assert.deepEqual(db.prepare(query).all(),catalogBefore);
  db.exec(indexSql);
  assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok');
  const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(row=>row.name);
  const columns=new Map(tables.map(table=>[table,db.prepare(`PRAGMA table_info("${table}")`).all().map(row=>row.name)]));
  const snapshot=()=>JSON.stringify(tables.map(table=>[table,db.prepare(`SELECT ${columns.get(table).map(c=>`"${c}"`).join(',')} FROM "${table}" ORDER BY rowid`).all()]));
  const before=snapshot();
  db.exec(readFileSync(new URL('../drizzle/0019_designation_write_token.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('../drizzle/0020_attendance_write_token.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('../drizzle/0021_song_edit_token.sql',import.meta.url),'utf8'));
  assert.equal(snapshot(),before,'Existing columns changed');
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  for (const [table,column] of [['ministry_events','designation_write_token'],['ministry_events','attendance_write_token'],['songs','edit_token']]) {
    assert.equal(db.prepare(`SELECT count(*) n FROM "${table}" WHERE "${column}" IS NULL OR "${column}" != ''`).get().n,0,'Unexpected initial token');
  }
  // Exercise the trigger on existing data, then roll back this memory-only
  // transaction. Never print song contents or write to the backup file.
  const sample=db.prepare('SELECT id,edit_token FROM songs ORDER BY id LIMIT 1').get();
  assert.ok(sample,'Backup needs an existing song to test compatibility');
  db.exec('BEGIN');
  db.prepare('UPDATE songs SET title=title WHERE id=?').run(sample.id);
  const rotated=db.prepare('SELECT edit_token FROM songs WHERE id=?').get(sample.id).edit_token;
  assert.match(rotated,/^[a-f0-9]{32}$/);
  assert.notEqual(rotated,sample.edit_token);
  db.prepare("UPDATE songs SET edit_token='qa-explicit-token' WHERE id=?").run(sample.id);
  assert.equal(db.prepare('SELECT edit_token FROM songs WHERE id=?').get(sample.id).edit_token,'qa-explicit-token');
  db.exec('ROLLBACK');
  assert.equal(snapshot(),before,'Rollback altered existing data');
  assert.equal(db.prepare('SELECT edit_token FROM songs WHERE id=?').get(sample.id).edit_token,sample.edit_token);
  assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok');
  console.log(JSON.stringify({sha256:createHash('sha256').update(data).digest('hex'),bytes:data.length,
    tables:tables.length,integrity:'ok',foreignKeyViolations:0,existingDataUnchanged:true,
    triggerRotationVerified:true,explicitTokenPreserved:true,transactionRollbackVerified:true,
    emptyTokens:db.prepare("SELECT count(*) n FROM ministry_events WHERE designation_write_token=''").get().n,
    emptyAttendanceTokens:db.prepare("SELECT count(*) n FROM ministry_events WHERE attendance_write_token=''").get().n,
    emptySongTokens:db.prepare("SELECT count(*) n FROM songs WHERE edit_token=''").get().n,
    index:{name:indexName,catalogRows:catalogBefore.length,idempotent:true,rollbackVerified:true,beforePlan,afterPlan},
    migration:'0019 through 0022 applied in memory only'}));
} finally {db.close();}
