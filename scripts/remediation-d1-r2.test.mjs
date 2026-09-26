import assert from 'node:assert/strict';
import './event-details-d1.test.mjs';
import test from 'node:test';
import { createRequire } from 'node:module';
import { deleteSongRecoverably } from '../lib/song-deletion.ts';
import { saveDesignations } from '../lib/save-designations.ts';
import { resourceResponse, parseByteRange } from '../lib/resource-response.ts';
import { saveAttendance } from '../lib/save-attendance.ts';
import { songWriteGuard } from '../lib/song-write-guard.ts';
import { finalizeEmptyCleanupJob, queueFileRetention } from '../lib/file-cleanup.ts';
import { listCleanupReview, parseCleanupReview } from '../lib/cleanup-review.ts';
import { readFileSync } from 'node:fs';

const require=createRequire(import.meta.url);
// Reuse Wrangler's installed emulator; never connect to a remote binding.
const {Miniflare,convertV4MiniflareOptions}=require(require.resolve('miniflare',{paths:[require.resolve('wrangler/package.json')]}));

test('D1/R2 aislados: commit, rollback, limpieza y conflicto de designaciones',async()=>{
  const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'audit-isolated',modules:true,script:'export default {fetch(){return new Response("test")}}',
    compatibilityDate:'2026-08-20',d1Databases:['DB'],r2Buckets:['FILES']}],d1Persist:false,r2Persist:false}));
  try {
    const db=await mf.getD1Database('DB');const files=await mf.getR2Bucket('FILES');
    await files.put('range-test','0123456789',{httpMetadata:{contentType:'audio/mpeg',cacheControl:'public'}});
    const request=headers=>new Request('https://test.local/resource',{headers});
    let response=await resourceResponse(request({}),files,'range-test','Audio',true);
    assert.equal(response.status,200);assert.equal(await response.text(),'0123456789');
    assert.equal(response.headers.get('cache-control'),'private, max-age=300');
    const etag=response.headers.get('etag');
    response=await resourceResponse(request({range:'bytes=2-4'}),files,'range-test','Audio',true);
    assert.equal(response.status,206);assert.equal(await response.text(),'234');
    assert.equal(response.headers.get('content-range'),'bytes 2-4/10');
    response=await resourceResponse(request({range:'bytes=-3'}),files,'range-test','Audio',true);
    assert.equal(await response.text(),'789');
    response=await resourceResponse(request({'if-none-match':etag}),files,'range-test','Audio',true);
    assert.equal(response.status,304);assert.equal(await response.text(),'');
    response=await resourceResponse(request({range:'bytes=20-'}),files,'range-test','Audio',true);
    assert.equal(response.status,416);assert.equal(response.headers.get('content-range'),'bytes */10');
    response=await resourceResponse(request({range:'bytes=2-4','if-range':'"old"'}),files,'range-test','Audio',true);
    assert.equal(response.status,200);assert.equal(await response.text(),'0123456789');
    assert.equal(parseByteRange('bytes=0-1,5-6',10),null);
    assert.equal(parseByteRange('bytes=-0',10),'invalid');
    assert.deepEqual(parseByteRange('bytes=8-99',10),{offset:8,length:2});
    const schema=[
      'CREATE TABLE songs(id INTEGER PRIMARY KEY,title TEXT,deleted_at INTEGER)',
      'CREATE TABLE resources(song_id INTEGER REFERENCES songs(id) ON DELETE CASCADE,object_key TEXT)',
      "CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,designation_write_token TEXT NOT NULL DEFAULT '',assignment_mode TEXT,updated_at INTEGER,updated_by TEXT)",
      'CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER REFERENCES ministry_events(id),song_id INTEGER REFERENCES songs(id) ON DELETE RESTRICT)',
      'CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT)',
      'CREATE TABLE audit_log(actor_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,details TEXT,created_at INTEGER)',
      'CREATE TABLE event_assignments(event_id INTEGER,user_id TEXT,role TEXT,position INTEGER)',
      'CREATE TABLE event_song_settings(event_song_id INTEGER PRIMARY KEY REFERENCES event_songs(id),voice_count INTEGER,override_instruments INTEGER)',
      'CREATE TABLE event_song_assignments(event_song_id INTEGER REFERENCES event_songs(id),user_id TEXT,role TEXT,position INTEGER)',
    ];
    await db.batch(schema.map(sql=>db.prepare(sql)));
    await db.prepare('CREATE TABLE study_materials(object_key TEXT)').run();
    await files.put('cleanup-test','retry');
    assert.equal(await queueFileRetention(db,['cleanup-test']),false);
    const pendingCleanup=await db.prepare("SELECT key FROM app_meta WHERE key LIKE 'resource_cleanup_v1:%'").first();
    assert.ok(pendingCleanup);
    assert.ok(await files.head('cleanup-test'));
    assert.equal(await finalizeEmptyCleanupJob(db,pendingCleanup.key),false);
    assert.ok(await files.head('cleanup-test'));
    assert.ok(await db.prepare('SELECT key FROM app_meta WHERE key=?').bind(pendingCleanup.key).first());
    await files.put('shared-study','keep');
    await files.put('profiles/test/avatar.webp','keep');
    await db.prepare("INSERT INTO study_materials VALUES('shared-study')").run();
    assert.equal(await queueFileRetention(db,['shared-study','profiles/test/avatar.webp']),false);
    assert.ok(await files.head('shared-study'));assert.ok(await files.head('profiles/test/avatar.webp'));
    const review=await listCleanupReview(db);
    assert.equal(review.jobs.length,2);
    assert.equal(review.jobs.reduce((total,job)=>total+job.protectedFiles,0),2);
    assert.equal(review.nextCursor,null);
    assert.equal(parseCleanupReview({key:'resource_cleanup_v1:bad',value:'{'}),null);
    assert.deepEqual(parseCleanupReview({key:'song_file_cleanup_v1:1',value:'{"objectKeys":["a","a"]}'}),['a']);
    for(let i=0;i<22;i++) await db.prepare('INSERT INTO app_meta(key,value) VALUES(?,?)').bind('resource_cleanup_v1:page-'+String(i).padStart(2,'0'),'[]').run();
    const first=await listCleanupReview(db);
    assert.equal(first.jobs.length,20);assert.ok(first.nextCursor);
    const second=await listCleanupReview(db,first.nextCursor);
    assert.equal(second.jobs.length,4);assert.equal(second.nextCursor,null);
    assert.equal(new Set([...first.jobs,...second.jobs].map(job=>job.id)).size,24);
    const songMigration=readFileSync(new URL('../drizzle/0021_song_edit_token.sql',import.meta.url),'utf8');
    await db.prepare(songMigration.slice(0,songMigration.indexOf(';')+1)).run();
    await db.prepare(songMigration.slice(songMigration.indexOf('CREATE TRIGGER'))).run();
    await db.prepare("INSERT INTO songs(id,title) VALUES(99,'Original')").run();
    const songBatch=(expected,token)=>{
      const guard=songWriteGuard(db,99,token);
      return db.batch([
        db.prepare('UPDATE songs SET title=?,edit_token=? WHERE id=99 AND edit_token=? AND deleted_at IS NULL').bind(token,token,expected),
        guard.prepare('DELETE FROM resources WHERE song_id=? AND /* song-write */').bind(99),
        guard.prepare('INSERT INTO resources(song_id,object_key) SELECT ?,? WHERE /* song-write */').bind(99,token),
      ]);
    };
    const songWrites=await Promise.all([songBatch('','song-a'),songBatch('','song-b')]);
    assert.deepEqual(songWrites.map(result=>result[0].meta.changes).sort(),[0,1]);
    const songWinner=await db.prepare('SELECT title,edit_token FROM songs WHERE id=99').first();
    assert.equal((await db.prepare('SELECT object_key FROM resources WHERE song_id=99').first()).object_key,songWinner.edit_token);
    await db.prepare("CREATE TRIGGER fail_song_resource BEFORE INSERT ON resources WHEN NEW.song_id=99 BEGIN SELECT RAISE(ABORT,'simulated'); END").run();
    await assert.rejects(songBatch(songWinner.edit_token,'rollback'));
    assert.deepEqual(await db.prepare('SELECT title,edit_token FROM songs WHERE id=99').first(),songWinner);
    assert.equal((await db.prepare('SELECT object_key FROM resources WHERE song_id=99').first()).object_key,songWinner.edit_token);
    await db.prepare('DROP TRIGGER fail_song_resource').run();
    await db.prepare("UPDATE songs SET title='Changed by another route' WHERE id=99").run();
    assert.notEqual((await db.prepare('SELECT edit_token FROM songs WHERE id=99').first()).edit_token,songWinner.edit_token);
    assert.equal((await songBatch(songWinner.edit_token,'stale'))[0].meta.changes,0);
    await db.prepare("ALTER TABLE ministry_events ADD COLUMN status TEXT DEFAULT 'published'").run();
    await db.prepare(readFileSync(new URL('../drizzle/0020_attendance_write_token.sql',import.meta.url),'utf8')).run();
    await db.prepare('CREATE TABLE event_attendance(event_id INTEGER REFERENCES ministry_events(id),user_id TEXT,status TEXT,recorded_by TEXT,updated_at INTEGER,PRIMARY KEY(event_id,user_id))').run();
    await db.prepare("INSERT INTO songs(id,title,deleted_at) VALUES(1,'Test',123),(2,'Referenced',123)").run();
    await db.prepare("INSERT INTO resources VALUES(1,'test/a'),(2,'test/b')").run();
    await files.put('test/a','keep-until-commit');await files.put('test/b','referenced');
    await db.prepare('INSERT INTO ministry_events(id) VALUES(1)').run();
    const attendance={eventId:1,expectedToken:'',token:'attendance-a',actor:'admin',now:123,
      records:[{userId:'member',status:'present'}],auditDetails:'{}'};
    const writes=await Promise.all([
      saveAttendance(db,attendance),
      saveAttendance(db,{...attendance,token:'attendance-b',records:[{userId:'member',status:'absent'}]}),
    ]);
    assert.deepEqual(writes.sort(),[false,true]);
    const winner=await db.prepare('SELECT attendance_write_token token FROM ministry_events WHERE id=1').first();
    const beforeAttendance=await db.prepare('SELECT * FROM event_attendance').all();
    assert.equal(await saveAttendance(db,{...attendance,token:'stale'}),false);
    assert.deepEqual((await db.prepare('SELECT * FROM event_attendance').all()).results,beforeAttendance.results);
    await db.prepare("CREATE TRIGGER fail_attendance BEFORE INSERT ON event_attendance BEGIN SELECT RAISE(ABORT,'simulated'); END").run();
    await assert.rejects(saveAttendance(db,{...attendance,expectedToken:winner.token,token:'rollback'}));
    assert.equal((await db.prepare('SELECT attendance_write_token token FROM ministry_events WHERE id=1').first()).token,winner.token);
    assert.deepEqual((await db.prepare('SELECT * FROM event_attendance').all()).results,beforeAttendance.results);
    await db.prepare('DROP TRIGGER fail_attendance').run();
    await db.prepare("UPDATE ministry_events SET status='cancelled' WHERE id=1").run();
    assert.equal(await saveAttendance(db,{...attendance,expectedToken:winner.token,token:'cancelled'}),false);
    await db.prepare("UPDATE ministry_events SET status='published' WHERE id=1").run();
    assert.equal((await db.prepare("SELECT count(*) n FROM audit_log WHERE action='ministry_event.attendance_updated'").first()).n,1);
    await db.prepare('INSERT INTO event_songs VALUES(10,1,2)').run();
    assert.equal((await deleteSongRecoverably(db,2,'admin')).status,'conflict');
    assert.ok(await files.head('test/b'));
    assert.equal((await deleteSongRecoverably(db,1,'admin')).status,'pending');
    assert.equal(await db.prepare('SELECT id FROM songs WHERE id=1').first(),null);
    assert.ok(await files.head('test/a'));
    assert.equal((await deleteSongRecoverably(db,1,'admin')).status,'pending');
    assert.ok(await files.head('test/a'));
    assert.ok(await db.prepare("SELECT key FROM app_meta WHERE key='song_file_cleanup_v1:1'").first());
    // Permanent deletion must use the same ownership checks as replacement.
    await db.prepare("INSERT INTO songs(id,title,deleted_at) VALUES(3,'Shared',123)").run();
    await db.prepare("INSERT INTO resources VALUES(3,'shared-study'),(3,'test/b'),(3,'profiles/test/avatar.webp')").run();
    assert.equal((await deleteSongRecoverably(db,3,'admin')).status,'pending');
    assert.equal(await db.prepare('SELECT id FROM songs WHERE id=3').first(),null);
    assert.ok(await files.head('shared-study'));
    assert.ok(await files.head('test/b'));
    assert.ok(await files.head('profiles/test/avatar.webp'));
    assert.ok(await db.prepare("SELECT key FROM app_meta WHERE key='song_file_cleanup_v1:3'").first());
    const input={eventId:1,expectedToken:'',token:'first',actor:'admin',now:123,assignmentMode:'fixed',expectedSongIds:[10],
      base:[{userId:'piano',role:'piano',position:0}],seating:null,
      settings:[{eventSongId:10,voiceCount:1,overrideInstruments:true}],assignments:[],auditDetails:'{}'};
    const results=await Promise.all([saveDesignations(db,input),saveDesignations(db,{...input,token:'second'})]);
    assert.deepEqual(results.slice().sort(),[false,true]);
    assert.equal((await db.prepare("SELECT count(*) n FROM audit_log WHERE action='ministry_event.designations_updated'").first()).n,1);
    assert.equal((await db.prepare('SELECT override_instruments n FROM event_song_settings').first()).n,1);
    const current=await db.prepare('SELECT designation_write_token token FROM ministry_events WHERE id=1').first();
    await db.prepare("CREATE TRIGGER fail_settings BEFORE INSERT ON event_song_settings BEGIN SELECT RAISE(ABORT,'simulated'); END").run();
    await assert.rejects(saveDesignations(db,{...input,expectedToken:current.token,token:'must-rollback'}));
    assert.equal((await db.prepare('SELECT designation_write_token token FROM ministry_events WHERE id=1').first()).token,current.token);
    assert.equal((await db.prepare('SELECT override_instruments n FROM event_song_settings').first()).n,1);
    await db.prepare('DROP TRIGGER fail_settings').run();
    assert.deepEqual((await db.prepare('PRAGMA foreign_key_check').all()).results,[]);
  } finally {await mf.dispose();}
});
