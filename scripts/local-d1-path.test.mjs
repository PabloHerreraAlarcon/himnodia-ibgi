import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { resolveLocalD1Path } from './local-d1-path.mjs';

function workspace() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'himnodia-d1-'));
}

test('acepta una base SQLite indicada explícitamente', t => {
  const root = workspace();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const database = path.join(root, 'catalog.sqlite');
  fs.writeFileSync(database, '');
  assert.equal(resolveLocalD1Path(['--database', database], root), database);
});

test('rechaza una selección local ambigua', t => {
  const root = workspace();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const directory = path.join(root, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'one.sqlite'), '');
  fs.writeFileSync(path.join(directory, 'two.sqlite'), '');
  assert.throws(() => resolveLocalD1Path([], root), /varias bases SQLite/);
});

test('rechaza una ruta explícita inexistente', t => {
  const root = workspace();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.throws(() => resolveLocalD1Path(['--database', 'missing.sqlite'], root), /no existe/);
});
