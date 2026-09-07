import assert from 'node:assert/strict';
import test from 'node:test';
import './event-details.test.mjs';
import { canCompleteEvent, normalizeSongOutcomes } from '../lib/event-completion.ts';

test('el cierre exige exactamente las alabanzas del programa', () => {
  const valid = normalizeSongOutcomes([
    { eventSongId: 11, status: 'performed' },
    { eventSongId: 12, status: 'skipped' },
  ], new Set([11, 12]));
  assert.deepEqual(valid, { records: [
    { eventSongId: 11, status: 'performed' },
    { eventSongId: 12, status: 'skipped' },
  ] });
  assert.match(normalizeSongOutcomes([{ eventSongId: 11, status: 'performed' }], new Set([11, 12])).error, /todas/i);
});

test('el cierre rechaza duplicados, estados inválidos y alabanzas externas', () => {
  assert.match(normalizeSongOutcomes([
    { eventSongId: 11, status: 'performed' },
    { eventSongId: 11, status: 'skipped' },
  ], new Set([11])).error, /más de una vez/i);
  assert.match(normalizeSongOutcomes([{ eventSongId: 11, status: 'otro' }], new Set([11])).error, /no permitido/i);
  assert.match(normalizeSongOutcomes([{ eventSongId: 99, status: 'performed' }], new Set([11])).error, /no pertenece/i);
});

test('el repertorio finaliza con las alabanzas confirmadas, sin depender de la asistencia', () => {
  assert.deepEqual(canCompleteEvent(['performed', 'skipped']), { ok: true });
  assert.match(canCompleteEvent(['pending']).error, /alabanzas/i);
  assert.match(canCompleteEvent([]).error, /alabanzas/i);
});
