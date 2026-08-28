import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('la portada entrega el índice liviano y solo una ficha completa', () => {
  const page = read('app/page.tsx');
  assert.match(page, /summary:true/);
  assert.match(page, /limit:initialCatalogSize/);
  assert.match(page, /includeSelectedDetail:true/);
  assert.match(page, /selectedId:/);
});

test('la biblioteca carga fichas a demanda sin repetir ni dejar solicitudes obsoletas', () => {
  const client = read('app/library-client.tsx');
  assert.match(client, /\/api\/songs\?view=summary/);
  assert.match(client, /\/api\/songs\?detail=/);
  assert.match(client, /detailCacheSize = 24/);
  assert.match(client, /detailRequestRef\.current\?\.controller\.abort\(\)/);
  assert.match(client, /detail-loading-status/);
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
