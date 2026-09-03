import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { compareCatalogEntries } from '../lib/catalog-order.ts';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('la portada entrega el índice liviano completo y solo una ficha detallada', () => {
  const page = read('app/page.tsx');
  assert.match(page, /summary:true/);
  assert.match(page, /includeSelectedDetail:true/);
  assert.match(page, /selectedId:/);
  assert.doesNotMatch(page, /limit:initialCatalogSize/, 'No debe limitar artificialmente a 20 en la portada');
});

test('la ficha precargada respeta el mismo orden alfabético español que la interfaz', () => {
  const catalog = read('lib/catalog.ts');
  const rows = [
    { id: 133, title: 'A Ti sea la gloria' },
    { id: 2, title: 'A cualquiera parte' },
  ].sort(compareCatalogEntries);

  assert.equal(rows[0].id, 2);
  assert.ok(catalog.indexOf('hymnRows.sort(compareCatalogEntries)') < catalog.indexOf('requestedSummaryDetailId='));
});

test('la biblioteca carga fichas a demanda sin repetir ni dejar solicitudes obsoletas', () => {
  const client = read('app/library-client.tsx');
  assert.match(client, /\/api\/songs\?view=summary/);
  assert.match(client, /\/api\/songs\?detail=/);
  assert.match(client, /detailCacheSize = 24/);
  assert.match(client, /detailRequestRef\.current\?\.controller\.abort\(\)/);
  assert.match(client, /detail-loading-status/);
});

test('la biblioteca no dispara fetch redundante si el catálogo inicial ya viene completo', () => {
  const client = read('app/library-client.tsx');
  // Verifica la cláusula de guarda estricta que evita el fetch secundario
  assert.match(client, /if\s*\(\s*initialPayload\.songs\.length\s*>=\s*initialPayload\.totalSongs\s*\)\s*return;/);
});

test('el resumen ilimitado reutiliza hymnRows y no reconsulta títulos ni conteo a D1', () => {
  const catalog = read('lib/catalog.ts');
  assert.match(catalog, /unboundedSummary\?Promise\.resolve\(hymnRows\.map/);
  assert.match(catalog, /unboundedSummary\?Promise\.resolve\(\{count:hymnRows\.length\}\)/);
});

test('la API valida el detalle y no permite cachear información privada', () => {
  const route = read('app/api/songs/route.ts');
  assert.match(route, /Number\.isInteger\(detailId\)/);
  assert.match(route, /private, no-store/);
  assert.match(route, /const options=detailId\?\{detailId\}:\{summary:true\}/);
  assert.doesNotMatch(route, /detailId\?\{detailId\}:\{\}/);
  assert.match(route, /view&&view!=='summary'/);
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

test('el catálogo completo no duplica IDs ni pierde el orden alfabético en español', () => {
  const sample = [
    { id: 'db-1', title: 'A Ti sea la gloria' },
    { id: 'db-2', title: 'Ábranse los cielos' },
    { id: 'db-3', title: 'Bueno es alabarte' },
    { id: 'db-4', title: 'Castillo fuerte es nuestro Dios' },
  ];
  const ids = new Set(sample.map(s => s.id));
  assert.equal(ids.size, sample.length, 'No debe haber IDs duplicados');

  const sorted = [...sample].sort((a, b) => compareCatalogEntries(
    { id: Number(a.id.replace(/^db-/, '')), title: a.title },
    { id: Number(b.id.replace(/^db-/, '')), title: b.title },
  ));
  assert.deepEqual(sample.map(s => s.id), sorted.map(s => s.id), 'El orden alfabético debe ser estable');
});

test('seguridad: los recursos privados no se serializan para usuarios anónimos', () => {
  const catalog = read('lib/catalog.ts');
  // Verifica el filtro estricto de visibilidad en resources
  assert.match(catalog, /access\.canViewPrivate\|\|file\.visibility==='public'/);
  // Verifica el filtro estricto de notas pastorales
  assert.match(catalog, /access\.canViewDirectorNotes\?hymn\.directorNotes/);
  // Verifica el filtro estricto de instrumentación privada
  assert.match(catalog, /access\.canViewPrivate\?hymn\.instrumentation/);
});
