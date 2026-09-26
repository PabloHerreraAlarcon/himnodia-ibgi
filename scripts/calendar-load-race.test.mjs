import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {readJsonRecord,jsonString} from '../lib/http-json.ts';
const source=readFileSync(new URL('../app/repertorio/repertoire-calendar.tsx',import.meta.url),'utf8');
const ast=ts.createSourceFile('calendar.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let callback;
function visit(n){if(ts.isVariableDeclaration(n)&&n.name.getText(ast)==='loadEvents')callback=n.initializer.arguments[0];ts.forEachChild(n,visit);}
visit(ast);assert.ok(callback);
const code=ts.transpileModule('('+callback.getText(ast)+')',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
function fixture(){
 const state={events:[],loading:false,error:''},requests=[],calendarRequest={current:null};
 const load=vm.runInNewContext(code,{calendarRequest,AbortController,AbortSignal,URLSearchParams,Error,
  rangeStart:new Date('2026-09-01'),rangeEnd:new Date('2026-10-01'),readJsonRecord,jsonString,
  fetch:(_url,options)=>new Promise((resolve,reject)=>requests.push({resolve,reject,signal:options.signal})),
  setLoading:v=>state.loading=v,setError:v=>state.error=v,setEvents:v=>state.events=v});
 return {state,requests,load,calendarRequest};
}
test('calendario: respuesta antigua no reemplaza al mes vigente ni libera su espera',async()=>{
 const f=fixture(),first=f.load(),second=f.load();
 assert.equal(f.requests[0].signal.aborted,true);
 f.requests[0].resolve(Response.json({events:[{id:1}]}));await first;
 assert.equal(f.state.loading,true);assert.equal(f.state.events.length,0);
 f.requests[1].resolve(Response.json({events:[{id:2}]}));await second;
 assert.equal(f.state.events[0].id,2);assert.equal(f.state.loading,false);
});
test('calendario: error tardío y desmontaje no alteran el estado',async()=>{
 const f=fixture(),first=f.load(),second=f.load();
 f.requests[1].resolve(Response.json({events:[{id:2}]}));await second;
 f.requests[0].reject(Error('old request'));await first;
 assert.equal(f.state.error,'');assert.equal(f.state.events[0].id,2);
 const last=f.load();f.calendarRequest.current.abort();
 f.requests[2].resolve(Response.json({events:[{id:3}]}));await last;
 assert.equal(f.state.events[0].id,2);
});
test('calendario: fallo vigente tras guardado conserva explicación de éxito',async()=>{
 const f=fixture(),pending=f.load(true);
 f.requests[0].reject(Error('timeout'));await pending;
 assert.equal(f.state.loading,false);assert.match(f.state.error,/Los datos se guardaron/);
});
