import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {readJsonRecord,jsonString} from '../lib/http-json.ts';

// Real submit handler; native form serialization is stubbed, not DOM-tested.
const source=ts.createSourceFile('hymn-form.tsx',readFileSync(new URL('../app/hymnos/nuevo/hymn-form.tsx',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const nodes=[];
function visit(n){if(ts.isVariableDeclaration(n)&&n.name.getText(source)==='submit')nodes.push(n.initializer);ts.forEachChild(n,visit);}
visit(source);assert.equal(nodes.length,1);
const code=ts.transpileModule(`const handler=${nodes[0].getText(source)};handler;`,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
for(const mode of ['conflict','offline','missing-id','cleanup','active','draft','archived'])test(`himno real: ${mode} conserva borrador o confirma destino`,async()=>{
  const fields={title:'Título de prueba',lyrics:'Letra conservada'};
  const existingResources=[{id:7,label:' Acordes ',kind:'chord',visibility:'private'}];
  const before=structuredClone({fields,existingResources});
  const dirtyRef={current:true},errors=[],saving=[],destinations=[],pending=[],dirty=[];
  let sent;
  class FormFixture extends FormData {constructor(){super();for(const [k,v] of Object.entries(fields))this.set(k,v);}}
  const handler=vm.runInNewContext(code,{Error,FormData:FormFixture,initialSong:{id:'1',revision:'old'},
    uploads:[],driveResources:[],existingResources,researchSources:[],dirtyRef,
    setError:x=>errors.push(x),setSaving:x=>saving.push(x),setDirty:x=>dirty.push(x),setSavedWithCleanup:x=>pending.push(x),
    readJsonRecord,jsonString,window:{location:{assign:x=>destinations.push(x)},scrollTo:()=>{}},
    fetch:async(url,options)=>{
      sent={url,options};
      if(mode==='offline')throw new Error('Sin conexión');
      return new Response(JSON.stringify(mode==='conflict'?{error:'Conflicto'}:mode==='missing-id'?{}:{id:'1',state:['draft','archived'].includes(mode)?mode:'active',cleanupPending:mode==='cleanup'}),{status:mode==='conflict'?409:200});
    },
  });
  await handler({preventDefault(){},currentTarget:{reportValidity:()=>true},nativeEvent:{submitter:null}});
  assert.deepEqual({fields,existingResources},before);
  assert.equal(sent.options.method,'PATCH');assert.equal(sent.options.body.get('revision'),'old');
  assert.equal(sent.options.body.get('lyrics'),fields.lyrics);assert.equal(sent.options.body.get('publicationIntent'),'preserve');
  assert.equal(JSON.parse(sent.options.body.get('existingResources'))[0].id,7);
  if(['conflict','offline','missing-id'].includes(mode)){
    assert.equal(dirtyRef.current,true);assert.deepEqual(destinations,[]);assert.deepEqual(pending,[]);
    assert.deepEqual(dirty,[]);assert.deepEqual(saving,[true,false]);assert.ok(errors.at(-1));
  }else{
    assert.equal(dirtyRef.current,false);assert.deepEqual(errors,['']);
    const destination=mode==='draft'?'/borradores':mode==='archived'?'/archivo':'/?song=1#biblioteca';
    if(mode==='cleanup'){assert.deepEqual(pending,[destination]);assert.deepEqual(destinations,[]);assert.deepEqual(dirty,[false]);}
    else assert.deepEqual(destinations,[destination]);
  }
});
