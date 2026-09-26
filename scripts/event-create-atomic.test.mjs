import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,readdirSync} from 'node:fs';
import {createRequire,registerHooks} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import vm from 'node:vm';
import ts from 'typescript';
import {drizzle} from 'drizzle-orm/d1';
import {eq,sql} from 'drizzle-orm';
const hooks=registerHooks({resolve(s,c,n){return n(s==='../lib/event-kinds'?s+'.ts':s,c);}});
const schema=await import('../db/schema.ts');hooks.deregister();
const require=createRequire(import.meta.url);
const {Miniflare,convertV4MiniflareOptions}=require(require.resolve('miniflare',{paths:[require.resolve('wrangler/package.json')]}));
const source=readFileSync(new URL('../app/api/repertoire/route.ts',import.meta.url),'utf8');
const ast=ts.createSourceFile('route.ts',source,ts.ScriptTarget.Latest,true);
const post=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='POST');
const start=post.body.statements.findIndex(n=>n.getText(ast).startsWith('const db = getDb()'));
const code=ts.transpileModule('(async()=>{'+post.body.statements.slice(start).map(n=>n.getText(ast)).join('\n')+'})()', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;

test('alta y duplicación: atomicidad, rollback de hijos/auditoría e IDs concurrentes',async()=>{
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'event-create',modules:true,script:'export default {fetch(){return new Response("test")}}',compatibilityDate:'2026-08-20',d1Databases:['DB']}],d1Persist:false}));
 const memory=new DatabaseSync(':memory:');
 try {
  const dir=new URL('../drizzle/',import.meta.url);
  for(const f of readdirSync(dir).filter(f=>/^\d{4}_.+\.sql$/.test(f)).sort()) memory.exec(readFileSync(new URL(f,dir),'utf8'));
  const binding=await mf.getD1Database('DB');
  const definitions=memory.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END").all();
  await binding.batch(definitions.map(row=>binding.prepare(row.sql)));
  const db=drizzle(binding);
  await db.insert(schema.users).values({id:'qa',email:'qa@example.test',firstName:'QA',lastName:'Local',createdAt:new Date()});
  const run=title=>vm.runInNewContext(code,{...schema,sql,getDb:()=>db,kind:'service',title,startsAt:new Date('2026-09-13T14:00:00Z'),endsAt:null,allDay:false,location:'Sala QA',notes:'',inviteAll:false,isHistoricalRecord:false,access:{member:{id:'qa'}},NextResponse:{json:(body,options)=>({body,status:options.status})}});
  await binding.prepare("CREATE TRIGGER qa_fail_audit BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'qa failure'); END").run();
  await assert.rejects(run('Fallida'),/qa failure/);
  assert.equal(await binding.prepare('SELECT count(*) AS n FROM ministry_events').first('n'),0);
  await binding.prepare('DROP TRIGGER qa_fail_audit').run();
  const results=await Promise.all([run('A'),run('B')]);
  assert.ok(results.every(r=>r.status===201));
  assert.equal(new Set(results.map(r=>r.body.id)).size,2);
  const audits=await binding.prepare("SELECT e.title,a.details FROM ministry_events e JOIN audit_log a ON a.entity_id=CAST(e.id AS TEXT) WHERE a.action='ministry_event.created'").all();
  assert.equal(audits.results.length,2);
  for(const row of audits.results) assert.equal(JSON.parse(row.details).title,row.title);
  const duplicateSource=readFileSync(new URL('../app/api/repertoire/[id]/duplicate/route.ts',import.meta.url),'utf8');
  const duplicateAst=ts.createSourceFile('duplicate.ts',duplicateSource,ts.ScriptTarget.Latest,true);
  const duplicatePost=duplicateAst.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='POST');
  const duplicateStart=duplicatePost.body.statements.findIndex(n=>n.getText(duplicateAst).startsWith('const now='));
  assert.ok(duplicateStart>=0);
  const duplicateCode=ts.transpileModule('(async()=>{'+duplicatePost.body.statements.slice(duplicateStart).map(n=>n.getText(duplicateAst)).join('\n')+'})()', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
  const hymn=await db.insert(schema.songs).values({title:'Fixture',author:'QA',lyrics:'QA',category:'hymn',createdAt:new Date()}).returning({id:schema.songs.id}).get();
  const original=await db.select().from(schema.ministryEvents).where(eq(schema.ministryEvents.id,results[0].body.id)).get();
  const duplicate=(songId=hymn.id)=>vm.runInNewContext(duplicateCode,{...schema,sql,eq,crypto,db,source:original,sourceId:original.id,
    sections:[{kind:'prayer',title:'Oración',position:0}],
    songs:[{songId,notes:'Nota QA',position:1}],startsAt:new Date('2026-09-20T14:00:00Z'),endsAt:null,
    access:{member:{id:'qa'}},NextResponse:{json:(body,options)=>({body,status:options.status})}});
  await assert.rejects(duplicate(-1),/FOREIGN KEY/);
  assert.equal(await binding.prepare('SELECT count(*) n FROM ministry_events').first('n'),2);
  assert.equal(await binding.prepare('SELECT count(*) n FROM event_sections').first('n'),0);
  await binding.prepare("CREATE TRIGGER qa_fail_duplicate BEFORE INSERT ON audit_log WHEN NEW.action='ministry_event.duplicated' BEGIN SELECT RAISE(ABORT,'duplicate audit failure'); END").run();
  await assert.rejects(duplicate(),/duplicate audit failure/);
  assert.equal(await binding.prepare('SELECT count(*) n FROM ministry_events').first('n'),2);
  assert.equal(await binding.prepare('SELECT count(*) n FROM event_songs').first('n'),0);
  await binding.prepare('DROP TRIGGER qa_fail_duplicate').run();
  const copies=await Promise.all([duplicate(),duplicate()]);
  assert.equal(new Set(copies.map(r=>r.body.id)).size,2);
  for(const copy of copies) {
    assert.equal(copy.status,201);
    assert.equal(await binding.prepare('SELECT count(*) n FROM event_sections WHERE event_id=?').bind(copy.body.id).first('n'),1);
    const copiedSong=await binding.prepare('SELECT song_id,notes,section_id FROM event_songs WHERE event_id=?').bind(copy.body.id).first();
    assert.equal(copiedSong.song_id,hymn.id);
    assert.equal(copiedSong.notes,'Nota QA');
    assert.equal(copiedSong.section_id,null);
    const audit=await binding.prepare("SELECT details FROM audit_log WHERE entity_id=? AND action='ministry_event.duplicated'").bind(String(copy.body.id)).first();
    assert.equal(JSON.parse(audit.details).sourceId,original.id);
  }
  assert.equal(await binding.prepare("SELECT count(*) n FROM app_meta WHERE key LIKE 'event_duplicate_v1:%'").first('n'),0);
  assert.deepEqual((await binding.prepare('PRAGMA foreign_key_check').all()).results,[]);
 } finally {memory.close();await mf.dispose();}
});
