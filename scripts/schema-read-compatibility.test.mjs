import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { drizzle } from 'drizzle-orm/sqlite-proxy';
import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';

const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL?.endsWith('/db/schema.ts')&&specifier==='../lib/event-kinds') return next('../lib/event-kinds.ts',context);
  return next(specifier,context);
}});
const {songs,ministryEvents}=await import('../db/schema.ts');
hooks.deregister();

test('lecturas Drizzle completas funcionan antes y después de los tokens internos', () => {
  const db=new DatabaseSync(':memory:');
  const orm=drizzle(async()=>{throw Error('Unexpected proxy execution');});
  try {
    db.exec('PRAGMA foreign_keys=ON');
    const directory=new URL('../drizzle/',import.meta.url);
    const files=readdirSync(directory).filter(file=>/^\d{4}_.+\.sql$/.test(file)).sort();
    for(const file of files.filter(file=>Number(file.slice(0,4))<=18)) db.exec(readFileSync(new URL(file,directory),'utf8'));
    const queries=[songs,ministryEvents].map(table=>orm.select().from(table).toSQL());
    const read=()=>queries.map(query=>db.prepare(query.sql).all(...query.params));
    const before=read();
    assert.throws(()=>db.prepare('SELECT edit_token FROM songs'),/no such column/);
    assert.throws(()=>db.prepare('SELECT designation_write_token,attendance_write_token FROM ministry_events'),/no such column/);
    for(const file of files.filter(file=>Number(file.slice(0,4))>=19)) db.exec(readFileSync(new URL(file,directory),'utf8'));
    assert.deepEqual(read(),before);
    assert.doesNotThrow(()=>db.prepare('SELECT edit_token FROM songs').all());
    assert.doesNotThrow(()=>db.prepare('SELECT designation_write_token,attendance_write_token FROM ministry_events').all());
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  } finally {db.close();}
});

test('declarar una columna con default también afecta INSERT aunque se omita del payload', () => {
  const db=new DatabaseSync(':memory:');
  const orm=drizzle(async()=>{throw Error('Unexpected proxy execution');});
  const candidate=sqliteTable('compatibility_probe',{
    id:integer('id').primaryKey(), title:text('title').notNull(),
    editToken:text('edit_token').notNull().default(''),
  });
  try {
    db.exec('CREATE TABLE compatibility_probe(id INTEGER PRIMARY KEY,title TEXT NOT NULL)');
    const insert=orm.insert(candidate).values({id:1,title:'Fixture'}).toSQL();
    // Real Drizzle SQL: a default in the declaration does not hide a column
    // from the generated INSERT. Explicit SELECT projections alone cannot fix it.
    assert.match(insert.sql,/edit_token/);
    assert.throws(()=>db.prepare(insert.sql).run(...insert.params),/no column named edit_token/);
    assert.equal(db.prepare('SELECT count(*) AS n FROM compatibility_probe').get().n,0);
    db.exec("ALTER TABLE compatibility_probe ADD COLUMN edit_token TEXT NOT NULL DEFAULT ''");
    db.prepare(insert.sql).run(...insert.params);
    assert.equal(db.prepare('SELECT edit_token FROM compatibility_probe WHERE id=1').get().edit_token,'');
  } finally {db.close();}
});
