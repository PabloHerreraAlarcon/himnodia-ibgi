import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {validateEventDetails,preservesEventDates} from '../lib/event-details.ts';

function functions(path,names){
 const source=readFileSync(new URL(path,import.meta.url),'utf8');
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 return names.map(name=>{const node=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name);assert.ok(node,`${name} exists`);return node.getText(ast).replace(/^export\s+/,'');}).join('\n');
}
const code=ts.transpileModule(functions('../app/api/repertoire/[id]/route.ts',['PATCH','parseId','isRecord'])+'\n'+functions('../app/auth/server.ts',['sameOrigin'])+'\nPATCH(request,context)',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
const allowed={user:{id:'qa'},member:{id:'qa'},canEdit:true};
const original={title:'QA',startsAt:'2026-09-06T14:00:00.000Z',endsAt:'2026-09-06T16:00:00.000Z',location:'Sala',allDay:false};
const payload={...original,action:'update_details',previous:original,confirmPast:true};
const event={...original,id:1,startsAt:new Date(original.startsAt),endsAt:new Date(original.endsAt),status:'completed'};
// Native Request/Response and actual PATCH, origin guard and validators.
// Session lookup, schema initialization and database are doubles; no HTTP server.
for(const scenario of [
 {name:'missing origin',origin:null,status:403,reads:0},
 {name:'foreign origin',origin:'https://foreign.invalid',status:403,reads:0},
 {name:'malformed origin',origin:'not-a-url',status:403,reads:0},
 {name:'no session',access:{user:null},status:401,reads:0},
 {name:'musician cannot edit',access:{...allowed,canEdit:false},status:403,reads:0},
 {name:'missing member',access:{...allowed,member:null},status:403,reads:0},
 {name:'invalid id',id:'no-id',status:404,reads:0},
 {name:'broken JSON',raw:'{',status:400,reads:0},
 {name:'null body',body:null,status:422,reads:0},
 {name:'array body',body:[],status:422,reads:0},
 {name:'unknown action',body:{action:'anything'},status:422,reads:0},
 {name:'missing event',missing:true,status:404,reads:1},
 {name:'empty title',body:{...payload,title:''},status:422,reads:1},
 {name:'changed date',body:{...payload,startsAt:'2026-09-07T14:00:00Z',endsAt:'2026-09-07T16:00:00Z'},status:422,reads:1},
 {name:'stale previous',body:{...payload,previous:{...original,title:'Old'}},status:409,reads:1},
])test(`PATCH activity rejects ${scenario.name} before mutation`,async()=>{
 let reads=0,writes=0;
 const fail=()=>{writes++;throw Error('unexpected mutation');};
 const db={select:()=>({from:()=>({where:()=>({get:async()=>{reads++;return scenario.missing?undefined:event;}})})}),update:fail,insert:fail,batch:fail};
 const headers={'Content-Type':'application/json'};
 if(scenario.origin!==null)headers.origin=scenario.origin??'https://qa.invalid';
 const request=new Request('https://qa.invalid/api/repertoire/1',{method:'PATCH',headers,body:scenario.raw??JSON.stringify(Object.hasOwn(scenario,'body')?scenario.body:payload)});
 const response=await vm.runInNewContext(code,{request,context:{params:Promise.resolve({id:scenario.id??'1'})},URL,NextResponse:{json:(body,options)=>Response.json(body,options)},ensureCatalogSchema:async()=>{},getAccessContext:async()=>scenario.access??allowed,getDb:()=>db,ministryEvents:{id:1},eq:()=>null,validateEventDetails,preservesEventDates});
 assert.equal(response.status,scenario.status);assert.equal(typeof(await response.json()).error,'string');
 assert.equal(writes,0);assert.equal(reads,scenario.reads);
});
