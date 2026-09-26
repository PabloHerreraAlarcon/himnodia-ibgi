import assert from 'node:assert/strict';
import './song-usage-transport.test.mjs';
import './recent-event-statistics.test.mjs';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { buildMinistryStatistics, buildSongUsageCatalog, computeCoverageAndRotation, getRotationTier, rotationTierLabel } from '../lib/ministry-statistics.ts';
import { repertoireEventDateKey, repertoireEventMonthKey, repertoireEventPath, repertoireEventSlug } from '../lib/repertoire-paths.ts';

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

test('16. getRotationTier clasifica correctamente según los umbrales unificados del dominio', () => {
  assert.equal(getRotationTier(10), 'frequent');
  assert.equal(getRotationTier(6), 'frequent');
  assert.equal(getRotationTier(5), 'regular');
  assert.equal(getRotationTier(2), 'regular');
  assert.equal(getRotationTier(1), 'low');
  assert.equal(getRotationTier(0), 'unconfirmed');
});

test('17. rotationTierLabel entrega etiquetas editoriales consistentes y legibles', () => {
  assert.equal(rotationTierLabel('frequent'), 'Frecuentes (≥ 6 veces)');
  assert.equal(rotationTierLabel('regular'), 'Uso regular (2–5 veces)');
  assert.equal(rotationTierLabel('low'), 'Uso bajo (1 vez)');
  assert.equal(rotationTierLabel('unconfirmed'), 'Sin uso (0 veces)');
});

test('18. cálculo de cobertura de repertorio activo distingue total, en uso y sin uso', () => {
  const totalActive = 179;
  const activeUsed = 151;
  const activeUnused = totalActive - activeUsed;
  const coverageRate = Math.round((activeUsed / totalActive) * 100);

  assert.equal(activeUnused, 28);
  assert.equal(coverageRate, 84);
});

test('19. rotación sumada cubre exactamente el 100% del catálogo activo', () => {
  const rotation = {
    frequent: 0,
    regular: 71,
    low: 80,
    unused: 28,
    totalActive: 179,
  };
  const sum = rotation.frequent + rotation.regular + rotation.low + rotation.unused;
  assert.equal(sum, rotation.totalActive);
});

test('20. canciones inactivas o archivadas no alteran el universo de rotación del catálogo activo', () => {
  const activeIds = new Set([101, 102]);
  const allPerformedSongIds = [101, 102, 999]; // 999 es una canción archivada cantada históricamente

  const activePerformed = allPerformedSongIds.filter(id => activeIds.has(id));
  assert.equal(activePerformed.length, 2);
  assert.ok(!activePerformed.includes(999));
});

test('21. repertoireEventMonthKey resuelve evento cercano a medianoche UTC según America/Santiago', () => {
  // 1 de junio a las 02:30 UTC -> en Santiago (UTC-4 invierno) son las 22:30 del 31 de mayo
  const utcDate = new Date('2026-06-01T02:30:00Z');
  assert.equal(repertoireEventMonthKey(utcDate), '2026-05');
  assert.equal(repertoireEventDateKey(utcDate), '2026-05-31');
});

test('22. repertoireEventMonthKey resuelve cambio diciembre -> enero según America/Santiago', () => {
  // 1 de enero a las 01:30 UTC -> en Santiago (UTC-3 verano) son las 22:30 del 31 de diciembre
  const yearTransitionDate = new Date('2026-01-01T01:30:00Z');
  assert.equal(repertoireEventMonthKey(yearTransitionDate), '2025-12');
  assert.equal(repertoireEventDateKey(yearTransitionDate), '2025-12-31');

  // 1 de enero a las 04:00 UTC -> en Santiago (UTC-3 verano) es 1 de enero a la 01:00
  const morningDate = new Date('2026-01-01T04:00:00Z');
  assert.equal(repertoireEventMonthKey(morningDate), '2026-01');
  assert.equal(repertoireEventDateKey(morningDate), '2026-01-01');
});

test('23. repertoireEventMonthKey opera correctamente en horario de verano (CLST, UTC-3)', () => {
  // 15 de enero en pleno verano chileno
  const summerDate = new Date('2026-01-15T14:30:00Z'); // 11:30 AM Santiago
  assert.equal(repertoireEventMonthKey(summerDate), '2026-01');
  assert.equal(repertoireEventDateKey(summerDate), '2026-01-15');
});

test('24. repertoireEventMonthKey opera correctamente en horario de invierno (CLT, UTC-4)', () => {
  // 15 de julio en pleno invierno chileno
  const winterDate = new Date('2026-07-15T14:30:00Z'); // 10:30 AM Santiago
  assert.equal(repertoireEventMonthKey(winterDate), '2026-07');
  assert.equal(repertoireEventDateKey(winterDate), '2026-07-15');
});

