import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire,registerHooks} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import {drizzle} from 'drizzle-orm/d1';
import {eq,sql} from 'drizzle-orm';
const hooks=registerHooks({resolve(specifier,context,next){return next(specifier==='../lib/event-kinds'?`${specifier}.ts`:specifier,context);}});
const schema=await import('../db/schema.ts');
hooks.deregister();
const require=createRequire(import.meta.url);
const {Miniflare,convertV4MiniflareOptions}=require(require.resolve('miniflare',{paths:[require.resolve('wrangler/package.json')]}));
const source=readFileSync(new URL('../app/api/songs/route.ts',import.meta.url),'utf8');
const ast=ts.createSourceFile('route.ts',source,ts.ScriptTarget.Latest,true);
const post=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='POST');
const start=post.body.statements.findIndex(n=>n.getText(ast).startsWith('const objectKeys'));
const end=post.body.statements.findIndex((n,i)=>i>start&&ts.isReturnStatement(n));
const body=post.body.statements.slice(start,end+1).map(n=>n.getText(ast)).join('\n');
const code=ts.transpileModule(`(async()=>{${body}})()`,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
test('atomic create: real D1 batch, rollback and concurrent resource association',async()=>{
 const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'create-test',modules:true,script:'export default {fetch(){return new Response("test")}}',compatibilityDate:'2026-08-20',d1Databases:['DB']}],d1Persist:false}));
 try{
  const binding=await mf.getD1Database('DB');
  const definitions=[
   'CREATE TABLE songs(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,original_title TEXT,author TEXT,translator TEXT,year_written INTEGER,year_label TEXT,category TEXT,theme TEXT,history TEXT,director_notes TEXT,requires_attention INTEGER,instrumentation TEXT,scripture TEXT,musical_key TEXT,time_signature TEXT,bpm INTEGER,lyrics TEXT,youtube_url TEXT,published INTEGER,created_by TEXT,created_at INTEGER,updated_by TEXT,updated_at INTEGER,archived_by TEXT,archived_at INTEGER,archive_reason TEXT,deleted_by TEXT,deleted_at INTEGER)',
   'CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL)',
   'CREATE TABLE resources(id INTEGER PRIMARY KEY,song_id INTEGER NOT NULL REFERENCES songs(id),kind TEXT,label TEXT,visibility TEXT,object_key TEXT,external_url TEXT,mime_type TEXT,created_at INTEGER)',
   'CREATE TABLE audit_log(id INTEGER PRIMARY KEY,actor_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,details TEXT,created_at INTEGER)',
   'CREATE TABLE song_contributors(song_id INTEGER REFERENCES songs(id),contributor_id INTEGER,role TEXT,position INTEGER)',
   'CREATE TABLE song_themes(song_id INTEGER REFERENCES songs(id),theme_id INTEGER)',
   'CREATE TABLE song_research_sources(id INTEGER PRIMARY KEY,song_id INTEGER REFERENCES songs(id),title TEXT,publisher TEXT,url TEXT,supports TEXT,notes TEXT,accessed_at INTEGER,created_at INTEGER)',
  ];
  await binding.batch(definitions.map(s=>binding.prepare(s)));
  const db=drizzle(binding,{schema}),objects=new Set();
  async function run(title,failure,withFiles=true,expanded=false){
   const facade=Object.create(db);
   facade.batch=async items=>{
    if(failure==='batch')items.splice(items.length-1,0,db.insert(schema.resources).values({songId:-123,kind:'score',label:'bad'}));
    const result=await db.batch(items);
    if(failure==='response')throw new Error('response lost');
    return result;
   };
   return vm.runInContext(code,vm.createContext({...schema,eq,sql,crypto,db:facade,
    env:{DB:binding,FILES:{async put(key){
     assert.equal(await binding.prepare('SELECT id FROM songs WHERE title=?').bind(title).first(),null);
     objects.add(key);if(failure==='upload')throw new Error('upload interrupted');
    },delete(){throw new Error('unexpected deletion');}}},
    songValues:{title,author:'Test',lyrics:'Test',category:'hymn',published:!expanded,createdAt:new Date()},
    files:withFiles?Array.from({length:expanded?8:1},()=>({stream(){return '';},name:'test.pdf',type:'application/pdf'})):[],
    uploadMeta:Array.from({length:expanded?8:1},()=>({kind:'score',label:title,visibility:'private'})),
    authorNames:['Test'],translator:'',themeNames:['Theme'],resolveContributor:async()=>1,resolveTheme:async()=>1,
    driveResources:expanded?Array.from({length:24},(_,i)=>({kind:'chords',label:`Link ${i}`,visibility:'private',url:`https://drive.google.com/file/d/fixture${i}/view`})) : [],
    researchSources:expanded?Array.from({length:12},(_,i)=>({title:`Source ${i}`,publisher:'Test',url:`https://example.com/${i}`,supports:'Key',notes:'Fixture'})):[],
    publicationIntent:expanded?'draft':'publish',title,createdAt:new Date(),access:{member:{id:'test'}},clean:x=>x,
    console:{error(){}},NextResponse:{json:(value,options)=>({value,status:options.status})},
   }));
  }
  for(const failure of ['upload','batch']){
   assert.equal((await run(failure,failure)).status,500);
   assert.equal(await binding.prepare('SELECT id FROM songs WHERE title=?').bind(failure).first(),null);
  }
  const results=await Promise.all([run('A'),run('B'),run('No files',null,false)]);
  assert.ok(results.every(r=>r.status===201));
  assert.equal(new Set(results.map(r=>r.value.id)).size,3);
  const linked=await binding.prepare('SELECT s.title,r.label FROM songs s JOIN resources r ON r.song_id=s.id ORDER BY s.title').all();
  assert.deepEqual(linked.results,[{title:'A',label:'A'},{title:'B',label:'B'}]);
  assert.equal((await run('Ambiguous','response')).status,500);
  assert.ok(await binding.prepare("SELECT id FROM songs WHERE title='Ambiguous'").first());
  assert.equal((await binding.prepare("SELECT count(*) n FROM app_meta WHERE key LIKE 'song_create_v1:%'").first()).n,0);
  assert.equal((await binding.prepare('SELECT count(*) n FROM app_meta').first()).n,2);
  assert.equal((await binding.prepare('PRAGMA foreign_key_check').all()).results.length,0);
  assert.equal(objects.size,5);
  const expanded=await run('Complete draft',null,true,true);
  assert.equal(expanded.status,201);
  assert.equal(expanded.value.state,'draft');
  const draft=await binding.prepare("SELECT id,published FROM songs WHERE title='Complete draft'").first();
  assert.equal(draft.published,0);
  assert.equal((await binding.prepare('SELECT count(*) n FROM resources WHERE song_id=?').bind(draft.id).first()).n,32);
  assert.equal((await binding.prepare('SELECT count(*) n FROM song_research_sources WHERE song_id=?').bind(draft.id).first()).n,12);
  const audit=await binding.prepare('SELECT action FROM audit_log WHERE entity_id=?').bind(String(draft.id)).first();
  assert.equal(audit.action,'song.draft_created');
  assert.equal((await binding.prepare('PRAGMA foreign_key_check').all()).results.length,0);
  assert.equal((await run('Full rollback','batch',true,true)).status,500);
  assert.equal(await binding.prepare("SELECT id FROM songs WHERE title='Full rollback'").first(),null);
  assert.equal((await binding.prepare('SELECT count(*) n FROM song_research_sources').first()).n,12,'failed batch leaves no sources');
  assert.equal((await binding.prepare('SELECT count(*) n FROM resources WHERE label=?').bind('Full rollback').first()).n,0);
 }finally{await mf.dispose();}
});
