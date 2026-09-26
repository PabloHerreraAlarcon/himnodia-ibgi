import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const db=new DatabaseSync(':memory:');
try {
  db.exec(`CREATE TABLE songs(id INTEGER PRIMARY KEY,title TEXT NOT NULL,published INTEGER NOT NULL,archived_at INTEGER,deleted_at INTEGER,author TEXT,lyrics TEXT);`);
  for(let i=1;i<=5000;i++) db.prepare('INSERT INTO songs VALUES(?,?,?,?,?,?,?)').run(i,`Canción ${String(i).padStart(5,'0')}`,i%5===0?0:1,i%17===0?100:null,i%29===0?100:null,'Autor','');
  const query=`SELECT id,title,author FROM songs WHERE published=1 AND archived_at IS NULL AND deleted_at IS NULL ORDER BY title ASC`;
  const before=db.prepare(`EXPLAIN QUERY PLAN ${query}`).all().map(row=>row.detail).join(' | ');
  const beforeRows=db.prepare(query).all();
  db.exec(readFileSync(new URL('../drizzle/0022_active_songs_title_index.sql',import.meta.url),'utf8'));
  const after=db.prepare(`EXPLAIN QUERY PLAN ${query}`).all().map(row=>row.detail).join(' | ');
  const afterRows=db.prepare(query).all();
  assert.deepEqual(afterRows,beforeRows);
  console.log(JSON.stringify({dataset:'synthetic-5000-songs',equalResults:true,returnedRows:afterRows.length,beforePlan:before,afterPlan:after,indexReadOnly:false,productionQueries:0}));
} finally {db.close();}
