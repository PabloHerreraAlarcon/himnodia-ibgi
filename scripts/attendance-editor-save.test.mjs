import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { readJsonRecord, jsonString } from '../lib/http-json.ts';

// Actual handler, isolated from React/DOM and all external writes.
const source=ts.createSourceFile('attendance-panel.tsx',readFileSync(new URL('../app/repertorio/[id]/attendance-panel.tsx',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const matches=[];
function visit(node){if(ts.isFunctionDeclaration(node)&&node.name?.text==='saveAll')matches.push(node);ts.forEachChild(node,visit);}
visit(source);assert.equal(matches.length,1);
const code=ts.transpileModule(matches[0].getText(source)+';saveAll;',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;

for(const mode of ['conflict','offline','missing-revision','completion-failure','success','locked'])test(`asistencia real: ${mode} conserva marcas y distingue guardado parcial`,async()=>{
  const members=[{id:'a',status:'present'},{id:'b',status:'justified'}];
  const before=structuredClone(members),errors=[],notices=[],dirty=[],revisions=[],recorded=[],saving=[];
  const lock={current:mode==='locked'};
  let requests=0,completions=0;
  const save=vm.runInNewContext(code,{Error,members,revision:'old',dirty:true,eventId:1,songsLoading:false,saveLock:lock,
    setSaving:v=>saving.push(v),setError:v=>errors.push(v),setNotice:v=>notices.push(v),
    setRevision:v=>revisions.push(v),setRecorded:v=>recorded.push(v),setDirty:v=>dirty.push(v),
    readJsonRecord,jsonString,
    completionRef:{current:{save:async()=>{completions++;if(mode==='completion-failure')throw new Error('Repertorio rechazado');}}},
    fetch:async(_url,options)=>{
      requests++;assert.equal(JSON.parse(options.body).revision,'old');
      if(mode==='offline')throw new Error('Sin conexión');
      return new Response(JSON.stringify(mode==='conflict'?{error:'Otra sesión cambió la asistencia'}:mode==='missing-revision'?{}:{revision:'new'}),{status:mode==='conflict'?409:200});
    },
  });
  const result=await save();
  assert.deepEqual(members,before);
  if(mode==='locked'){assert.equal(requests,0);assert.equal(completions,0);assert.equal(result,false);return;}
  assert.equal(requests,1);assert.equal(lock.current,false);assert.deepEqual(saving,[true,false]);
  if(['conflict','offline','missing-revision'].includes(mode)){
    assert.equal(result,false);assert.equal(completions,0);
    assert.deepEqual(dirty,[]);assert.deepEqual(revisions,[]);assert.deepEqual(recorded,[]);
    assert.ok(errors.at(-1));assert.deepEqual(notices,['']);
  }else{
    assert.deepEqual(revisions,['new']);assert.deepEqual(dirty,[false]);assert.deepEqual(recorded,[true]);assert.equal(completions,1);
    assert.equal(result,mode==='success');
    if(mode==='completion-failure'){assert.match(errors.at(-1),/asistencia no se ha perdido/);assert.deepEqual(notices,['']);}
    else assert.equal(notices.at(-1),'Cambios de asistencia y repertorio guardados.');
  }
});
