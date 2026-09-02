import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMinistryStatistics, buildSongUsageCatalog } from '../lib/ministry-statistics.ts';
import { repertoireEventDateKey, repertoireEventPath, repertoireEventSlug } from '../lib/repertoire-paths.ts';

// Datos de prueba representativos
const mockCatalog = [
  { songId: 101, title: 'Alabanza A', author: 'Autor Uno', category: 'hymn', theme: 'Gracia' },
  { songId: 102, title: 'Alabanza B', author: 'Autor Dos', category: 'worship', theme: 'Adoración' },
  { songId: 103, title: 'Alabanza C', author: 'Autor Tres', category: 'praise', theme: 'Gratitud' },
];

const mockEvents = [
  { id: 1, title: 'Culto 1', startsAt: new Date('2026-05-10T14:00:00Z'), status: 'completed', isHistoricalRecord: 1 },
  { id: 2, title: 'Culto 2', startsAt: new Date('2026-06-14T14:00:00Z'), status: 'completed', isHistoricalRecord: 0 },
  { id: 3, title: 'Conferencia', startsAt: new Date('2026-07-20T14:00:00Z'), status: 'published', isHistoricalRecord: 0 },
];

const mockUsageEntries = [
  {
    eventSongId: 201,
    eventId: 1,
    eventTitle: 'Culto 1',
    eventKind: 'service',
    eventStartsAt: new Date('2026-05-10T14:00:00Z'),
    eventStatus: 'completed',
    songId: 101,
    outcome: 'performed',
  },
  {
    eventSongId: 202,
    eventId: 2,
    eventTitle: 'Culto 2',
    eventKind: 'service',
    eventStartsAt: new Date('2026-06-14T14:00:00Z'),
    eventStatus: 'completed',
    songId: 101,
    outcome: 'performed',
  },
  {
    eventSongId: 203,
    eventId: 2,
    eventTitle: 'Culto 2',
    eventKind: 'service',
    eventStartsAt: new Date('2026-06-14T14:00:00Z'),
    eventStatus: 'completed',
    songId: 102,
    outcome: 'skipped',
  },
  {
    eventSongId: 204,
    eventId: 3,
    eventTitle: 'Conferencia',
    eventKind: 'conference',
    eventStartsAt: new Date('2026-07-20T14:00:00Z'),
    eventStatus: 'published',
    songId: 102,
    outcome: null,
  },
];

const mockAttendance = [
  { eventId: 1, userId: 'u1', name: 'Ana', status: 'present' },
  { eventId: 1, userId: 'u2', name: 'Benjamín', status: 'absent' },
  { eventId: 2, userId: 'u1', name: 'Ana', status: 'late' },
  { eventId: 2, userId: 'u2', name: 'Benjamín', status: 'excused' },
];

const mockSongRows = [
  { eventId: 1, songId: 101, title: 'Alabanza A', status: 'performed' },
  { eventId: 2, songId: 101, title: 'Alabanza A', status: 'performed' },
  { eventId: 2, songId: 102, title: 'Alabanza B', status: 'skipped' },
];

test('1. vista songs procesa catálogo de uso sin requerir asistencia de equipo', () => {
  // La función de catálogo de uso no debe requerir ni tocar asistencia
  const catalog = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  assert.equal(catalog.length, 3);
  assert.equal(catalog[0].songId, 101);
  assert.equal(catalog[0].performed, 2);
});

test('2. vista songs procesa catálogo sin requerir datos de resumen de actividades', () => {
  // Solo se necesita catalogRows y usageRows
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const song101 = usage.find(s => s.songId === 101);
  assert.ok(song101);
  assert.equal(song101.scheduled, 2);
  assert.equal(song101.performed, 2);
});

test('3. vista team no requiere construir song usage catalog', () => {
  // Team solo necesita eventos y asistencia, pasando canciones vacías
  const stats = buildMinistryStatistics(mockEvents, mockAttendance, []);
  assert.equal(stats.members.length, 2);
  assert.equal(stats.members[0].userId, 'u1');
  assert.equal(stats.members[0].present, 1);
  assert.equal(stats.members[0].late, 1);
  assert.equal(stats.songs.length, 0); // No requiere canciones detalladas
});

