import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {fileMatchesDeclaredType} from '../lib/upload-validation.ts';

// Execute the complete POST with native multipart parsing; external services
// are doubles that forbid writes. This is not authenticated browser QA.
const route=readFileSync(new URL('../app/api/songs/route.ts',import.meta.url),'utf8');
const routeAst=ts.createSourceFile('route.ts',route,ts.ScriptTarget.Latest,true);
const routeCode=ts.transpileModule(routeAst.statements.filter(n=>!ts.isImportDeclaration(n)).map(n=>n.getText(routeAst).replace(/^export /,'')).join('\n'),{
 compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None},
}).outputText;
for(const scenario of ['sources-null','bad-label','fake-pdf','too-many-files','too-many-links','bad-json','no-session','wrong-role']){
 test(`POST multipart rejects ${scenario} before writes`,async()=>{
  const form=new FormData();form.set('title','Fixture');
  if(scenario==='sources-null')form.set('researchSources','[null]');
  if(scenario==='bad-json')form.set('resourceMeta','{');
  if(['bad-label','fake-pdf','too-many-files'].includes(scenario)){
   const count=scenario==='too-many-files'?9:1;
   for(let i=0;i<count;i++)form.append('files',new File([scenario==='fake-pdf'?'not a PDF':'%PDF-1.7\n'],'test.pdf',{type:'application/pdf'}));
   form.set('resourceMeta',JSON.stringify(Array.from({length:count},()=>({label:scenario==='bad-label'?42:'Test',kind:'score',visibility:'private'}))));
  }
  if(scenario==='too-many-links')form.set('driveResources',JSON.stringify(Array(25).fill({})));
  const request=new Request('https://test.local/api/songs',{method:'POST',body:form});
  const db={select(){return {from(){return {async all(){return [];}};}};},insert(){throw new Error('Unexpected write');},batch(){throw new Error('Unexpected batch');}};
  const context=vm.createContext({request,File,URL,FormData,TextDecoder,Uint8Array,
   participationOptions:[],musicalKeyValues:new Set(),MAX_TIME_SIGNATURE_LENGTH:16,timeSignatureValues:new Set(),
   sameOrigin:()=>true,ensureCatalogSchema:async()=>{},getDb:()=>db,
   getAccessContext:async()=>({user:scenario==='no-session'?null:{},canEdit:scenario!=='wrong-role',member:{id:'fixture'}}),
   mutationAllowed:async()=>true,fileMatchesDeclaredType,songs:{title:'title'},
   NextResponse:{json:(body,options)=>new Response(JSON.stringify(body),options)},Response,
  });
  vm.runInContext(routeCode,context);
  const response=await vm.runInContext('POST(request)',context);
  assert.equal(response.status,scenario==='no-session'?401:scenario==='wrong-role'?403:422);
  assert.equal(typeof (await response.json()).error,'string');
 });
}

for(const path of ['../app/api/songs/route.ts','../app/api/songs/[id]/route.ts']){
 const source=readFileSync(new URL(path,import.meta.url),'utf8');
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 const functions=ast.statements.filter(n=>ts.isFunctionDeclaration(n)&&['sourceFields','clean'].includes(n.name?.text));
 const code=ts.transpileModule(functions.map(n=>n.getText(ast)).join('\n')+'\nsourceFields(form)',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 test(`${path}: malformed sources rejected without throwing`,()=>{
  for(const value of ['[null]','[false]','[42]','[[]]','{}','not-json',JSON.stringify(Array(13).fill({}))]){
   const form=new FormData();form.set('researchSources',value);
   assert.equal(vm.runInNewContext(code,{form,URL}),'invalid');
  }
 });
 test(`${path}: valid sources preserved`,()=>{
  const record={title:'Source',publisher:'Publisher',url:'https://example.com/',supports:'Key',notes:'Note'};
  const form=new FormData();form.set('researchSources',JSON.stringify([record]));
  assert.equal(JSON.stringify(vm.runInNewContext(code,{form,URL})),JSON.stringify([record]));
 });
}
