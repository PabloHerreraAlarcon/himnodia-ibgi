import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {readJsonRecord,jsonString} from '../lib/http-json.ts';
const source=readFileSync(new URL('../app/repertorio/repertoire-calendar.tsx',import.meta.url),'utf8');
const ast=ts.createSourceFile('calendar.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let handler;
function visit(node){if(ts.isVariableDeclaration(node)&&node.name.getText(ast)==='confirmDuplicate')handler=node.initializer;ts.forEachChild(node,visit);}
visit(ast);assert.ok(handler);
const code=ts.transpileModule('('+handler.getText(ast)+')',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
function fixture(fetch,refresh=()=>{}){
 const state={error:'',busy:false,notice:'',calls:0};
 const context={duplicateEvent:{id:1},duplicateDate:'2026-09-20',duplicateSubmitting:{current:false},readJsonRecord,jsonString,Error,
  AbortSignal:{timeout(ms){assert.equal(ms,20000);return AbortSignal.timeout(ms);}},
  moveEventToDate:()=>({startsAt:'2026-09-20T14:00:00Z'}),parseDateKey:x=>x,startOfMonth:x=>x,
  fetch:(...args)=>{state.calls++;return fetch(...args);},setError:x=>state.error=x,setNotice:x=>state.notice=x,
  setActionBusy:x=>state.busy=x,setDuplicateEvent:()=>{},setCursor:refresh,setSelectedDate:()=>{}};
 return {state,run:vm.runInNewContext(code,context)};
}
test('duplicación cliente: envío simultáneo único, señal de timeout configurada y respuesta perdida',async()=>{
 let reject;
 const f=fixture((_url,options)=>{assert.ok(options.signal);return new Promise((_resolve,r)=>reject=r);});
 const pending=f.run();await f.run();
 assert.equal(f.state.calls,1);reject(new Error('response lost'));await pending;
 assert.equal(f.state.busy,false);
 assert.match(f.state.error,/podría haberse creado/);
 assert.equal(f.state.notice,'');
});
test('duplicación cliente: rechazo 422 conserva mensaje y 503 informa resultado incierto',async()=>{
 for(const status of [422,503]){
  const f=fixture(async()=>Response.json({error:'Fecha inválida'},{status}));
  await f.run();assert.equal(f.state.busy,false);
  if(status===422)assert.equal(f.state.error,'Fecha inválida');
  else assert.match(f.state.error,/Revisa el calendario/);
 }
});
test('duplicación cliente: error de vista posterior al éxito no niega el guardado',async()=>{
 const f=fixture(async()=>Response.json({id:2},{status:201}),()=>{throw Error('view failed');});
 await f.run();assert.match(f.state.error,/La copia se guardó/);
 assert.equal(f.state.calls,1);assert.equal(f.state.busy,false);
});
