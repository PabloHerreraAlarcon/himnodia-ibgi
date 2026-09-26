import assert from 'node:assert/strict';
import test from 'node:test';
import { generationIssues, checkGeneration } from './check-migration-generation.mjs';

test('generación: acepta inventario concordante', () => {
  assert.deepEqual(generationIssues(['0000_base.sql'], [{tag:'0000_base'}]), []);
});
test('generación: bloquea SQL no registrado, entradas huérfanas y duplicadas', () => {
  assert.equal(generationIssues(['0000_base.sql','0001_next.sql'], [{tag:'0000_base'}]).length, 1);
  assert.equal(generationIssues([], [{tag:'0000_base'}]).length, 1);
  assert.ok(generationIssues(['0000_base.sql'], [{tag:'0000_base'},{tag:'0000_base'}]).some(issue => issue.includes('duplicadas')));
});
test('generación actual: seis SQL pendientes de reconciliar, sin alterar metadatos', () => {
  const issues = checkGeneration();
  assert.equal(issues.length, 6);
  assert.ok(issues.every(issue => issue.startsWith('SQL fuera del diario:')));
});
