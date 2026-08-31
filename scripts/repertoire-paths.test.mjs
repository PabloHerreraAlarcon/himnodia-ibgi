import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseRepertoireEventId,
  repertoireEventDateKey,
  repertoireEventPath,
  repertoireEventSlug,
} from '../lib/repertoire-paths.ts';

test('genera rutas legibles por fecha sin perder un identificador único', () => {
  const event = { id: 12, startsAt: '2026-08-30T15:00:00.000Z' };
  assert.equal(repertoireEventSlug(event), '2026-08-30-12');
  assert.equal(repertoireEventPath(event), '/repertorio/2026-08-30-12');
  assert.equal(repertoireEventPath(event, true), '/repertorio/2026-08-30-12/ver');
});

test('interpreta rutas nuevas y enlaces numéricos antiguos', () => {
  assert.equal(parseRepertoireEventId('2026-08-30-12'), 12);
  assert.equal(parseRepertoireEventId('12'), 12);
  assert.equal(parseRepertoireEventId('2026-08-30'), null);
  assert.equal(parseRepertoireEventId('fecha-12'), null);
});

test('calcula la fecha del culto en la zona horaria de Santiago', () => {
  assert.equal(repertoireEventDateKey('2026-08-30T02:30:00.000Z'), '2026-08-29');
});
