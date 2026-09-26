import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire, registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

// Import the actual route, isolating ONLY framework/auth/database dependencies.
// No credentials, real database, network connection or production binding.
const fixture = { access: { user: null, canEdit: false }, queries: 0, db: null };
globalThis[Symbol.for('himnodia.songUsageTest')] = fixture;
const fake = source => `data:text/javascript,${encodeURIComponent(source)}`;
const hooks = registerHooks({ resolve(specifier, context, next) {
  if (/\/app\/api\/statistics\/song-usage(?:-summary)?\/route.ts$/.test(context.parentURL ?? '')) {
    const sources = {
      'cloudflare:workers': "const f=globalThis[Symbol.for('himnodia.songUsageTest')]; export const env={DB:{prepare(sql){f.queries++;return {bind(...params){return {async all(){return {results:await f.db.prepare(sql).all(...params)}}}}}}}};",
      'next/server': 'export const NextResponse=Response;',
      '../../../permissions': "export async function getAccessContext(){return globalThis[Symbol.for('himnodia.songUsageTest')].access;}",
    };
    if (sources[specifier]) return { url: fake(sources[specifier]), shortCircuit: true };
    if (specifier.startsWith('../../../../lib/')) return next(`${specifier}.ts`, context);
  }
  return next(specifier, context);
} });
const { GET } = await import('../app/api/statistics/song-usage/route.ts');
const { GET: SUMMARY } = await import('../app/api/statistics/song-usage-summary/route.ts');
hooks.deregister();
const request = query => ({ nextUrl: new URL(`https://isolated.test/api/statistics/song-usage?${query}`) });

test('lecturas intercaladas: inserción reciente no duplica páginas; el resumen no es una instantánea', async () => {
  const db = new DatabaseSync(':memory:'); fixture.db=db;
  fixture.access={user:{id:'editor'},canEdit:true};
  try {
    db.exec(`CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER);
      INSERT INTO songs VALUES(1,1,NULL,NULL);
      CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,kind TEXT,starts_at INTEGER,status TEXT);
      CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER);
      CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT);`);
    const add=(id,time,kind='service')=>{
      db.prepare('INSERT INTO ministry_events VALUES(?,?,?,?,?)').run(id,'Fixture',kind,time,'completed');
      db.prepare('INSERT INTO event_songs VALUES(?,?,1)').run(id,id);
      db.prepare("INSERT INTO event_song_outcomes VALUES(?,'performed')").run(id);
    };
    for(let id=1;id<=6;id++) add(id,1700000000+id*60);
    const filter='songId=1&limit=3&kind=service&to=1800000000';
    const summary=await (await SUMMARY(request('kind=service&to=1800000000'))).json();
    const first=await (await GET(request(filter))).json();
    assert.deepEqual(first.items.map(r=>r.eventSongId),[6,5,4]);
    add(7,1700001000); // Newly committed before the next page, above its cursor.
    add(8,1700000100,'conference'); // Never belongs to the selected filter.
    const second=await (await GET(request(filter+'&cursor='+encodeURIComponent(first.nextCursor)))).json();
    assert.deepEqual(second.items.map(r=>r.eventSongId),[3,2,1]);
    assert.equal(second.nextCursor,null);
    assert.equal(new Set([...first.items,...second.items].map(r=>r.eventSongId)).size,6);
    const refreshed=await (await GET(request(filter))).json();
    assert.equal(refreshed.items[0].eventSongId,7);
    const latest=await (await SUMMARY(request('kind=service&to=1800000000'))).json();
    assert.equal(summary.items[0].filteredScheduled,6);
    assert.equal(latest.items[0].filteredScheduled,7);
    // Archival must not remove historical participation or invalidate a cursor.
    db.exec('UPDATE songs SET archived_at=1 WHERE id=1');
    assert.deepEqual(await (await GET(request(filter+'&cursor='+encodeURIComponent(first.nextCursor)))).json(),second);
    assert.deepEqual(await (await SUMMARY(request('kind=service&to=1800000000'))).json(),latest);
  } finally {fixture.db=null;db.close();}
});

test('resumen real: permisos y filtros fallan antes de consultar datos', async () => {
  for (const [access, expected] of [[{user:null,canEdit:false},401],[{user:{id:'musician'},canEdit:false},403]]) {
    fixture.access=access; fixture.queries=0;
    const response=await SUMMARY(request('to=1788868800'));
    assert.equal(response.status,expected); assert.equal(fixture.queries,0);
    assert.equal(response.headers.get('cache-control'),'private, no-store');
  }
  fixture.access={user:{id:'editor'},canEdit:true};
  for(const query of ['', 'to=NaN', 'to=1&from=2', 'to=1&kind=rehearsal']) {
    fixture.queries=0;
    assert.equal((await SUMMARY(request(query))).status,400);
    assert.equal(fixture.queries,0);
  }
});

