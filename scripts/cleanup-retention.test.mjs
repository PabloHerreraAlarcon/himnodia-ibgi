import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {queueFileRetention,finalizeEmptyCleanupJob} from '../lib/file-cleanup.ts';
import {listCleanupReview} from '../lib/cleanup-review.ts';

test('retention preserves nonempty manifests even when a new reference arrives',async()=>{
 const sqlite=new DatabaseSync(':memory:');
 try{
  sqlite.exec('CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT); CREATE TABLE resources(object_key TEXT);');
  const db={prepare(query){let args=[];return {bind(...values){args=values;return this;},async first(){return sqlite.prepare(query).get(...args)??null;},async run(){return sqlite.prepare(query).run(...args);}};}};
  assert.equal(await queueFileRetention(db,['shared.pdf','shared.pdf']),false);
  const job=sqlite.prepare('SELECT * FROM app_meta').get();
  assert.equal(job.value,'["shared.pdf"]');
  assert.equal(await finalizeEmptyCleanupJob(db,job.key),false);
  sqlite.exec("INSERT INTO resources VALUES('shared.pdf')");
  assert.equal(await finalizeEmptyCleanupJob(db,job.key),false);
  assert.deepEqual(sqlite.prepare('SELECT * FROM app_meta').get(),job);
  assert.equal(await queueFileRetention(db,[]),true);
  sqlite.exec("INSERT INTO app_meta VALUES('resource_cleanup_v1:empty','[]')");
  assert.equal(await finalizeEmptyCleanupJob(db,'resource_cleanup_v1:empty'),true);
  assert.equal(sqlite.prepare("SELECT * FROM app_meta WHERE key='resource_cleanup_v1:empty'").get(),undefined);
  for(const invalid of ['null','{}','[null]','[""]','broken']){
   sqlite.prepare("INSERT OR REPLACE INTO app_meta VALUES('resource_cleanup_v1:invalid',?)").run(invalid);
   await assert.rejects(finalizeEmptyCleanupJob(db,'resource_cleanup_v1:invalid'));
   assert.equal(sqlite.prepare("SELECT value FROM app_meta WHERE key='resource_cleanup_v1:invalid'").get().value,invalid);
  }
  await assert.rejects(finalizeEmptyCleanupJob(db,'unrelated'));
 }finally{sqlite.close();}
});

test('retention services have no storage deletion capability or dormant delete branch',()=>{
 for(const file of ['lib/file-cleanup.ts','lib/song-deletion.ts']){
  const text=readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
  assert.doesNotMatch(text,/R2Bucket|\.delete\(|cleanUnreferencedFiles/);
 }
});

test('cleanup review uses only the supplied installation database, including identical job IDs',async()=>{
 const stores=[new DatabaseSync(':memory:'),new DatabaseSync(':memory:')];
 const binding=sqlite=>({prepare(query){let args=[];return {bind(...values){args=values;return this;},async all(){return {results:sqlite.prepare(query).all(...args)};}};}});
 try{
  for(const sqlite of stores) sqlite.exec('CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT); CREATE TABLE resources(object_key TEXT); CREATE TABLE study_materials(object_key TEXT);');
  stores[0].prepare('INSERT INTO app_meta VALUES(?,?)').run('resource_cleanup_v1:same-id','["church-a/private.pdf"]');
  stores[1].prepare('INSERT INTO app_meta VALUES(?,?)').run('resource_cleanup_v1:same-id','["church-b/private.pdf","church-b/other.pdf"]');
  stores[0].exec("INSERT INTO resources VALUES('church-a/private.pdf')");
  const [a,b]=await Promise.all(stores.map(sqlite=>listCleanupReview(binding(sqlite))));
  assert.equal(a.jobs.length,1);assert.equal(a.jobs[0].files,1);assert.equal(a.jobs[0].protectedFiles,1);
  assert.equal(b.jobs.length,1);assert.equal(b.jobs[0].files,2);assert.equal(b.jobs[0].protectedFiles,0);
  assert.doesNotMatch(JSON.stringify(a),/church-b/);
  assert.equal(stores[0].prepare('SELECT count(*) n FROM app_meta').get().n,1);
  assert.equal(stores[1].prepare('SELECT count(*) n FROM app_meta').get().n,1);
 }finally{stores.forEach(sqlite=>sqlite.close());}
});
