import { and, asc, desc, eq, inArray, isNull, ne, sql } from 'drizzle-orm';
import { ArrowRight, BarChart3, BookOpen, CalendarCheck2, CheckCircle2, Disc3, Info, Music2, UsersRound } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getDb } from '../../db';
import { eventAttendance, eventSongOutcomes, eventSongs, ministryEvents, songs, users } from '../../db/schema';
import { getEditorialCounts } from '../../lib/editorial-counts';
import { buildMinistryStatistics, buildSongUsageCatalog } from '../../lib/ministry-statistics';
import { repertoireEventMonthKey, repertoireEventPath } from '../../lib/repertoire-paths';
import { getAccessContext } from '../permissions';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';
import { SongUsageExplorer, type SongUsageItem } from './song-usage-explorer';
import styles from './statistics.module.css';
import {
  CatalogCoverageCard,
  KpiCard,
  type MonthlyDataPoint,
  MonthlyEventsChart,
  MonthlyInterpretationsChart,
  RotationDistributionDonut,
} from './summary-charts';

export const dynamic = 'force-dynamic';

type StatisticsView = 'summary' | 'songs' | 'team' | 'events';

const SANTIAGO_DATE_FORMATTER = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Santiago',
});

const MONTH_LABELS_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function buildLast12MonthsSeries(
  rowMap: Map<string, number>,
  asOf: Date = new Date(),
): { series: MonthlyDataPoint[]; average: string; peak: string } {
  const series: MonthlyDataPoint[] = [];
  let totalCount = 0;
  let maxVal = -1;
  let peakLabel = '—';

  for (let i = 11; i >= 0; i--) {
    const d = new Date(asOf.getFullYear(), asOf.getMonth() - i, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const monthKey = `${yyyy}-${mm}`;
    const label = MONTH_LABELS_ES[d.getMonth()];
    const count = rowMap.get(monthKey) ?? 0;
    totalCount += count;
    series.push({ month: monthKey, label, count });

    if (count > maxVal) {
      maxVal = count;
      peakLabel = `${count} en ${label} ${yyyy}`;
    }
  }

  const average = (totalCount / 12).toFixed(1);
  return { series, average, peak: maxVal > 0 ? peakLabel : '—' };
}

function relativeDays(date: Date, asOf: Date = new Date()) {
  const days = Math.max(0, Math.floor((asOf.getTime() - date.getTime()) / 86_400_000));
  if (days === 0) return 'hoy';
  if (days === 1) return 'hace 1 día';
  if (days < 31) return `hace ${days} días`;
  if (days < 365) return `hace ${Math.round(days / 30)} meses`;
  return `hace ${Math.round(days / 365)} años`;
}

type ConsolidatedCoverageAndRotation = {
  total_active: number;
  active_used: number;
  active_unused: number;
  frequent_count: number;
  regular_count: number;
  low_count: number;
  unused_count: number;
  unique_songs_performed: number;
};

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
      })
        .from(eventSongs)
        .innerJoin(ministryEvents, eq(eventSongs.eventId, ministryEvents.id))
        .leftJoin(eventSongOutcomes, eq(eventSongs.id, eventSongOutcomes.eventSongId))
        .where(and(
          eq(ministryEvents.status, 'completed'),
          ne(ministryEvents.kind, 'rehearsal'),
          inArray(
            eventSongs.songId,
            db.select({ id: songs.id }).from(songs).where(and(
              eq(songs.published, true),
              isNull(songs.archivedAt),
              isNull(songs.deletedAt),
            )),
          ),
        )).all(),
    ]);

    const usage = buildSongUsageCatalog(
      catalogRows,
      usageRows.map(row => ({
        eventSongId: row.eventSongId,
        eventId: row.eventId,
        eventTitle: row.eventTitle,
        eventKind: row.eventKind as 'service' | 'conference',
        eventStartsAt: row.eventStartsAt,
        eventStatus: row.eventStatus as 'published' | 'completed',
        songId: row.songId,
        outcome: row.outcome ?? 'pending',
      })),
    );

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

  if (view === 'summary') {
    // 5 consultas D1 exactas y consolidadas para Resumen:
    // 1. countsPromise (1 fila: badges de navegación lateral)
    // 2. coverageAndRotationPromise (1 fila: total activo, cobertura, 4 tiers de rotación y canciones distintas)
    // 3. monthlyEventsAndPerformancesPromise (30 filas: actividades completadas con conteo de alabanzas interpretadas)
    // 4. topSongsPromise (5 filas: ranking histórico top 5)
    // 5. recentEventsPromise (5 filas: últimas 5 actividades con detalle de asistencia)
    const [
      counts,
      coverageAndRotationRow,
      monthlyEventsAndPerformancesRows,
      topSongsRows,
      recentEventsRows,
    ] = await Promise.all([
      countsPromise,
      db.get<ConsolidatedCoverageAndRotation>(sql`
        WITH active_catalog AS (
          SELECT id FROM songs
          WHERE published = 1 AND archived_at IS NULL AND deleted_at IS NULL
        ),
        performed_counts AS (
          SELECT es.song_id, count(*) AS times
          FROM event_song_outcomes eso
          JOIN event_songs es ON eso.event_song_id = es.id
          JOIN ministry_events me ON es.event_id = me.id
          WHERE eso.status = 'performed'
            AND me.status = 'completed'
            AND me.kind != 'rehearsal'
            AND es.song_id IN (SELECT id FROM active_catalog)
          GROUP BY es.song_id
        )
        SELECT
          (SELECT count(*) FROM active_catalog) AS total_active,
          (SELECT count(*) FROM performed_counts) AS active_used,
          (SELECT count(*) FROM active_catalog) - (SELECT count(*) FROM performed_counts) AS active_unused,
          sum(CASE WHEN coalesce(pc.times, 0) >= 6 THEN 1 ELSE 0 END) AS frequent_count,
          sum(CASE WHEN coalesce(pc.times, 0) BETWEEN 2 AND 5 THEN 1 ELSE 0 END) AS regular_count,
          sum(CASE WHEN coalesce(pc.times, 0) = 1 THEN 1 ELSE 0 END) AS low_count,
          sum(CASE WHEN coalesce(pc.times, 0) = 0 THEN 1 ELSE 0 END) AS unused_count,
          (SELECT count(DISTINCT es_all.song_id)
           FROM event_song_outcomes eso_all
           JOIN event_songs es_all ON eso_all.event_song_id = es_all.id
           JOIN ministry_events me_all ON es_all.event_id = me_all.id
           WHERE eso_all.status = 'performed'
             AND me_all.status = 'completed'
             AND me_all.kind != 'rehearsal'
          ) AS unique_songs_performed
        FROM active_catalog ac
        LEFT JOIN performed_counts pc ON ac.id = pc.song_id;
      `),
      db.select({
        eventId: ministryEvents.id,
        startsAt: ministryEvents.startsAt,
        performedCount: sql<number>`count(${eventSongOutcomes.eventSongId})`,
      })
        .from(ministryEvents)
        .leftJoin(eventSongs, eq(ministryEvents.id, eventSongs.eventId))
        .leftJoin(eventSongOutcomes, and(eq(eventSongs.id, eventSongOutcomes.eventSongId), eq(eventSongOutcomes.status, 'performed')))
        .where(and(
          eq(ministryEvents.status, 'completed'),
          ne(ministryEvents.kind, 'rehearsal'),
        ))
        .groupBy(ministryEvents.id, ministryEvents.startsAt)
        .orderBy(asc(ministryEvents.startsAt))
        .all(),
      (() => {
        const timesExpr = sql<number>`count(${eventSongOutcomes.eventSongId})`;
        const lastPerformedAtExpr = sql<number>`max(${ministryEvents.startsAt})`;
        return db.select({
          songId: songs.id,
          title: songs.title,
          author: songs.author,
          times: timesExpr,
          lastPerformedAt: lastPerformedAtExpr,
        })
          .from(eventSongOutcomes)
          .innerJoin(eventSongs, eq(eventSongOutcomes.eventSongId, eventSongs.id))
          .innerJoin(ministryEvents, eq(eventSongs.eventId, ministryEvents.id))
          .innerJoin(songs, eq(eventSongs.songId, songs.id))
          .where(and(
            eq(eventSongOutcomes.status, 'performed'),
            eq(ministryEvents.status, 'completed'),
            ne(ministryEvents.kind, 'rehearsal'),
          ))
          .groupBy(songs.id, songs.title, songs.author)
          .orderBy(desc(timesExpr), desc(lastPerformedAtExpr), asc(songs.title))
          .limit(5)
          .all();
      })(),
      db.select({
        id: ministryEvents.id,
        title: ministryEvents.title,
        startsAt: ministryEvents.startsAt,
        performedSongsCount: sql<number>`count(distinct case when ${eventSongOutcomes.status} = 'performed' then ${eventSongs.id} end)`,
        presentCount: sql<number>`count(distinct case when ${eventAttendance.status} in ('present', 'late') then ${eventAttendance.userId} end)`,
        attendanceRecordsCount: sql<number>`count(distinct ${eventAttendance.userId})`,
      })
        .from(ministryEvents)
        .leftJoin(eventSongs, eq(ministryEvents.id, eventSongs.eventId))
        .leftJoin(eventSongOutcomes, eq(eventSongs.id, eventSongOutcomes.eventSongId))
        .leftJoin(eventAttendance, and(eq(ministryEvents.id, eventAttendance.eventId), ne(eventAttendance.status, 'pending')))
        .where(and(
          eq(ministryEvents.status, 'completed'),
          ne(ministryEvents.kind, 'rehearsal'),
        ))
        .groupBy(ministryEvents.id, ministryEvents.title, ministryEvents.startsAt)
        .orderBy(desc(ministryEvents.startsAt))
        .limit(5)
        .all(),
    ]);

    const totalActive = Number(coverageAndRotationRow?.total_active ?? 0);
    const activeUsed = Number(coverageAndRotationRow?.active_used ?? 0);
    const activeUnused = Number(coverageAndRotationRow?.active_unused ?? 0);
    const coverageRate = totalActive > 0 ? Math.round((activeUsed / totalActive) * 100) : 0;

    const frequentCount = Number(coverageAndRotationRow?.frequent_count ?? 0);
    const regularCount = Number(coverageAndRotationRow?.regular_count ?? 0);
    const lowCount = Number(coverageAndRotationRow?.low_count ?? 0);
    const unusedCount = Number(coverageAndRotationRow?.unused_count ?? 0);
    const uniqueSongsPerformed = Number(coverageAndRotationRow?.unique_songs_performed ?? 0);

    const totalFinishedEvents = monthlyEventsAndPerformancesRows.length;
    let totalPerformances = 0;

    // Agrupación mensual con timezone real America/Santiago (resuelve CLST UTC-3 y CLT UTC-4 sin offsets fijos)
    const monthlyEventsMap = new Map<string, number>();
    const monthlyPerformancesMap = new Map<string, number>();

    for (const row of monthlyEventsAndPerformancesRows) {
      const monthKey = repertoireEventMonthKey(row.startsAt);
      const perfCount = Number(row.performedCount);
      totalPerformances += perfCount;

      monthlyEventsMap.set(monthKey, (monthlyEventsMap.get(monthKey) ?? 0) + 1);
      monthlyPerformancesMap.set(monthKey, (monthlyPerformancesMap.get(monthKey) ?? 0) + perfCount);
    }

    const monthlyInterpretationsData = buildLast12MonthsSeries(monthlyPerformancesMap);
    const monthlyEventsData = buildLast12MonthsSeries(monthlyEventsMap);

    return (
      <main className="app-shell">
        <ResponsiveSidebar active="editorial" signedIn canEdit isAdmin={access.isAdmin} displayName={access.user.displayName} role={access.role} returnTo="/estadisticas" photoUrl="/api/profile/avatar" drafts={counts.drafts} archived={counts.archived} withNotes={counts.withNotes} requiresAttention={counts.requiresAttention} trash={counts.trash}/>
        <section className={`workspace ${styles.page}`}>
          <header className={styles.header}><div><p className="eyebrow">MINISTERIO DE ALABANZA</p><h1>Indicadores</h1><p>Una lectura pastoral y operativa basada únicamente en actividades finalizadas.</p></div><Link href="/repertorio">Ver repertorio anual</Link></header>
          <nav className={styles.tabs} aria-label="Secciones de indicadores">
            <Link className={styles.activeTab} href="/estadisticas">Resumen</Link>
            <Link href="/estadisticas?vista=songs">Alabanzas</Link>
            <Link href="/estadisticas?vista=team">Equipo</Link>
            <Link href="/estadisticas?vista=events">Actividades</Link>
          </nav>
          <div className={styles.content}>
            {totalFinishedEvents === 0 ? (
              <div className={styles.empty}><span><BarChart3 size={25}/></span><h2>Los indicadores comenzarán con el primer cierre</h2><p>Cuando una actividad tenga su asistencia y alabanzas confirmadas, sus resultados aparecerán aquí. Los programas publicados pero aún no realizados no alteran las cifras.</p><Link href="/repertorio">Ir al repertorio</Link></div>
            ) : (
              <div className={styles.contentBlock}>
                <section className={styles.kpiGrid} aria-label="Indicadores clave del ministerio">
                  <KpiCard
                    icon={<CalendarCheck2 size={18}/>}
                    label="Actividades finalizadas"
                    value={totalFinishedEvents}
                    subtitle="En el período analizado"
                  />
                  <KpiCard
                    icon={<Music2 size={18}/>}
                    label="Interpretaciones confirmadas"
                    value={totalPerformances}
                    subtitle="De alabanzas en actividades finalizadas"
                  />
                  <KpiCard
                    icon={<BookOpen size={18}/>}
                    label="Canciones distintas interpretadas"
                    badge="Histórico"
                    value={uniqueSongsPerformed}
                    subtitle="Incluye canciones hoy archivadas o en borrador si fueron cantadas"
                    infoText="Las canciones que cambiaron de estado editorial conservan su historial."
                  />
                  <KpiCard
                    icon={<Disc3 size={18}/>}
                    label="Cobertura del repertorio activo"
                    badge="Activo"
                    value={`${coverageRate}%`}
                    subtitle={`${activeUsed} de ${totalActive} canciones activas`}
                    infoText="Porcentaje del catálogo activo vigente interpretado al menos una vez."
                  />
                </section>

                <div className={styles.summaryDisclaimer}>
                  <Info size={15}/>
                  <span>Las métricas históricas consideran todas las interpretaciones confirmadas, sin importar el estado actual de la canción en el catálogo.</span>
                </div>

                <div className={styles.chartsGrid}>
                  <MonthlyInterpretationsChart
                    data={monthlyInterpretationsData.series}
                    averageMonthly={monthlyInterpretationsData.average}
                    peakMonth={monthlyInterpretationsData.peak}
                  />
                  <MonthlyEventsChart
                    data={monthlyEventsData.series}
                    averageMonthly={monthlyEventsData.average}
                    peakMonth={monthlyEventsData.peak}
                  />
                  <CatalogCoverageCard
                    coverage={{
                      totalActive,
                      activeUsed,
                      activeUnused,
                      coverageRate,
                    }}
                  />
                  <RotationDistributionDonut
                    rotation={{
                      frequent: frequentCount,
                      regular: regularCount,
                      low: lowCount,
                      unused: unusedCount,
                      totalActive,
                    }}
                  />
                </div>

                <div className={styles.columns}>
                  <section className={styles.card}>
                    <header className={styles.chartCardHeader}>
                      <div>
                        <p className="eyebrow">TRAZABILIDAD MUSICAL</p>
                        <h2>Alabanzas más interpretadas (Histórico)</h2>
                      </div>
                      <Link className={styles.timeTag} href="/estadisticas?vista=songs">Ver catálogo completo</Link>
                    </header>
                    <div className={styles.songList}>
                      {topSongsRows.map((song, index) => {
                        const lastDate = new Date(Number(song.lastPerformedAt) * 1000);
                        return (
                          <article key={song.songId}>
                            <span>{String(index + 1).padStart(2, '0')}</span>
                            <div>
                              <b>{song.title}</b>
                              <small>{song.author}</small>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <strong>{song.times}× <small style={{ fontWeight: 400, color: 'var(--muted)' }}>veces</small></strong>
                              <small style={{ display: 'block', color: '#737970' }}>{formatDate(lastDate)} · {relativeDays(lastDate)}</small>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                    <Link className={styles.cardFooterAction} href="/estadisticas?vista=songs">
                      <span>Ver todas las alabanzas interpretadas</span>
                      <ArrowRight size={14}/>
                    </Link>
                  </section>

                  <section className={styles.card}>
                    <header className={styles.chartCardHeader}>
                      <div>
                        <p className="eyebrow">HISTORIAL RECIENTE</p>
                        <h2>Últimas actividades finalizadas</h2>
                      </div>
                      <Link className={styles.timeTag} href="/estadisticas?vista=events">Ver todas las actividades</Link>
                    </header>
                    <div className={styles.eventList}>
                      {recentEventsRows.map(event => {
                        const eventDate = new Date(event.startsAt);
                        const hasAttendance = Number(event.attendanceRecordsCount) > 0;
                        return (
                          <Link key={event.id} href={repertoireEventPath(event)}>
                            <span><CheckCircle2 size={16}/></span>
                            <div>
                              <b>{event.title}</b>
                              <small>{formatDate(eventDate)} · {event.performedSongsCount} alabanzas interpretadas</small>
                            </div>
                            <strong>
                              {hasAttendance ? (
                                `${event.presentCount} presentes`
                              ) : (
                                <span className={styles.attendanceEmptyNotice}>Sin registro de asistencia</span>
                              )}
                            </strong>
                          </Link>
                        );
                      })}
                    </div>
                    <Link className={styles.cardFooterAction} href="/estadisticas?vista=events">
                      <span>Ver todas las actividades</span>
                      <ArrowRight size={14}/>
                    </Link>
                  </section>
                </div>

                <p className={styles.pageFooterNote}>
                  Los datos históricos incluyen canciones que pudieron estar archivadas o en borrador al momento de la interpretación.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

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
        <Link href="/estadisticas">Resumen</Link>
        <Link href="/estadisticas?vista=songs">Alabanzas</Link>
        <Link className={view === 'team' ? styles.activeTab : undefined} href="/estadisticas?vista=team">Equipo</Link>
        <Link className={view === 'events' ? styles.activeTab : undefined} href="/estadisticas?vista=events">Actividades</Link>
      </nav>
      <div className={styles.content}>
        {view === 'team' && <TeamView statistics={statistics}/>}
        {view === 'events' && <EventsView statistics={statistics}/>}
      </div>
    </section>
  </main>;
}

type MinistryStatistics = ReturnType<typeof buildMinistryStatistics>;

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
