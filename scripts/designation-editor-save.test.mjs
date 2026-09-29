import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { readJsonRecord, jsonString } from '../lib/http-json.ts';

// Extract the real handler via TypeScript AST: no duplicate save implementation.
// This covers handler behavior, not React rendering or a real authenticated session.
const path = new URL('../app/repertorio/[id]/event-planner.tsx', import.meta.url);
const source = ts.createSourceFile(path.pathname, readFileSync(path,'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const matches=[];
function visit(node) {
  if(ts.isVariableDeclaration(node) && node.name.getText(source)==='saveAllAndExit') matches.push(node.initializer);
  ts.forEachChild(node,visit);
}
visit(source);
assert.equal(matches.length,1);
const code=ts.transpileModule(`const save=${matches[0].getText(source)}; save;`,{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
}).outputText;

for(const mode of ['conflict','offline','success']) test(`editor real: ${mode} conserva selecciones y solo navega tras éxito`,async()=>{
  const state={data:{designationRevision:'original',event:{startsAt:'2026-09-06T14:00:00Z'}},
    assignmentMode:'fixed',baseAssignments:{piano:'musician'},
    songDesignations:{12:{voiceCount:1,overrideInstruments:true,voices:[{userId:'singer',role:'voice',position:1}],instruments:[]}},
    seatingAssignments:[{userId:'mandolin',role:'mandolin',position:1}]};
  const before=structuredClone(state);
  const busy=[],errors=[],navigation=[],requests=[];
  const handler=vm.runInNewContext(code,{...state,eventId:35,Error,
    setBusy:value=>busy.push(value),setError:value=>errors.push(value),
    readJsonRecord,jsonString,eventDateKey:()=> '2026-09-06',router:{push:url=>navigation.push(url)},
    fetch:async(url,options)=>{
      requests.push({url,...options});
      if(mode==='offline') throw new Error('Sin conexión');
      return new Response(JSON.stringify(mode==='conflict'?{error:'Conflicto: conserva tus selecciones'}:{message:'Guardado'}),{status:mode==='conflict'?409:200});
    },
  });
  await handler();
  assert.deepEqual(state,before);
  assert.equal(requests.length,1);
  assert.equal(requests[0].method,'PUT');
  const payload=JSON.parse(requests[0].body);
  assert.equal(payload.designationRevision,'original');
  assert.equal(payload.songDesignations[0].overrideInstruments,true);
  assert.deepEqual(payload.songDesignations[0].instruments,[]);
  if(mode==='success') {
    assert.deepEqual(navigation,['/repertorio?date=2026-09-06&saved=35']);
    assert.deepEqual(errors,['']);
  } else {
    assert.deepEqual(navigation,[]);
    assert.deepEqual(busy,[true,false]);
    assert.equal(errors.at(-1),mode==='offline'?'Sin conexión':'Conflicto: conserva tus selecciones');
  }
});

test('editor real: no envía petición si loading es true o data es nulo', async () => {
  const requests = [], errors = [];
  const handler = vm.runInNewContext(code, {
    data: null,
    loading: true,
    setBusy: () => {},
    setError: v => errors.push(v),
    fetch: async (...args) => requests.push(args),
  });
  await handler();
  assert.equal(requests.length, 0);
});

test('editor real: bloquea guardado si las designaciones aún no están inicializadas', async () => {
  const requests = [], errors = [];
  const state = {
    data: { designationRevision: 'rev1', event: { startsAt: '2026-09-06T14:00:00Z' } },
    designationsInitializedRef: { current: false },
    setBusy: () => {},
    setError: v => errors.push(v),
    fetch: async (...args) => requests.push(args),
  };
  const handler = vm.runInNewContext(code, state);
  await handler();
  assert.equal(requests.length, 0);
  assert.match(errors[0], /aún no se ha cargado por completo/);
});

test('editor real: bloquea guardado si faltan alabanzas en las designaciones respecto al programa', async () => {
  const requests = [], errors = [];
  const state = {
    data: {
      designationRevision: 'rev1',
      event: { startsAt: '2026-09-06T14:00:00Z' },
      songs: [{ id: 10 }, { id: 20 }],
    },
    designationsInitializedRef: { current: true },
    seatingInitializedRef: { current: true },
    baseAssignments: {},
    songDesignations: {
      10: { voiceCount: 1, overrideInstruments: false, voices: {}, instruments: {} },
    },
    seatingAssignments: [],
    setBusy: () => {},
    setError: v => errors.push(v),
    fetch: async (...args) => requests.push(args),
  };
  const handler = vm.runInNewContext(code, state);
  await handler();
  assert.equal(requests.length, 0);
  assert.match(errors[0], /Faltan alabanzas en la designación/);
});

test('editor real: publishAfter bloquea si no hay alabanzas en el programa', async () => {
  const requests = [], errors = [];
  const state = {
    data: {
      designationRevision: 'rev1',
      event: { startsAt: '2026-09-06T14:00:00Z' },
      songs: [],
    },
    designationsInitializedRef: { current: true },
    seatingInitializedRef: { current: true },
    baseAssignments: {},
    songDesignations: {},
    seatingAssignments: [],
    setBusy: () => {},
    setError: v => errors.push(v),
    fetch: async (...args) => requests.push(args),
  };
  const handler = vm.runInNewContext(code, state);
  await handler({ publishAfter: true });
  assert.equal(requests.length, 0);
  assert.match(errors[0], /Añade al menos una alabanza al programa antes de publicar/);
});

test('editor real: publishAfter primero guarda designaciones (PUT) y luego publica (PATCH)', async () => {
  const requests = [], navigation = [], errors = [];
  let isDirty = true;
  const state = {
    data: {
      designationRevision: 'rev1',
      event: { startsAt: '2026-09-06T14:00:00Z' },
      songs: [{ id: 10 }],
    },
    eventId: 61,
    assignmentMode: 'fixed',
    designationsInitializedRef: { current: true },
    seatingInitializedRef: { current: true },
    baseAssignments: { piano: 'musician-1' },
    songDesignations: {
      10: { voiceCount: 1, overrideInstruments: false, voices: { voice_1: 'singer-1' }, instruments: {} },
    },
    seatingAssignments: [],
    setBusy: () => {},
    setError: v => errors.push(v),
    setIsDirty: v => { isDirty = v; },
    readJsonRecord,
    jsonString,
    eventDateKey: () => '2026-09-06',
    router: { push: url => navigation.push(url) },
    fetch: async (url, options) => {
      requests.push({ url, ...options });
      if (options.method === 'PUT') {
        return new Response(JSON.stringify({ message: 'Designación guardada' }), { status: 200 });
      }
      if (options.method === 'PATCH') {
        return new Response(JSON.stringify({ message: 'Repertorio publicado' }), { status: 200 });
      }
      throw new Error(`Unexpected method ${options.method}`);
    },
  };
  const handler = vm.runInNewContext(code, state);
  await handler({ publishAfter: true });
  assert.equal(requests.length, 2);
  assert.equal(requests[0].method, 'PUT');
  assert.match(requests[0].url, /\/api\/repertoire\/61\/designations$/);
  assert.equal(requests[1].method, 'PATCH');
  assert.match(requests[1].url, /\/api\/repertoire\/61$/);
  assert.deepEqual(JSON.parse(requests[1].body), { action: 'publish' });
  assert.equal(isDirty, false);
  assert.deepEqual(navigation, ['/repertorio?date=2026-09-06&published=61']);
});

test('editor real: publishAfter aborta si el guardado de designaciones falla y no publica ni navega', async () => {
  const requests = [], navigation = [], errors = [];
  const state = {
    data: {
      designationRevision: 'rev1',
      event: { startsAt: '2026-09-06T14:00:00Z' },
      songs: [{ id: 10 }],
    },
    eventId: 61,
    assignmentMode: 'fixed',
    designationsInitializedRef: { current: true },
    seatingInitializedRef: { current: true },
    baseAssignments: {},
    songDesignations: {
      10: { voiceCount: 1, overrideInstruments: false, voices: {}, instruments: {} },
    },
    seatingAssignments: [],
    setBusy: () => {},
    setError: v => errors.push(v),
    readJsonRecord,
    jsonString,
    eventDateKey: () => '2026-09-06',
    router: { push: url => navigation.push(url) },
    fetch: async (url, options) => {
      requests.push({ url, ...options });
      if (options.method === 'PUT') {
        return new Response(JSON.stringify({ error: 'Conflicto de revisión' }), { status: 409 });
      }
      return new Response(JSON.stringify({ message: 'OK' }), { status: 200 });
    },
  };
  const handler = vm.runInNewContext(code, state);
  await handler({ publishAfter: true });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].method, 'PUT');
  assert.deepEqual(navigation, []);
  assert.equal(errors.at(-1), 'Conflicto de revisión');
});

