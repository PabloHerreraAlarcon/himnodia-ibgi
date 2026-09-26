import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { EVENT_KINDS } from '../lib/event-kinds.ts';

for (const path of ['../app/api/repertoire/route.ts','../app/api/repertoire/[id]/duplicate/route.ts']) {
  const source=readFileSync(new URL(path,import.meta.url),'utf8');
  const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
  const declarations=ast.statements.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text!=='GET')
    .map(n=>n.getText(ast).replace(/^export /,'')).join('\n');
  const code=ts.transpileModule(declarations+'\nglobalThis.handler=POST;', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
  test(path+': fin inválido se rechaza; fin opcional vacío llega al guardado',async()=>{
    let writes=0;
    const context=vm.createContext({eventKinds:EVENT_KINDS,sameOrigin:()=>true,
      ensureCatalogSchema:async()=>{},getAccessContext:async()=>({user:{id:'qa'},member:{id:'qa'},canEdit:true}),
      getDb:()=>{writes++;throw Error('validated boundary');},
      NextResponse:{json:(body,options)=>({body,status:options.status})}});
    vm.runInContext(code,context);
    const call=endsAt=>context.handler({json:async()=>({kind:'service',title:'QA',startsAt:'2026-09-13T14:00:00Z',endsAt})},{params:Promise.resolve({id:'1'})});
    for(const invalid of ['not-a-date',{},false,0,'2026-09-13T13:00:00Z']) {
      assert.equal((await call(invalid)).status,422);
    }
    assert.equal(writes,0);
    for(const valid of [undefined,null,'','2026-09-13T15:00:00Z']) await assert.rejects(call(valid),/validated boundary/);
    assert.equal(writes,4);
  });
}
