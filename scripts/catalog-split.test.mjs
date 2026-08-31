import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogSplitBounds, clampCatalogSplit, defaultCatalogSplit } from '../lib/catalog-split.ts';

test('usa una proporción inicial adecuada para escritorio y tablet', () => {
  assert.equal(defaultCatalogSplit(1440), 31);
  assert.equal(defaultCatalogSplit(900), 34);
  assert.equal(defaultCatalogSplit(390), 31);
});

test('protege un ancho mínimo útil para listado y ficha', () => {
  const desktop = catalogSplitBounds(1200, 1440);
  assert.deepEqual(desktop, { min: 24, max: 42 });
  const tablet = catalogSplitBounds(824, 900);
  assert.equal(Math.round(tablet.min * 8.24), 250);
  assert.ok(tablet.max < 52);
});

test('impide que el divisor salga de sus límites seguros', () => {
  assert.equal(clampCatalogSplit(5, 1200, 1440), 24);
  assert.equal(clampCatalogSplit(80, 1200, 1440), 42);
  assert.equal(clampCatalogSplit(38, 1200, 1440), 38);
  assert.equal(clampCatalogSplit(48, 824, 900), 48);
});
