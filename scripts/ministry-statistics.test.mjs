import assert from 'node:assert/strict';
import test from 'node:test';
import { RECENT_EVENTS_LIMIT, buildMinistryStatistics, buildSongUsageCatalog } from '../lib/ministry-statistics.ts';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { TEAM_STATISTICS_SQL, teamMembersFromTotals } from '../lib/team-statistics.ts';
import { summarizeSongUsage } from '../lib/song-usage-summary.ts';

test('resumen de Alabanzas mantiene cifras sin mutar fechas y se memoriza por datos', () => {
  const dates=Object.freeze([new Date('2026-01-05'),new Date('2026-01-01'),new Date('2026-01-03')]);
  const rows=[{filteredPerformed:3,performed:3,performedDates:dates},{filteredPerformed:0,performed:0,performedDates:[]}];
  assert.deepEqual(summarizeSongUsage(rows),{totalPerformances:3,uniqueSongs:1,unconfirmed:1,averageInterval:2});
  assert.deepEqual(summarizeSongUsage([]),{totalPerformances:0,uniqueSongs:0,unconfirmed:0,averageInterval:null});
  assert.equal(dates[0].toISOString(),'2026-01-05T00:00:00.000Z');
  const source=readFileSync(new URL('../app/estadisticas/song-usage-explorer.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(source,/unpackSongUsage\(/);
  assert.doesNotMatch(source,/song.performedDates\s*\.sort/);
});

test('Equipo agregado conserva filtros y distingue justificados de ausencias', t => {
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  db.exec(`CREATE TABLE users(id TEXT,first_name TEXT,last_name TEXT);
    CREATE TABLE ministry_events(id INTEGER,status TEXT,kind TEXT);
    CREATE TABLE event_attendance(event_id INTEGER,user_id TEXT,status TEXT);
    INSERT INTO users VALUES('a','Ana','A'),('b','Beto','B'),('c','Caro','C');
    INSERT INTO ministry_events VALUES(1,'completed','service'),(2,'draft','service'),(3,'completed','rehearsal'),(4,'cancelled','service');
    INSERT INTO event_attendance VALUES(1,'a','present'),(1,'a','late'),(1,'a','absent'),(1,'a','excused'),(1,'a','pending'),
      (2,'a','present'),(3,'a','present'),(4,'a','present'),(1,'b','excused'),(1,'c','pending');`);
  db.exec('PRAGMA query_only=ON');
  const rows=teamMembersFromTotals(db.prepare(TEAM_STATISTICS_SQL).all());
  assert.equal(rows.length,2);
  assert.equal(rows[0].rate,67);assert.equal(rows[0].present,1);
  assert.equal(rows[0].late,1);assert.equal(rows[0].absent,1);assert.equal(rows[0].excused,1);
  assert.equal(rows[1].rate,null);
});

test('limitar Actividades conserva exactamente las seis tarjetas y no limita Equipo', () => {
  const events=Array.from({length:120},(_,index)=>({id:index+1,title:`Culto ${index+1}`,startsAt:new Date(Date.UTC(2025,0,index+1))}));
  const attendance=events.flatMap(event=>['present','late','absent','excused','pending'].map((status,index)=>({eventId:event.id,userId:String(index),name:`Miembro ${index}`,status})));
  const songs=events.flatMap(event=>['performed','skipped','pending'].map((status,index)=>({eventId:event.id,songId:index,title:`Himno ${index}`,status})));
  const full=buildMinistryStatistics(events,attendance,songs);
  const selected=[...events].sort((a,b)=>b.startsAt-a.startsAt).slice(0,RECENT_EVENTS_LIMIT);
  const ids=new Set(selected.map(event=>event.id));
  const limited=buildMinistryStatistics(selected,attendance.filter(row=>ids.has(row.eventId)),songs.filter(row=>ids.has(row.eventId)));
  assert.deepEqual(limited.recentEvents,full.recentEvents);
  assert.equal(limited.recentEvents.length,6);
  assert.equal(buildMinistryStatistics([],[],[]).recentEvents.length,0);
  const source=readFileSync(new URL('../app/estadisticas/page.tsx',import.meta.url),'utf8');
  assert.match(source,/view === 'events' \? eventQuery.limit\(RECENT_EVENTS_LIMIT\).all\(\) : Promise.resolve\(\[\]\)/);
  assert.match(source,/view === 'team' \? db.all<TeamTotals>\(sql.raw\(TEAM_STATISTICS_SQL\)\)/);
});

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
