import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {eventLocalDateTime,eventLocalToISO} from '../lib/event-details.ts';
import {jsonString,readJsonRecord} from '../lib/http-json.ts';

// Executes the actual save function, not a duplicated implementation.
// Transport and React setters are doubles; this is not browser/network QA.
const source=readFileSync(new URL('../app/repertorio/event-details-dialog.tsx',import.meta.url),'utf8');
const ast=ts.createSourceFile('dialog.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const component=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='EventDetailsDialog');
const save=component.body.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='save');
assert.ok(save);
const code=ts.transpileModule(`(${save.getText(ast)})`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
function fixture(fetch,onSaved=async()=>{}){
 const event={id:1,title:'Original',startsAt:'2026-09-09T14:00:00.000Z',endsAt:'2026-09-09T16:00:00.000Z',location:'Sala',allDay:false};
 const state={busy:false,error:'',transitions:[]};
 const context={event,title:'Nombre editado',location:'Lugar editado',start:'11:00',end:'13:00',allDay:false,confirmPast:true,past:true,originalStart:eventLocalDateTime(event.startsAt),originalEnd:eventLocalDateTime(event.endsAt),startDate:'2026-09-09',endDate:'2026-09-09',fetch,onSaved,eventLocalToISO,jsonString,readJsonRecord,Error,
  setBusy(value){state.busy=value;state.transitions.push(value);},setError(value){state.error=value;}};
 Object.assign(context,{AbortSignal,saving:{current:false},confirmed:{current:false},refreshOnClose:{current:false},setSaved(value){state.saved=value;}});
 return {state,context,save:vm.runInNewContext(code,context)};
}
test('activity client: network rejection preserves input and permits explicit retry',async()=>{
 const requests=[];let saved=0;
 const f=fixture(async(url,options)=>{requests.push(JSON.parse(options.body));if(requests.length===1)throw new Error('Network unavailable');return Response.json({ok:true});},async()=>{saved++;});
 await f.save();
 assert.equal(f.context.refreshOnClose.current,true);
 assert.equal(f.state.busy,false);assert.match(f.state.error,/podrían haberse guardado/);assert.equal(saved,0);
 assert.equal(f.context.title,'Nombre editado');assert.equal(f.context.location,'Lugar editado');
 await f.save();
 assert.equal(saved,1);assert.equal(f.state.error,'');assert.deepEqual(requests[0],requests[1]);
 assert.deepEqual(f.state.transitions,[true,false,true,false]);
});
test('activity client: close refresh is unnecessary before saving or after rejection, but persists after uncertainty',async()=>{
 const rejected=fixture(async()=>Response.json({error:'Invalid'},{status:422}));
 assert.equal(rejected.context.refreshOnClose.current,false);
 await rejected.save();assert.equal(rejected.context.refreshOnClose.current,false);
 let calls=0;
 const uncertain=fixture(async()=>{if(++calls===1)throw Error('lost');return Response.json({error:'Conflict'},{status:409});});
 await uncertain.save();await uncertain.save();
 assert.equal(uncertain.context.refreshOnClose.current,true,'a later rejection does not resolve an earlier lost acknowledgement');
});

test('activity client: lost acknowledgement followed by conflict does not report success',async()=>{
 let attempts=0,saved=0;
 const f=fixture(async()=>{if(++attempts===1)throw new Error('Response lost');return Response.json({error:'Versión obsoleta'},{status:409});},async()=>{saved++;});
 await f.save();await f.save();
 assert.equal(attempts,2);assert.equal(saved,0);assert.equal(f.state.busy,false);
 assert.equal(f.state.error,'Versión obsoleta');assert.equal(f.context.location,'Lugar editado');
});
test('activity client: server error with HTML body releases busy without discarding input',async()=>{
 const f=fixture(async()=>new Response('<html>Unavailable</html>',{status:503}));
 await f.save();assert.equal(f.state.busy,false);assert.match(f.state.error,/podrían haberse guardado/);
 assert.equal(f.context.title,'Nombre editado');
});
test('activity client: refresh callback failure releases busy without automatic second PATCH',async()=>{
 let requests=0;
 const f=fixture(async()=>{requests++;return Response.json({ok:true});},async()=>{throw new Error('Refresh failed');});
 await f.save();assert.equal(requests,1);assert.equal(f.state.busy,false);assert.match(f.state.error,/Los datos se guardaron/);
 assert.equal(f.state.saved,true);await f.save();assert.equal(requests,1);
 assert.equal(f.context.location,'Lugar editado');
});

test('activity client: timeout aborts pending request and releases busy without retry',async()=>{
 let trigger,signal,requests=0;
 const controller=new AbortController();
 const f=fixture(async(url,options)=>{
  requests++;signal=options.signal;
  return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
 });
 f.context.AbortSignal={timeout(ms){assert.equal(ms,20_000);trigger=()=>controller.abort(new Error('Timeout'));return controller.signal;}};
 const pending=f.save();assert.equal(f.state.busy,true);
 await f.save();assert.equal(requests,1,'double submission blocked synchronously');
 trigger();await pending;
 assert.equal(signal.aborted,true);assert.equal(f.state.busy,false);assert.equal(requests,1);
 assert.match(f.state.error,/podrían haberse guardado/);assert.equal(f.context.title,'Nombre editado');
});

test('calendar refresh failure distinguishes confirmed save and releases loading',async()=>{
 const text=readFileSync(new URL('../app/repertorio/repertoire-calendar.tsx',import.meta.url),'utf8');
 const tree=ts.createSourceFile('calendar.tsx',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const fn=tree.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='RepertoireCalendar');
 const declaration=fn.body.statements.filter(ts.isVariableStatement).flatMap(n=>[...n.declarationList.declarations]).find(n=>n.name.getText(tree)==='loadEvents');
 const callback=ts.transpileModule(`(${declaration.initializer.arguments[0].getText(tree)})`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
 let error='',loading=false;
 const run=vm.runInNewContext(callback,{rangeStart:new Date('2026-09-01'),rangeEnd:new Date('2026-10-01'),URLSearchParams,AbortSignal,AbortController,calendarRequest:{current:null},Error,readJsonRecord,jsonString,
  fetch:async()=>{throw new Error('Network failure');},setLoading:v=>{loading=v;},setError:v=>{error=v;},setEvents:()=>assert.fail('failed refresh must preserve current events')});
 await run(true);assert.equal(loading,false);assert.match(error,/Los datos se guardaron/);
 await run();assert.equal(loading,false);assert.equal(error,'Network failure');
});
