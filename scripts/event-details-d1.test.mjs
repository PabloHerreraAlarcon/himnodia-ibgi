import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createRequire,registerHooks} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import {drizzle} from 'drizzle-orm/d1';
import {and,eq,sql} from 'drizzle-orm';
import {preservesEventDates,validateEventDetails} from '../lib/event-details.ts';
const hooks=registerHooks({resolve(s,c,next){return next(s==='../lib/event-kinds'?`${s}.ts`:s,c);}});
const {ministryEvents,auditLog}=await import('../db/schema.ts');
hooks.deregister();
const require=createRequire(import.meta.url);
const {Miniflare,convertV4MiniflareOptions}=require(require.resolve('miniflare',{paths:[require.resolve('wrangler/package.json')]}));
const source=readFileSync(new URL('../app/api/repertoire/[id]/route.ts',import.meta.url),'utf8');
const ast=ts.createSourceFile('route.ts',source,ts.ScriptTarget.Latest,true);
const patch=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='PATCH');
const branch=patch.body.statements.find(n=>ts.isIfStatement(n)&&n.expression.getText(ast)==="action === 'update_details'");
assert.ok(branch,'real update_details branch must exist');
const code=ts.transpileModule(`(async()=>${branch.thenStatement.getText(ast)})()`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;

// Real route branch, validators and Drizzle/D1 batch. Authentication and HTTP
// dispatch are outside this test. D1 is ephemeral with fictitious records only.
test('activity details: D1 preserves related records, rejects stale edits and rolls back audit failure',async()=>{
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'event-details-qa',modules:true,script:'export default {fetch(){return new Response("test")}}',compatibilityDate:'2026-08-20',d1Databases:['DB']}],d1Persist:false}));
 try{
  const binding=await mf.getD1Database('DB');
  const schemaDb=new DatabaseSync(':memory:');
  try{
   const directory=new URL('../drizzle/',import.meta.url);
   for(const file of readdirSync(directory).filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort()) schemaDb.exec(readFileSync(new URL(file,directory),'utf8'));
   const definitions=schemaDb.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END").all();
   await binding.batch(definitions.map(row=>binding.prepare(row.sql)));
  }finally{schemaDb.close();}
  await binding.batch([
   "INSERT INTO users(id,email,first_name,last_name,created_at) VALUES('qa','qa@example.invalid','QA','Test',0),('original','original@example.invalid','Original','Test',0)",
   "INSERT INTO ministry_events(id,kind,title,starts_at,ends_at,location,all_day,status,created_by,created_at,updated_at,updated_by) VALUES(1,'service','Original',1788703200,1788710400,'Sala',0,'completed','original',0,0,'original')",
   "INSERT INTO songs(id,title,author,category,lyrics,created_at) VALUES(1,'Canción QA','QA','hymn','Texto ficticio',0)",
   "INSERT INTO event_sections(id,event_id,title,position) VALUES(1,1,'Sección QA',0)",
   "INSERT INTO event_songs(id,event_id,section_id,song_id,position,notes) VALUES(1,1,1,1,1,'Conservar nota')",
   "INSERT INTO event_assignments(event_id,user_id,role) VALUES(1,'qa','piano')",
   "INSERT INTO event_song_assignments(event_song_id,user_id,role) VALUES(1,'qa','voice_1')",
   "INSERT INTO event_song_settings(event_song_id,voice_count,override_instruments) VALUES(1,1,1)",
   "INSERT INTO event_attendance(event_id,user_id,status,recorded_by,updated_at) VALUES(1,'qa','present','original',0)",
   "INSERT INTO event_song_outcomes(event_song_id,status,recorded_by,updated_at) VALUES(1,'performed','original',0)",
  ].map(s=>binding.prepare(s)));
  const relatedTables=['songs','event_sections','event_songs','event_assignments','event_song_assignments','event_song_settings','event_attendance','event_song_outcomes'];
  const snapshot=async()=>Promise.all(relatedTables.map(async table=>(await binding.prepare(`SELECT * FROM ${table}`).all()).results));
  const relatedBefore=await snapshot();
  const assertPreserved=async()=>{
   assert.deepEqual(await snapshot(),relatedBefore);
   assert.deepEqual((await binding.prepare('PRAGMA foreign_key_check').all()).results,[]);
  };
  const db=drizzle(binding);
  const event={id:1,title:'Original',startsAt:new Date(1788703200000),endsAt:new Date(1788710400000),location:'Sala',allDay:false,status:'completed'};
  const previous={title:event.title,startsAt:event.startsAt.toISOString(),endsAt:event.endsAt.toISOString(),location:event.location,allDay:false};
  const base={...previous,action:'update_details',previous,confirmPast:true};
  const run=body=>vm.runInNewContext(code,{db,event,body,now:new Date('2026-09-10T12:00:00Z'),id:1,access:{member:{id:'qa'}},and,eq,sql,ministryEvents,auditLog,preservesEventDates,validateEventDetails,isRecord:v=>v!==null&&typeof v==='object'&&!Array.isArray(v),NextResponse:{json:(body,options)=>({body,status:options?.status??200})}});
  const before=await binding.prepare('SELECT * FROM ministry_events').first();
  for(const [body,status] of [
   [{...base,title:''},422],
   [{...base,startsAt:'2026-09-07T14:00:00Z'},422],
   [{...base,previous:{...previous,title:'stale'}},409],
   [{...base,confirmPast:false},422],
   [{...base,endsAt:base.startsAt},422],
  ]){assert.equal((await run(body)).status,status);assert.deepEqual(await binding.prepare('SELECT * FROM ministry_events').first(),before);}
  const outcomes=await Promise.all([run({...base,title:'Winner A',status:'draft'}),run({...base,title:'Winner B',status:'draft'})]);
  assert.deepEqual(outcomes.map(r=>r.status).sort(),[200,409]);
  const winner=await binding.prepare('SELECT * FROM ministry_events').first();
  assert.equal(winner.status,'completed');assert.equal(winner.starts_at,before.starts_at);
  assert.equal((await binding.prepare('SELECT count(*) n FROM audit_log').first()).n,1);
  await assertPreserved();
  await binding.prepare("UPDATE ministry_events SET title='Original',updated_at=0,updated_by='original'").run();
  const movedTime=new Date(event.startsAt.getTime()+1800000).toISOString();
  assert.equal((await run({...base,startsAt:movedTime,location:'Otra sala'})).status,200);
  const changed=await binding.prepare('SELECT * FROM ministry_events').first();
  assert.equal(changed.starts_at,before.starts_at+1800);assert.equal(changed.location,'Otra sala');assert.equal(changed.status,'completed');
  await assertPreserved();
  await binding.prepare('UPDATE ministry_events SET starts_at=?,location=?,updated_at=0,updated_by=?').bind(before.starts_at,before.location,before.updated_by).run();
  await binding.prepare("CREATE TRIGGER reject_audit BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'QA audit failure'); END").run();
  await assert.rejects(run({...base,location:'New location'}));
  assert.deepEqual(await binding.prepare('SELECT * FROM ministry_events').first(),before);
  assert.equal((await binding.prepare('SELECT count(*) n FROM audit_log').first()).n,2);
  await assertPreserved();
 }finally{await mf.dispose();}
});
