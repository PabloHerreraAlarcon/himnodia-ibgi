import assert from 'node:assert/strict';
import './hymn-editor-save.test.mjs';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { songWriteGuard } from '../lib/song-write-guard.ts';

test('el formulario distingue guardado confirmado de limpieza pendiente antes de redirigir', () => {
  const form=readFileSync(new URL('../app/hymnos/nuevo/hymn-form.tsx',import.meta.url),'utf8');
  assert.match(form,/if\(result.cleanupPending===true\).*setSavedWithCleanup\(destination\);return;/);
  assert.ok(form.indexOf('if(result.cleanupPending===true)')<form.indexOf('window.location.assign(destination)'));
  assert.match(form,/if\(savedWithCleanup\)return/);
  assert.match(form,/No necesitas volver a guardar/);
  assert.match(form,/href=\{savedWithCleanup\}/);
});

test('todas las mutaciones relacionadas del PATCH están condicionadas a la revisión ganadora', () => {
  const route=readFileSync(new URL('../app/api/songs/[id]/route.ts',import.meta.url),'utf8');
  const batch=route.slice(route.indexOf('const statements=['),route.indexOf('const results=await env.DB.batch'));
  assert.equal((batch.match(/env.DB.prepare/g)||[]).length,1);
  assert.match(batch,/AND edit_token=\?/);
  assert.equal((batch.match(/guarded.prepare/g)||[]).length,13);
  assert.equal((batch.match(/\/\* song-write \*\//g)||[]).length,13);
  assert.ok(route.indexOf('revision !== editToken')<route.indexOf('await env.FILES.put'));
  assert.ok(route.indexOf('results[0].meta.changes !== 1')<route.indexOf('await finalizeEmptyCleanupJob'));
  assert.throws(()=>songWriteGuard({},1,'test').prepare('DELETE FROM resources'),/Missing song write guard/);
  const page=readFileSync(new URL('../app/hymnos/[id]/editar/page.tsx',import.meta.url),'utf8');
  assert.ok(page.indexOf('SELECT edit_token')<page.indexOf('const hymn='));
  const form=readFileSync(new URL('../app/hymnos/nuevo/hymn-form.tsx',import.meta.url),'utf8');
  assert.match(form,/data.set\('revision',initialSong.revision\)/);
  assert.ok(form.indexOf('if(!response.ok)throw')<form.indexOf('dirtyRef.current=false',form.indexOf('const response=await fetch')));
});

test('el editor excluye vídeos del conjunto que puede reemplazar o limpiar', () => {
  const route = readFileSync(new URL('../app/api/songs/[id]/route.ts', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../app/hymnos/[id]/editar/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /hymnResources.filter\(resource=>resource.kind!=='video'\)/);
  assert.match(route, /from\(resources\).where\(and\(eq\(resources.songId,id\),ne\(resources.kind,'video'\)\)\).all\(\)/);
  assert.match(route, /const ownedIds=new Set\(existingRows.map/);
  assert.match(route, /existingRows.filter\(resource=>!retained.has\(resource.id\)&&resource.objectKey\)/);
});

test('omitir vídeos no elimina sus registros ni los añade a limpieza de archivos', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`CREATE TABLE resources(id INTEGER PRIMARY KEY,song_id INTEGER,kind TEXT,object_key TEXT,external_url TEXT);
    INSERT INTO resources VALUES
      (1,10,'video','legacy/video',NULL),(2,10,'video',NULL,'https://example.test/video'),
      (3,10,'chords','old/chords',NULL),(4,10,'audio','keep/audio',NULL),
      (5,20,'chords','other/song',NULL);`);
  const rows = db.prepare("SELECT * FROM resources WHERE song_id=? AND kind!='video'").all(10);
  const retained = new Set([4]);
  const removed = rows.filter(row => !retained.has(row.id));
  const cleanupKeys = removed.filter(row => row.object_key).map(row => row.object_key);
  for (const row of removed) db.prepare('DELETE FROM resources WHERE id=? AND song_id=?').run(row.id,10);
  assert.deepEqual(cleanupKeys,['old/chords']);
  assert.deepEqual(db.prepare('SELECT id FROM resources ORDER BY id').all().map(row => row.id),[1,2,4,5]);
  assert.equal(rows.some(row => row.id===1),false,'A video ID cannot be supplied as an editable resource');
});
import './song-create-recovery.test.mjs';
import './song-input-validation.test.mjs';
