import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {readJsonRecord,jsonString} from '../lib/http-json.ts';
const source=readFileSync(new URL('../app/repertorio/repertoire-calendar.tsx',import.meta.url),'utf8');
const ast=ts.createSourceFile('calendar.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const component=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='CreateEventDialog');
const declaration=component.body.statements.filter(ts.isVariableStatement).flatMap(n=>[...n.declarationList.declarations]).find(n=>n.name.getText(ast)==='submit');
const code=ts.transpileModule('('+declaration.initializer.getText(ast)+')',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
function fixture(fetch,onCreated=async()=>{}){
 const state={busy:false,error:'',review:false,calls:0};
 const context={submitting:{current:false},outcomeLocked:{current:false},kind:'service',title:'Prueba',date:'2026-09-20',start:'11:00',end:'13:00',location:'Sala',allDay:false,inviteAll:false,isHistoricalRecord:false,
  localDateTime:()=>new Date('2026-09-20T14:00:00Z'),readJsonRecord,jsonString,Error,onCreated,
  AbortSignal:{timeout(ms){assert.equal(ms,20000);return AbortSignal.timeout(ms);}},
  fetch:(...args)=>{state.calls++;return fetch(...args);},setBusy:x=>state.busy=x,setError:x=>state.error=x,setNeedsReview:x=>state.review=x};
 const submit=vm.runInNewContext(code,context);
 return {state,context,run:()=>submit({preventDefault(){}})};
}
test('alta cliente: doble envío y respuesta perdida no permiten repetir en el mismo formulario',async()=>{
 let reject;const f=fixture((_url,options)=>{assert.ok(options.signal);return new Promise((_r,j)=>reject=j);});
 const pending=f.run();await f.run();assert.equal(f.state.calls,1);
 reject(Error('lost'));await pending;await f.run();
 assert.equal(f.state.calls,1);assert.equal(f.state.busy,false);assert.equal(f.state.review,true);
 assert.match(f.state.error,/podría haberse creado/);assert.equal(f.context.title,'Prueba');
});
test('alta cliente: rechazo permite corregir, 503 bloquea repetición incierta',async()=>{
 for(const status of [422,503]){
  const f=fixture(async()=>Response.json({error:'Fecha inválida'},{status}));
  await f.run();await f.run();assert.equal(f.state.busy,false);
  assert.equal(f.state.calls,status===422?2:1);
  if(status===422)assert.equal(f.state.error,'Fecha inválida');else assert.match(f.state.error,/revisa el calendario/);
 }
});
test('alta cliente: éxito y fallo de refresco nunca repiten POST',async()=>{
 for(const fail of [false,true]){
  let saved=0;const f=fixture(async()=>Response.json({id:2},{status:201}),async()=>{saved++;if(fail)throw Error('refresh');});
  await f.run();await f.run();assert.equal(saved,1);assert.equal(f.state.calls,1);assert.equal(f.state.busy,false);
  if(fail)assert.match(f.state.error,/La actividad se creó/);
 }
});
test('alta cliente: fallo local previo a enviar conserva posibilidad de corrección',async()=>{
 const f=fixture(()=>assert.fail('no network'));
 f.context.localDateTime=()=>new Date(NaN);await f.run();
 assert.equal(f.state.calls,0);assert.equal(f.state.busy,false);assert.equal(f.state.review,false);
});
