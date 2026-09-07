import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMinistryStatistics, buildSongUsageCatalog } from '../lib/ministry-statistics.ts';

test('las estadísticas consideran solo resultados confirmados', () => {
  const events = [
    { id: 1, title: 'Culto 1', startsAt: new Date('2026-08-01T12:00:00Z') },
    { id: 2, title: 'Culto 2', startsAt: new Date('2026-08-08T12:00:00Z') },
  ];
  const result = buildMinistryStatistics(events, [
    { eventId: 1, userId: 'a', name: 'Ana', status: 'present' },
    { eventId: 2, userId: 'a', name: 'Ana', status: 'late' },
    { eventId: 1, userId: 'b', name: 'Benjamín', status: 'absent' },
    { eventId: 2, userId: 'b', name: 'Benjamín', status: 'excused' },
  ], [
    { eventId: 1, songId: 10, title: 'Alabanza A', status: 'performed' },
    { eventId: 2, songId: 10, title: 'Alabanza A', status: 'performed' },
    { eventId: 2, songId: 11, title: 'Alabanza B', status: 'skipped' },
  ]);
  assert.equal(result.attendanceRate, 67);
  assert.equal(result.uniqueSongs, 1);
  assert.equal(result.totalPerformances, 2);
  assert.equal(result.songs[0].times, 2);
  assert.equal(result.members[1].excused, 1);
});

test('el panel vacío no inventa porcentajes', () => {
  const result = buildMinistryStatistics([], [], []);
  assert.equal(result.totalEvents, 0);
  assert.equal(result.attendanceRate, null);
  assert.deepEqual(result.songs, []);
  assert.deepEqual(result.members, []);
});

test('la trazabilidad distingue programada, interpretada y omitida', () => {
  const result = buildSongUsageCatalog([
    { songId: 1, title: 'Alabanza A', author: 'Autor A', category: 'hymn', theme: 'Gracia' },
    { songId: 2, title: 'Alabanza B', author: 'Autor B', category: 'worship', theme: null },
  ], [
    { eventSongId: 10, eventId: 1, eventTitle: 'Culto 1', eventKind: 'service', eventStartsAt: new Date('2026-06-01T12:00:00Z'), eventStatus: 'completed', songId: 1, outcome: 'performed' },
    { eventSongId: 11, eventId: 2, eventTitle: 'Culto 2', eventKind: 'service', eventStartsAt: new Date('2026-07-01T12:00:00Z'), eventStatus: 'completed', songId: 1, outcome: 'skipped' },
    { eventSongId: 12, eventId: 3, eventTitle: 'Conferencia', eventKind: 'conference', eventStartsAt: new Date('2026-09-01T12:00:00Z'), eventStatus: 'published', songId: 1, outcome: null },
  ]);
  assert.equal(result.length, 2);
  assert.equal(result[0].scheduled, 3);
  assert.equal(result[0].performed, 1);
  assert.equal(result[0].skipped, 1);
  assert.deepEqual(result[0].timeline.map(item => item.status), ['planned', 'skipped', 'performed']);
  assert.equal(result[1].performed, 0);
  assert.equal(result[1].lastPerformedAt, null);
});
import { EVENT_KINDS, REPERTOIRE_EVENT_KINDS, eventKindLabel } from '../lib/event-kinds.ts';

test('actividades especiales mantienen categoría propia e interpretaciones confirmadas', () => {
  assert.deepEqual(EVENT_KINDS, ['service', 'conference', 'rehearsal', 'special']);
  assert.equal(eventKindLabel('special'), 'Actividad especial');
  assert.equal(REPERTOIRE_EVENT_KINDS.includes('special'), true);
  assert.equal(REPERTOIRE_EVENT_KINDS.includes('rehearsal'), false);
  const result = buildSongUsageCatalog([{songId:1,title:'Alabanza',author:'',category:'hymn',theme:null}], [
    {eventSongId:1,eventId:1,eventTitle:'Aniversario IBGI',eventKind:'special',eventStartsAt:new Date('2026-09-01T14:00:00Z'),eventStatus:'completed',songId:1,outcome:'performed'},
    {eventSongId:2,eventId:2,eventTitle:'Encuentro',eventKind:'special',eventStartsAt:new Date('2026-09-02T14:00:00Z'),eventStatus:'published',songId:1,outcome:'performed'},
  ]);
  assert.equal(result[0].scheduled, 2);
  assert.equal(result[0].performed, 1);
  assert(result[0].timeline.every(item => item.eventKind === 'special'));
});
