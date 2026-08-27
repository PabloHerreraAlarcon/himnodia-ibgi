import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('la portada limita la carga inicial y conserva la selección solicitada', () => {
  const page = read('app/page.tsx');
  assert.match(page, /initialCatalogSize=20/);
  assert.match(page, /limit:initialCatalogSize/);
  assert.match(page, /selectedId:/);
});

test('la biblioteca completa el índice con resúmenes y carga una ficha a demanda', () => {
  const client = read('app/library-client.tsx');
  assert.match(client, /\/api\/songs\?view=summary/);
  assert.match(client, /\/api\/songs\?detail=/);
  assert.match(client, /detailLoaded/);
});

test('la API valida el detalle y no permite cachear información privada', () => {
  const route = read('app/api/songs/route.ts');
  assert.match(route, /Number\.isInteger\(detailId\)/);
  assert.match(route, /private, no-store/);
});

test('la sincronización editorial mantiene un conjunto cerrado de campos', () => {
  const sync = read('scripts/build-catalog-metadata-sync.mjs');
  const fieldsBlock = sync.match(/const fields = \[([\s\S]*?)\];/)?.[1] ?? '';
  assert.notEqual(fieldsBlock, '');
  for (const forbidden of ['lyrics', 'published', 'archived_at', 'deleted_at']) {
    assert.doesNotMatch(fieldsBlock, new RegExp(`['\"]${forbidden}['\"]`, 'i'));
  }
  assert.match(sync, /PRAGMA integrity_check/);
  assert.match(sync, /conflicts/);
});
