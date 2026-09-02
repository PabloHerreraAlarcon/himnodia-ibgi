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

test('maneja fechas normales de culto a mediodía local', () => {
  assert.equal(repertoireEventDateKey('2026-05-10T14:00:00.000Z'), '2026-05-10');
  assert.equal(repertoireEventDateKey(new Date('2026-10-18T14:30:00.000Z')), '2026-10-18');
});

test('maneja cambio de día UTC / Chile en madrugada', () => {
  // 01:00 UTC en invierno chileno (UTC-4) corresponde a 21:00 del día anterior
  assert.equal(repertoireEventDateKey('2026-06-15T01:00:00.000Z'), '2026-06-14');
  // 03:59 UTC en invierno chileno (UTC-4) corresponde a 23:59 del día anterior
  assert.equal(repertoireEventDateKey('2026-06-15T03:59:59.000Z'), '2026-06-14');
  // 04:00 UTC en invierno chileno (UTC-4) corresponde a 00:00 del mismo día
  assert.equal(repertoireEventDateKey('2026-06-15T04:00:00.000Z'), '2026-06-15');
});

test('maneja horario de verano (UTC-3) e invierno (UTC-4) en Santiago', () => {
  // Enero: horario de verano (UTC-3). 02:30 UTC es 23:30 del día anterior
  assert.equal(repertoireEventDateKey('2026-01-15T02:30:00.000Z'), '2026-01-14');
  // Enero: 03:00 UTC es 00:00 del mismo día
  assert.equal(repertoireEventDateKey('2026-01-15T03:00:00.000Z'), '2026-01-15');
  // Julio: horario estándar/invierno (UTC-4). 03:30 UTC es 23:30 del día anterior
  assert.equal(repertoireEventDateKey('2026-07-15T03:30:00.000Z'), '2026-07-14');
  // Julio: 04:00 UTC es 00:00 del mismo día
  assert.equal(repertoireEventDateKey('2026-07-15T04:00:00.000Z'), '2026-07-15');
});

test('maneja transición de fin de año y comienzo de año entre UTC y Chile', () => {
  // 1 de enero 01:00 UTC es 31 de diciembre 22:00 del año anterior en Santiago (UTC-3)
  assert.equal(repertoireEventDateKey('2026-01-01T01:00:00.000Z'), '2025-12-31');
  // 1 de enero 03:00 UTC es 1 de enero 00:00 en Santiago (UTC-3)
  assert.equal(repertoireEventDateKey('2026-01-01T03:00:00.000Z'), '2026-01-01');
  // 31 de diciembre 23:00 UTC es 31 de diciembre 20:00 en Santiago (UTC-3)
  assert.equal(repertoireEventDateKey('2026-12-31T23:00:00.000Z'), '2026-12-31');
});

test('el formateador reutilizado mantiene el contrato estricto YYYY-MM-DD en múltiples llamadas consecutivas', () => {
  const dates = [
    '2025-12-21T14:00:00.000Z',
    '2026-03-08T14:00:00.000Z',
    '2026-05-03T14:00:00.000Z',
    '2026-05-10T14:00:00.000Z',
    '2026-08-30T14:00:00.000Z',
  ];
  for (const date of dates) {
    const key = repertoireEventDateKey(date);
    assert.match(key, /^\d{4}-\d{2}-\d{2}$/);
  }
});
