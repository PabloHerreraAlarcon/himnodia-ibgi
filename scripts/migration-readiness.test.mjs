import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync,readFileSync } from 'node:fs';
import { inspectMigrationReadiness } from './migration-readiness.mjs';

test('preflight distingue estructura antigua, SQL aplicado y registro completo sin escribir',()=>{
  const db=new DatabaseSync(':memory:');
  try {
    const dir=new URL('../drizzle/',import.meta.url);
    const files=readdirSync(dir).filter(file=>/^\d{4}_.+\.sql$/.test(file)).sort();
    for(const file of files.filter(file=>Number(file.slice(0,4))<=18)) db.exec(readFileSync(new URL(file,dir),'utf8'));
    assert.equal(inspectMigrationReadiness(db).checksPassed,false);
    for(const file of files.filter(file=>Number(file.slice(0,4))>=19)) db.exec(readFileSync(new URL(file,dir),'utf8'));
    assert.equal(inspectMigrationReadiness(db).issues.length,4);
    // Synthetic journal in memory only. Never forge a real application record.
    db.exec('CREATE TABLE d1_migrations(name TEXT)');
    for(const file of files) db.prepare('INSERT INTO d1_migrations VALUES(?)').run(file);
    const changes=db.prepare('SELECT total_changes() AS n').get().n;
    db.exec('PRAGMA query_only=ON');
    assert.equal(inspectMigrationReadiness(db).checksPassed,true);
    assert.equal(db.prepare('SELECT total_changes() AS n').get().n,changes);
    db.exec('PRAGMA query_only=OFF');
    db.exec('DROP TRIGGER songs_invalidate_edit_token');
    assert.equal(inspectMigrationReadiness(db).checksPassed,false);
  } finally {db.close();}
});
