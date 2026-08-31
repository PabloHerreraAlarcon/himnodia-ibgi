import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesSearchText, normalizeSearchText } from '../lib/search.ts';

test('normaliza tildes, mayúsculas y espacios de una búsqueda', () => {
  assert.equal(normalizeSearchText('  SÓLO   en DÍOS  '), 'solo en dios');
});

test('encuentra un himno aunque la consulta omita las tildes', () => {
  assert.equal(matchesSearchText('solo', ['Sólo en Dios']), true);
  assert.equal(matchesSearchText('gloriosa manana', ['Cuán gloriosa será la mañana']), true);
});

test('busca indistintamente en título, autor y otros campos permitidos', () => {
  assert.equal(matchesSearchText('sepulveda', ['Bendito Jesús', 'Jairo Sepúlveda']), true);
  assert.equal(matchesSearchText('esperanza', ['Contempla a Dios', 'Esperanza en Cristo']), true);
  assert.equal(matchesSearchText('otro himno', ['Sólo en Dios']), false);
});
