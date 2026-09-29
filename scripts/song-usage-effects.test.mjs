import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';

// Run the actual component effects with a minimal hook recorder, not a browser.
// No network or database. Rendering/DOM interaction remains separate QA.
const harness = { effects: [], writes: [] };
globalThis[Symbol.for('usageEffects')] = harness;
const fake = source => `data:text/javascript,${encodeURIComponent(source)}`;
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (/song-usage-(explorer|timeline)\.tsx$/.test(context.parentURL ?? '')) {
      const source = specifier === 'react' ? `const h=globalThis[Symbol.for('usageEffects')]; export const useEffect=f=>h.effects.push(f); export const useMemo=f=>f(); export const useState=v=>[v,x=>h.writes.push(x)];`
        : specifier === 'react/jsx-runtime' ? 'export const jsx=()=>null; export const jsxs=jsx; export const Fragment="fragment";'
        : specifier.includes('module.css') ? 'export default {};'
        : specifier === 'lucide-react' ? 'export const ArrowRight=null,CalendarDays=null,ChevronDown=null,CircleAlert=null,Music2=null,RotateCcw=null,Search=null;'
        : specifier.includes('unclosed-events-notice') ? 'export const UnclosedEventsPanel=()=>null; export const UnclosedEventsNotice=()=>null;'
        : specifier.includes('song-usage-timeline') ? 'export const SongUsageTimeline=()=>null;'
        : specifier.includes('ministry-statistics') ? 'export const getRotationTier=()=>"low";'
        : specifier.includes('event-kinds') ? 'export const eventKindLabel=x=>x;'
        : specifier === 'next/link' ? 'export default ()=>null;' : null;
      if (source) return {url:fake(source),shortCircuit:true};
    }
    return next(specifier,context);
  },
  load(url,context,next) {
    if (/song-usage-(explorer|timeline)\.tsx$/.test(url)) return {format:'module',shortCircuit:true,
      source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText};
    return next(url,context);
  },
});
const {SongUsageExplorer} = await import('../app/estadisticas/song-usage-explorer.tsx');
const {SongUsageTimeline} = await import('../app/estadisticas/song-usage-timeline.tsx');
hooks.deregister();
const flush = () => new Promise(resolve=>setImmediate(resolve));

for (const [name,render] of [
  ['summary',()=>SongUsageExplorer({songs:[],asOf:'2026-09-08T12:00:00Z'})],
  ['timeline',()=>SongUsageTimeline({songId:1,filters:'kind=all'})],
]) test(`${name}: timeout at 15 seconds aborts and leaves an error instead of loading`, async t=>{
  const original=globalThis.fetch;
  let cleanup;
  let signal;
  t.mock.timers.enable({apis:['setTimeout']});
  try {
    harness.effects=[];harness.writes=[];
    globalThis.fetch=(_url,options)=>new Promise((_resolve,reject)=>{
      signal=options.signal;
      signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true});
    });
    render();cleanup=harness.effects[0]();
    t.mock.timers.tick(14999);await flush();
    assert.equal(signal.aborted,false);assert.equal(harness.writes.length,0);
    t.mock.timers.tick(1);await flush();
    assert.equal(signal.aborted,true);
    const write=harness.writes.at(-1);
    const state=typeof write==='function'?write({items:[],cursor:null,loading:true,error:false}):write;
    assert.equal(state.error,true);
    if(name==='timeline') assert.equal(state.loading,false);
  } finally {cleanup?.();globalThis.fetch=original;t.mock.timers.reset();}
});

for (const [name,render,payload] of [
  ['summary',()=>SongUsageExplorer({songs:[],asOf:'2026-09-08T12:00:00Z'}),{items:[]}],
  ['timeline',()=>SongUsageTimeline({songId:1,filters:'kind=all'}),{items:[],nextCursor:null}],
]) test(`${name}: cancelled late response is ignored; failure and fresh retry settle`,async()=>{
  const original=globalThis.fetch;
  const cleanups=[];
  try {
    harness.effects=[]; harness.writes=[];
    render();
    const effect=harness.effects[0];
    let finish;
    globalThis.fetch=async()=>({ok:true,json:()=>new Promise(resolve=>{finish=resolve;})});
    const cleanup=effect(); cleanups.push(cleanup);
    await flush(); cleanup(); finish(payload); await flush();
    assert.equal(harness.writes.length,0,'unmounted/old response must not write state');
    globalThis.fetch=async()=>{throw new Error('simulated offline');};
    cleanups.push(effect()); await flush();
    const failed=harness.writes.at(-1);
    const previous={items:[{eventSongId:7}],cursor:'previous',loading:true,error:false};
    const state=typeof failed==='function'?failed(previous):failed;
    assert.equal(state.error,true);
    if(name==='timeline') {assert.deepEqual(state.items,previous.items);assert.equal(state.cursor,'previous');}
    globalThis.fetch=async()=>({ok:true,json:async()=>payload});
    cleanups.push(effect()); await flush();
    const succeeded=harness.writes.at(-1);
    assert.equal((typeof succeeded==='function'?succeeded(previous):succeeded).error,false);
  } finally {cleanups.forEach(fn=>fn());globalThis.fetch=original;}
});