test('4. vista events no requiere construir song usage catalog', () => {
  // Events solo necesita recentEvents de buildMinistryStatistics
  const stats = buildMinistryStatistics(mockEvents, mockAttendance, mockSongRows);
  assert.equal(stats.recentEvents.length, 3);
  assert.equal(stats.recentEvents[0].id, 3); // Más reciente primero
});

test('5. estadísticas por canción conservan resultados exactos', () => {
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const song101 = usage.find(s => s.songId === 101);
  assert.equal(song101.performed, 2);
  assert.equal(song101.scheduled, 2);
  assert.equal(song101.skipped, 0);

  const song102 = usage.find(s => s.songId === 102);
  assert.equal(song102.performed, 0);
  assert.equal(song102.scheduled, 2);
  assert.equal(song102.skipped, 1);
});

test('6. firstPerformedAt correcto en catálogo de uso', () => {
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const song101 = usage.find(s => s.songId === 101);
  assert.equal(song101.firstPerformedAt?.toISOString(), '2026-05-10T14:00:00.000Z');
});

test('7. lastPerformedAt correcto en catálogo de uso', () => {
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const song101 = usage.find(s => s.songId === 101);
  assert.equal(song101.lastPerformedAt?.toISOString(), '2026-06-14T14:00:00.000Z');
});

test('8. usageCount (scheduled y performed) correcto', () => {
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const song103 = usage.find(s => s.songId === 103);
  assert.equal(song103.scheduled, 0);
  assert.equal(song103.performed, 0);
  assert.equal(song103.firstPerformedAt, null);
  assert.equal(song103.lastPerformedAt, null);
});

test('9. timeline conserva orden descendente y estado de actividades', () => {
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const song101 = usage.find(s => s.songId === 101);
  assert.equal(song101.timeline.length, 2);
  // El más reciente (2026-06-14) primero
  assert.equal(song101.timeline[0].eventId, 2);
  assert.equal(song101.timeline[0].status, 'performed');
  // El más antiguo (2026-05-10) segundo
  assert.equal(song101.timeline[1].eventId, 1);
  assert.equal(song101.timeline[1].status, 'performed');
});

test('10. la lista de catálogo preserva todas las canciones activas sin omitir ni duplicar', () => {
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  const ids = usage.map(s => s.songId);
  assert.deepEqual(new Set(ids).size, mockCatalog.length);
  assert.ok(ids.includes(101));
  assert.ok(ids.includes(102));
  assert.ok(ids.includes(103));
});

test('11. repertoireEventPath mantiene fecha Chile correcta al generar enlaces de timeline', () => {
  const path = repertoireEventPath({ id: 53, startsAt: '2025-12-21T14:00:00Z' });
  assert.equal(path, '/repertorio/2025-12-21-53');
});

test('12. Intl formatter reutilizado produce resultados idénticos en llamadas repetitivas', () => {
  const date = new Date('2026-05-10T14:00:00Z');
  const key1 = repertoireEventDateKey(date);
  const key2 = repertoireEventDateKey(date);
  const key3 = repertoireEventDateKey(date);
  assert.equal(key1, '2026-05-10');
  assert.equal(key2, '2026-05-10');
  assert.equal(key3, '2026-05-10');
});

test('13. eventos históricos y operativos se tratan según la semántica estadística existente', () => {
  // Los eventos completados tanto históricos como operativos contribuyen a las estadísticas
  const stats = buildMinistryStatistics(mockEvents, mockAttendance, mockSongRows);
  assert.equal(stats.totalEvents, 3);
  assert.equal(stats.totalPerformances, 2);
});

test('14. la optimización de estadísticas no altera contratos de designaciones', () => {
  // Las estructuras estadísticas son independientes de las tablas de asignación
  const usage = buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  assert.ok(!('assignments' in usage[0]));
});

test('15. solo realiza lecturas y agregaciones en memoria sin escribir', () => {
  // buildSongUsageCatalog y buildMinistryStatistics son funciones puras
  const beforeJson = JSON.stringify(mockCatalog);
  buildSongUsageCatalog(mockCatalog, mockUsageEntries);
  assert.equal(JSON.stringify(mockCatalog), beforeJson);
});
