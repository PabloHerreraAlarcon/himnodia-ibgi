import { and, asc, desc, eq, inArray, isNull, ne } from 'drizzle-orm';
import { BarChart3, CalendarCheck2, CheckCircle2, Music2, TrendingUp, UsersRound } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getDb } from '../../db';
import { eventAttendance, eventSongOutcomes, eventSongs, ministryEvents, songs, users } from '../../db/schema';
import { getEditorialCounts } from '../../lib/editorial-counts';
import { buildMinistryStatistics, buildSongUsageCatalog } from '../../lib/ministry-statistics';
import { repertoireEventPath } from '../../lib/repertoire-paths';
import { getAccessContext } from '../permissions';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';
import { SongUsageExplorer, type SongUsageItem } from './song-usage-explorer';
import styles from './statistics.module.css';

export const dynamic = 'force-dynamic';

type StatisticsView = 'summary' | 'songs' | 'team' | 'events';

const SANTIAGO_DATE_FORMATTER = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Santiago',
});

export default async function StatisticsPage({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  const access = await getAccessContext();
  if (!access.user) redirect('/login?next=%2Festadisticas');
  if (!access.canEdit) redirect('/?acceso=sin-permiso');
  const requestedView = (await searchParams).vista;
  const view: StatisticsView = requestedView === 'songs' || requestedView === 'team' || requestedView === 'events' ? requestedView : 'summary';
  const db = getDb();
  const countsPromise = getEditorialCounts(access);

  if (view === 'songs') {
    const [counts, catalogRows, usageRows] = await Promise.all([
      countsPromise,
      db.select({ songId: songs.id, title: songs.title, author: songs.author, category: songs.category, theme: songs.theme })
        .from(songs)
        .where(and(eq(songs.published, true), isNull(songs.archivedAt), isNull(songs.deletedAt)))
        .orderBy(asc(songs.title)).all(),
      db.select({
        eventSongId: eventSongs.id,
        eventId: ministryEvents.id,
        eventTitle: ministryEvents.title,
        eventKind: ministryEvents.kind,
        eventStartsAt: ministryEvents.startsAt,
        eventStatus: ministryEvents.status,
        songId: eventSongs.songId,
        outcome: eventSongOutcomes.status,
      }).from(eventSongs)
        .innerJoin(ministryEvents, eq(eventSongs.eventId, ministryEvents.id))
        .leftJoin(eventSongOutcomes, eq(eventSongOutcomes.eventSongId, eventSongs.id))
        .where(and(ne(ministryEvents.kind, 'rehearsal'), inArray(ministryEvents.status, ['published', 'completed'])))
        .orderBy(desc(ministryEvents.startsAt)).all(),
    ]);

    const usage = buildSongUsageCatalog(catalogRows, usageRows.flatMap(row => {
      if (row.eventKind === 'rehearsal' || row.eventStatus === 'draft' || row.eventStatus === 'cancelled') return [];
      return [{ ...row, eventKind: row.eventKind, eventStatus: row.eventStatus }];
    }));

    const usagePayload: SongUsageItem[] = usage.map(song => ({
      ...song,
      firstPerformedAt: song.firstPerformedAt?.toISOString() ?? null,
      lastPerformedAt: song.lastPerformedAt?.toISOString() ?? null,
      timeline: song.timeline.map(item => ({
        ...item,
        startsAt: item.startsAt.toISOString(),
        eventPath: repertoireEventPath({ id: item.eventId, startsAt: item.startsAt }),
      })),
    }));

    return (
      <main className="app-shell">
        <ResponsiveSidebar active="editorial" signedIn canEdit isAdmin={access.isAdmin} displayName={access.user.displayName} role={access.role} returnTo="/estadisticas" photoUrl="/api/profile/avatar" drafts={counts.drafts} archived={counts.archived} withNotes={counts.withNotes} requiresAttention={counts.requiresAttention} trash={counts.trash}/>
        <section className={`workspace ${styles.page}`}>
          <header className={styles.header}><div><p className="eyebrow">MINISTERIO DE ALABANZA</p><h1>Indicadores</h1><p>Una lectura pastoral y operativa basada únicamente en actividades finalizadas.</p></div><Link href="/repertorio">Ver repertorio anual</Link></header>
          <nav className={styles.tabs} aria-label="Secciones de indicadores">
            <Link href="/estadisticas">Resumen</Link>
            <Link className={styles.activeTab} href="/estadisticas?vista=songs">Alabanzas</Link>
            <Link href="/estadisticas?vista=team">Equipo</Link>
            <Link href="/estadisticas?vista=events">Actividades</Link>
          </nav>
          <div className={styles.content}>
            <SongUsageExplorer songs={usagePayload} asOf={new Date().toISOString()}/>
          </div>
        </section>
      </main>
    );
  }

  // Vistas no-songs (summary, team, events): solo cargan actividades finalizadas
  const [counts, eventRows] = await Promise.all([
    countsPromise,
    db.select({ id: ministryEvents.id, title: ministryEvents.title, startsAt: ministryEvents.startsAt })
      .from(ministryEvents)
      .where(and(eq(ministryEvents.status, 'completed'), ne(ministryEvents.kind, 'rehearsal')))
      .orderBy(desc(ministryEvents.startsAt)).all(),
  ]);

  const eventIds = eventRows.map(event => event.id);

  let attendanceRows: { eventId: number; userId: string; firstName: string; lastName: string; status: 'pending' | 'present' | 'late' | 'absent' | 'excused' }[] = [];
  let songRows: { eventId: number; songId: number; title: string; status: 'pending' | 'performed' | 'skipped' }[] = [];

  if (eventIds.length > 0) {
    if (view === 'team') {
      attendanceRows = await db.select({ eventId: eventAttendance.eventId, userId: users.id, firstName: users.firstName, lastName: users.lastName, status: eventAttendance.status })
        .from(eventAttendance).innerJoin(users, eq(eventAttendance.userId, users.id))
        .where(inArray(eventAttendance.eventId, eventIds)).all();
    } else {
      [attendanceRows, songRows] = await Promise.all([
        db.select({ eventId: eventAttendance.eventId, userId: users.id, firstName: users.firstName, lastName: users.lastName, status: eventAttendance.status })
          .from(eventAttendance).innerJoin(users, eq(eventAttendance.userId, users.id))
          .where(inArray(eventAttendance.eventId, eventIds)).all(),
        db.select({ eventId: eventSongs.eventId, songId: songs.id, title: songs.title, status: eventSongOutcomes.status })
          .from(eventSongOutcomes)
          .innerJoin(eventSongs, eq(eventSongOutcomes.eventSongId, eventSongs.id))
          .innerJoin(songs, eq(eventSongs.songId, songs.id))
          .where(inArray(eventSongs.eventId, eventIds)).all(),
      ]);
    }
  }

  const statistics = buildMinistryStatistics(
    eventRows,
    attendanceRows.map(row => ({ eventId: row.eventId, userId: row.userId, name: `${row.firstName} ${row.lastName}`, status: row.status })),
    songRows,
  );

  return <main className="app-shell">
    <ResponsiveSidebar active="editorial" signedIn canEdit isAdmin={access.isAdmin} displayName={access.user.displayName} role={access.role} returnTo="/estadisticas" photoUrl="/api/profile/avatar" drafts={counts.drafts} archived={counts.archived} withNotes={counts.withNotes} requiresAttention={counts.requiresAttention} trash={counts.trash}/>
    <section className={`workspace ${styles.page}`}>
      <header className={styles.header}><div><p className="eyebrow">MINISTERIO DE ALABANZA</p><h1>Indicadores</h1><p>Una lectura pastoral y operativa basada únicamente en actividades finalizadas.</p></div><Link href="/repertorio">Ver repertorio anual</Link></header>
      <nav className={styles.tabs} aria-label="Secciones de indicadores">
        <Link className={view === 'summary' ? styles.activeTab : undefined} href="/estadisticas">Resumen</Link>
        <Link href="/estadisticas?vista=songs">Alabanzas</Link>
        <Link className={view === 'team' ? styles.activeTab : undefined} href="/estadisticas?vista=team">Equipo</Link>
        <Link className={view === 'events' ? styles.activeTab : undefined} href="/estadisticas?vista=events">Actividades</Link>
      </nav>
      <div className={styles.content}>
        {view === 'summary' && <SummaryView statistics={statistics}/>}
        {view === 'team' && <TeamView statistics={statistics}/>}
        {view === 'events' && <EventsView statistics={statistics}/>}
      </div>
    </section>
  </main>;
}

type MinistryStatistics = ReturnType<typeof buildMinistryStatistics>;

function SummaryView({ statistics }: { statistics: MinistryStatistics }) {
  if (statistics.totalEvents === 0) return <div className={styles.empty}><span><BarChart3 size={25}/></span><h2>Los indicadores comenzarán con el primer cierre</h2><p>Cuando una actividad tenga su asistencia y alabanzas confirmadas, sus resultados aparecerán aquí. Los programas publicados pero aún no realizados no alteran las cifras.</p><Link href="/repertorio">Ir al repertorio</Link></div>;
  return <div className={styles.contentBlock}>
    <section className={styles.summary} aria-label="Resumen del ministerio">
      <article><CalendarCheck2 size={18}/><small>ACTIVIDADES FINALIZADAS</small><strong>{statistics.totalEvents}</strong></article>
      <article><TrendingUp size={18}/><small>ASISTENCIA DEL EQUIPO</small><strong>{statistics.attendanceRate ?? '—'}{statistics.attendanceRate !== null && '%'}</strong><p>Las justificaciones no reducen este indicador.</p></article>
      <article><Music2 size={18}/><small>ALABANZAS INTERPRETADAS</small><strong>{statistics.totalPerformances}</strong><p>{statistics.uniqueSongs} diferentes.</p></article>
      <article><UsersRound size={18}/><small>REGISTROS DE ASISTENCIA</small><strong>{statistics.attended}</strong><p>{statistics.absent} ausencias · {statistics.excused} justificadas.</p></article>
    </section>
    <div className={styles.columns}>
      <section className={styles.card}><header><div><p className="eyebrow">TRAZABILIDAD MUSICAL</p><h2>Alabanzas más interpretadas</h2></div><Link className={styles.headerLink} href="/estadisticas?vista=songs">Ver catálogo</Link></header><div className={styles.songList}>{statistics.songs.slice(0, 12).map((song, index) => <article key={song.songId}><span>{String(index + 1).padStart(2, '0')}</span><div><b>{song.title}</b><small>Última vez: {formatDate(song.lastAt)}</small></div><strong>{song.times}×</strong></article>)}</div></section>
      <RecentEventsCard statistics={statistics}/>
    </div>
  </div>;
}

function TeamView({ statistics }: { statistics: MinistryStatistics }) {
  if (statistics.members.length === 0) return <SectionEmpty icon={<UsersRound size={23}/>} title="Aún no hay asistencia confirmada" copy="La participación del equipo aparecerá después de cerrar la primera actividad con asistencia registrada."/>;
  return <section className={`${styles.card} ${styles.team}`}><header><div><p className="eyebrow">EQUIPO MUSICAL</p><h2>Participación por integrante</h2><p>Este detalle es privado para coordinación y administración.</p></div><span>{statistics.members.length} integrantes</span></header><div className={styles.teamTable}><div className={styles.tableHead}><span>Integrante</span><span>Presente</span><span>Atrasos</span><span>Ausente</span><span>Justificado</span><span>Participación</span></div>{statistics.members.map(member => <div className={styles.tableRow} key={member.userId}><b>{member.name}</b><span>{member.present}</span><span>{member.late}</span><span>{member.absent}</span><span>{member.excused}</span><strong>{member.rate === null ? '—' : `${member.rate}%`}</strong></div>)}</div></section>;
}

function EventsView({ statistics }: { statistics: MinistryStatistics }) {
  if (statistics.recentEvents.length === 0) return <SectionEmpty icon={<CalendarCheck2 size={23}/>} title="Aún no hay actividades finalizadas" copy="Los cultos y conferencias aparecerán aquí cuando coordinación confirme sus resultados."/>;
  return <div className={styles.eventsPage}><RecentEventsCard statistics={statistics}/></div>;
}

function RecentEventsCard({ statistics }: { statistics: MinistryStatistics }) {
  return <section className={styles.card}><header><div><p className="eyebrow">HISTORIAL RECIENTE</p><h2>Últimas actividades</h2></div></header><div className={styles.eventList}>{statistics.recentEvents.map(event => <Link key={event.id} href={repertoireEventPath(event)}><span><CheckCircle2 size={16}/></span><div><b>{event.title}</b><small>{formatDate(event.startsAt)} · {event.performed} alabanzas</small></div><strong>{event.present} presentes</strong></Link>)}</div></section>;
}

function SectionEmpty({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return <div className={styles.sectionEmpty}><span>{icon}</span><h2>{title}</h2><p>{copy}</p><Link href="/repertorio">Ver repertorio anual</Link></div>;
}

function formatDate(date: Date) {
  return SANTIAGO_DATE_FORMATTER.format(date);
}