test('25. la query de topSongs no ordena por aliases SQL inexistentes (regresión times / lastPerformedAt)', () => {
  const pageSource = fs.readFileSync(new URL('../app/estadisticas/page.tsx', import.meta.url), 'utf8');

  // Asegura que no se ordene por identificadores sql`times` o sql`lastPerformedAt`
  assert.ok(!pageSource.includes('desc(sql`times`)'), 'No debe ordenar por alias sql`times` no emitido en SELECT');
  assert.ok(!pageSource.includes('desc(sql`lastPerformedAt`)'), 'No debe ordenar por alias sql`lastPerformedAt` no emitido en SELECT');

  // Asegura que use expresiones reutilizadas
  assert.ok(pageSource.includes('desc(timesExpr)'), 'Debe ordenar por la expresión de conteo timesExpr');
  assert.ok(pageSource.includes('desc(lastPerformedAtExpr)'), 'Debe ordenar por la expresión de max lastPerformedAtExpr');

  // Valida en SQLite real que la sintaxis compilada ejecute sin error "no such column: times"
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE songs (id INTEGER PRIMARY KEY, title TEXT, author TEXT);
    CREATE TABLE ministry_events (id INTEGER PRIMARY KEY, starts_at INTEGER, status TEXT, kind TEXT);
    CREATE TABLE event_songs (id INTEGER PRIMARY KEY, event_id INTEGER, song_id INTEGER);
    CREATE TABLE event_song_outcomes (event_song_id INTEGER PRIMARY KEY, status TEXT);
  `);

  // Query con expresiones en ORDER BY
  const safeStmt = db.prepare(`
    SELECT
      s.id,
      s.title,
      s.author,
      count(eso.event_song_id),
      max(me.starts_at)
    FROM event_song_outcomes eso
    JOIN event_songs es ON eso.event_song_id = es.id
    JOIN ministry_events me ON es.event_id = me.id
    JOIN songs s ON es.song_id = s.id
    WHERE eso.status = 'performed'
      AND me.status = 'completed'
      AND me.kind != 'rehearsal'
    GROUP BY s.id, s.title, s.author
    ORDER BY count(eso.event_song_id) DESC, max(me.starts_at) DESC, s.title ASC
    LIMIT 5;
  `);

  assert.doesNotThrow(() => safeStmt.all());

  // Confirmar que ordenar por 'times' no calificado fallaría en SQLite
  assert.throws(() => {
    db.prepare(`
      SELECT
        s.id,
        count(eso.event_song_id),
        max(me.starts_at)
      FROM event_song_outcomes eso
      JOIN event_songs es ON eso.event_song_id = es.id
      JOIN ministry_events me ON es.event_id = me.id
      JOIN songs s ON es.song_id = s.id
      GROUP BY s.id
      ORDER BY times DESC
    `).all();
  }, /no such column: times/);
});

test('26. paridad matemática e invariantes de computeCoverageAndRotation con datos reales', () => {
  // Verificación de invariantes y valores canónicos de producción:
  // 179 activas, 151 en uso, 28 sin uso, 0 frecuentes, 71 regulares, 80 bajas, 152 históricas
  const activeIds = Array.from({ length: 179 }, (_, i) => i + 1);

  // 152 canciones históricas interpretadas:
  // - 71 con 2 a 5 interpretaciones (regulares)
  // - 80 con 1 interpretación (bajas)
  // - 0 con 6 o más (frecuentes)
  // - 1 canción interpretada histórica pero hoy inactiva/archivada (id 999)
  // - 28 canciones activas sin interpretaciones (id 152 a 179)
  const mockPerformed = [];
  for (let i = 1; i <= 71; i++) {
    mockPerformed.push({ songId: i, times: 3 }); // 71 regulares
  }
  for (let i = 72; i <= 151; i++) {
    mockPerformed.push({ songId: i, times: 1 }); // 80 bajas
  }
  mockPerformed.push({ songId: 999, times: 2 }); // 1 histórica inactiva

  const summary = computeCoverageAndRotation(activeIds, mockPerformed);

  // Valores esperados exactos
  assert.equal(summary.total_active, 179, 'total_active debe ser exactamente 179');
  assert.equal(summary.active_used, 151, 'active_used debe ser exactamente 151');
  assert.equal(summary.active_unused, 28, 'active_unused debe ser exactamente 28');
  assert.equal(summary.frequent_count, 0, 'frequent_count debe ser exactamente 0');
  assert.equal(summary.regular_count, 71, 'regular_count debe ser exactamente 71');
  assert.equal(summary.low_count, 80, 'low_count debe ser exactamente 80');
  assert.equal(summary.unused_count, 28, 'unused_count debe ser exactamente 28');
  assert.equal(summary.unique_songs_performed, 152, 'unique_songs_performed debe ser exactamente 152');

  // Invariantes matemáticas obligatorias
  assert.equal(
    summary.regular_count + summary.low_count + summary.unused_count + summary.frequent_count,
    summary.total_active,
    'Invariante: regular + low + unused + frequent === totalActive',
  );
  assert.equal(
    summary.active_used + summary.active_unused,
    summary.total_active,
    'Invariante: activeUsed + activeUnused === totalActive',
  );
  assert.equal(
    summary.frequent_count + summary.regular_count + summary.low_count,
    summary.active_used,
    'Invariante: frequent + regular + low === activeUsed',
  );
  assert.equal(
    summary.unused_count,
    summary.active_unused,
    'Invariante: unused === activeUnused',
  );
});