test('ruta real + D1 emulado: páginas y resultados nulos sin persistencia', async () => {
  const require = createRequire(import.meta.url);
  const { Miniflare, convertV4MiniflareOptions } = require(require.resolve('miniflare', { paths: [require.resolve('wrangler/package.json')] }));
  const mf = new Miniflare(convertV4MiniflareOptions({ workers: [{ name: 'song-usage-test', modules: true,
    script: 'export default {fetch(){return new Response("test")}}', compatibilityDate: '2026-08-20', d1Databases: ['DB'] }], d1Persist: false }));
  try {
    const db = await mf.getD1Database('DB');
    await db.batch([
      'CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER)',
      'INSERT INTO songs VALUES(1,1,NULL,NULL)',
      'CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,kind TEXT,starts_at INTEGER,status TEXT)',
      "INSERT INTO ministry_events VALUES(1,'Especial','special',1788098400,'completed')",
      'CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER)',
      'CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT)',
      'WITH RECURSIVE ids(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM ids WHERE n<60) INSERT INTO event_songs SELECT n,1,1 FROM ids',
    ].map(sql => db.prepare(sql)));
    fixture.access = { user: { id: 'editor' }, canEdit: true };
    fixture.db = { prepare(sql) { return { async all(...params) { return (await db.prepare(sql).bind(...params).all()).results; } }; } };
    fixture.queries = 0;
    const first = await (await GET(request('songId=1&limit=50&kind=special'))).json();
    const second = await (await GET(request('songId=1&limit=50&kind=special&cursor='+encodeURIComponent(first.nextCursor)))).json();
    assert.equal(first.items.length,50); assert.equal(second.items.length,10);
    assert.equal(second.nextCursor,null); assert.equal(fixture.queries,2);
    assert.deepEqual([...first.items,...second.items].map(row=>row.eventSongId),Array.from({length:60},(_,i)=>60-i));
    assert.ok(first.items.every(row=>row.status==='pending'));
    assert.equal((await db.prepare('SELECT count(*) AS n FROM event_songs').first()).n,60);
    const summary=await (await SUMMARY(request('to=1788098400&kind=special'))).json();
    assert.equal(summary.items.length,1);
    assert.equal(summary.items[0].filteredScheduled,60);
    assert.equal(summary.items[0].filteredPerformed,0);
  } finally { fixture.db=null; await mf.dispose(); }
});

test('ruta real: rechaza anónimo y músico antes de consultar SQL', async () => {
  for (const [access, status] of [[{ user: null, canEdit: false }, 401], [{ user: { id: 'musician' }, canEdit: false }, 403]]) {
    fixture.access = access; fixture.queries = 0;
    const response = await GET(request('songId=1'));
    assert.equal(response.status, status);
    assert.equal(response.headers.get('cache-control'),'private, no-store');
    assert.equal(fixture.queries, 0);
  }
});

test('ruta real: filtros inválidos no consultan SQL', async () => {
  fixture.access = { user: { id: 'editor' }, canEdit: true };
  for (const query of ['songId=0', 'songId=x', 'songId=1&cursor=bad', 'songId=1&limit=Infinity', 'songId=1&from=NaN', 'songId=1&kind=rehearsal', 'songId=1&from=20&to=10']) {
    fixture.queries = 0;
    assert.equal((await GET(request(query))).status, 400);
    assert.equal(fixture.queries, 0);
  }
});

test('ruta real + SQLite: 43 filas, tres páginas, fechas/enlaces y filtros', async () => {
  const db = new DatabaseSync(':memory:'); fixture.db = db;
  fixture.access = { user: { id: 'editor' }, canEdit: true };
  try {
    db.exec(`CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER);
      INSERT INTO songs VALUES(1,1,NULL,NULL),(2,0,NULL,NULL),(3,1,1,NULL),(4,1,NULL,1);
      CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,kind TEXT,starts_at INTEGER,status TEXT);
      CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER);
      CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT);`);
    for (let id=1; id<=43; id++) {
      db.prepare('INSERT INTO ministry_events VALUES(?,?,?,?,?)').run(id,'Culto','service',1788098400,'completed');
      db.prepare('INSERT INTO event_songs VALUES(?,?,?)').run(id,id,1);
      db.prepare('INSERT INTO event_song_outcomes VALUES(?,?)').run(id,id%2?'performed':'skipped');
    }
    for (const songId of [2,3,4]) db.prepare('INSERT INTO event_songs VALUES(?,?,?)').run(100+songId,1,songId);
    db.exec('PRAGMA query_only=ON');
    const items=[]; let cursor=null;
    for (let page=0; page<3; page++) {
      const response=await GET(request(`songId=1&limit=20${cursor?'&cursor='+encodeURIComponent(cursor):''}`));
      assert.equal(response.status,200);
      assert.equal(response.headers.get('cache-control'),'private, no-store');
      const body=await response.json();
      assert.equal(body.items.length,page===2?3:20);
      items.push(...body.items); cursor=body.nextCursor;
    }
    assert.equal(cursor,null);
    assert.deepEqual(items.map(row=>row.eventSongId),Array.from({length:43},(_,i)=>43-i));
    assert.equal(items[0].startsAt,new Date(1788098400000).toISOString());
    assert.equal(items[0].eventPath,'/repertorio/2026-08-30-43');
    for (const songId of [2,3,4]) {
      const historical=await (await GET(request('songId='+songId))).json();
      assert.equal(historical.items.length,1);
      assert.equal(historical.items[0].status,'pending');
    }
    for (const query of ['songId=999','songId=1&kind=conference','songId=1&from=1788098401']) {
      assert.deepEqual(await (await GET(request(query))).json(),{items:[],nextCursor:null});
    }
  } finally { db.close(); fixture.db=null; }
});
