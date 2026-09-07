'use client';

import { type RepertoireEventKind, eventKindLabel } from '../../lib/event-kinds';
import { CalendarDays, CircleAlert, Music2, RotateCcw, Search } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { getRotationTier } from '../../lib/ministry-statistics';
import styles from './statistics.module.css';

type UsageTimelineItem = {
  eventSongId: number;
  eventId: number;
  eventTitle: string;
  eventKind: RepertoireEventKind;
  startsAt: string;
  status: 'performed' | 'skipped' | 'planned' | 'pending';
  eventPath: string;
};

export type SongUsageItem = {
  songId: number;
  title: string;
  author: string;
  category: string;
  theme: string | null;
  scheduled: number;
  performed: number;
  skipped: number;
  firstPerformedAt: string | null;
  lastPerformedAt: string | null;
  timeline: UsageTimelineItem[];
};

type Period = '12m' | '6m' | 'year' | 'all';
type Rotation = 'all' | 'frequent' | 'regular' | 'low' | 'stale' | 'unconfirmed';
type Ordering = 'performed' | 'recent' | 'stale' | 'alphabetical';

export function SongUsageExplorer({ songs, asOf }: { songs: SongUsageItem[]; asOf: string }) {
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<Period>('12m');
  const [eventKind, setEventKind] = useState('all');
  const [rotation, setRotation] = useState<Rotation>('all');
  const [category, setCategory] = useState('all');
  const [theme, setTheme] = useState('all');
  const [ordering, setOrdering] = useState<Ordering>('performed');
  const [selectedId, setSelectedId] = useState(songs[0]?.songId ?? null);

  const referenceDate = useMemo(() => new Date(asOf), [asOf]);
  const cutoff = useMemo(() => periodCutoff(period, referenceDate), [period, referenceDate]);
  const themes = useMemo(() => [...new Set(songs.flatMap(song => splitThemes(song.theme)))].sort(compareText), [songs]);

  const computed = useMemo(() => songs.map(song => {
    const timeline = song.timeline.filter(item => {
      const date = new Date(item.startsAt);
      return date <= referenceDate && (!cutoff || date >= cutoff) && (eventKind === 'all' || item.eventKind === eventKind);
    });
    const performedDates = timeline.filter(item => item.status === 'performed').map(item => new Date(item.startsAt));
    const lastPerformed = song.lastPerformedAt ? new Date(song.lastPerformedAt) : null;
    const daysSince = lastPerformed ? Math.max(0, Math.floor((referenceDate.getTime() - lastPerformed.getTime()) / 86_400_000)) : null;
    const performed = performedDates.length;
    const tier = getRotationTier(performed);
    const status: Exclude<Rotation, 'all'> = song.performed === 0
      ? 'unconfirmed'
      : performed === 0
        ? 'stale'
        : tier;
    return {
      ...song,
      filteredTimeline: timeline,
      filteredPerformed: performed,
      filteredScheduled: timeline.length,
      filteredSkipped: timeline.filter(item => item.status === 'skipped').length,
      performedDates,
      daysSince,
      status,
    };
  }), [songs, cutoff, eventKind, referenceDate]);

  const visibleSongs = useMemo(() => {
    const normalizedQuery = normalize(query);
    return computed.filter(song => {
      const matchesQuery = !normalizedQuery || normalize(`${song.title} ${song.author}`).includes(normalizedQuery);
      const matchesRotation = rotation === 'all' || song.status === rotation;
      const matchesCategory = category === 'all' || song.category === category;
      const matchesTheme = theme === 'all' || splitThemes(song.theme).includes(theme);
      return matchesQuery && matchesRotation && matchesCategory && matchesTheme;
    }).sort((a, b) => {
      if (ordering === 'alphabetical') return compareText(a.title, b.title);
      if (ordering === 'recent') return dateValue(b.lastPerformedAt) - dateValue(a.lastPerformedAt) || compareText(a.title, b.title);
      if (ordering === 'stale') return (b.daysSince ?? Number.MAX_SAFE_INTEGER) - (a.daysSince ?? Number.MAX_SAFE_INTEGER) || compareText(a.title, b.title);
      return b.filteredPerformed - a.filteredPerformed || dateValue(b.lastPerformedAt) - dateValue(a.lastPerformedAt) || compareText(a.title, b.title);
    });
  }, [computed, query, rotation, category, theme, ordering]);

  const selected = visibleSongs.find(song => song.songId === selectedId) ?? visibleSongs[0] ?? null;
  const totalPerformances = computed.reduce((sum, song) => sum + song.filteredPerformed, 0);
  const uniqueSongs = computed.filter(song => song.filteredPerformed > 0).length;
  const unconfirmed = computed.filter(song => song.performed === 0).length;
  const intervals = computed.flatMap(song => song.performedDates
    .sort((a, b) => a.getTime() - b.getTime())
    .slice(1)
    .map((date, index) => Math.round((date.getTime() - song.performedDates[index].getTime()) / 86_400_000)));
  const averageInterval = intervals.length ? Math.round(intervals.reduce((sum, value) => sum + value, 0) / intervals.length) : null;

  function clearFilters() {
    setQuery('');
    setEventKind('all');
    setRotation('all');
    setCategory('all');
    setTheme('all');
    setOrdering('performed');
  }

  return <>
    <section className={styles.usageHeading}>
      <div><p className="eyebrow">TRAZABILIDAD MUSICAL</p><h2>Uso de alabanzas</h2><p>Distingue lo programado de lo que el equipo confirmó que realmente se interpretó.</p></div>
      <label><span>PERÍODO</span><select value={period} onChange={event => setPeriod(event.target.value as Period)}><option value="12m">Últimos 12 meses</option><option value="6m">Últimos 6 meses</option><option value="year">Año actual</option><option value="all">Todo el historial</option></select></label>
    </section>

    <section className={`${styles.summary} ${styles.usageSummary}`} aria-label="Resumen de uso de alabanzas">
      <article><Music2 size={18}/><small>INTERPRETACIONES</small><strong>{totalPerformances}</strong><p>Resultados confirmados en el período.</p></article>
      <article><CalendarDays size={18}/><small>ALABANZAS DIFERENTES</small><strong>{uniqueSongs}</strong><p>{songs.length ? Math.round((uniqueSongs / songs.length) * 100) : 0}% del catálogo activo.</p></article>
      <article><RotateCcw size={18}/><small>INTERVALO PROMEDIO</small><strong>{averageInterval === null ? '—' : `${averageInterval} días`}</strong><p>Entre interpretaciones de una misma alabanza.</p></article>
      <article className={styles.attentionMetric}><CircleAlert size={18}/><small>SIN REGISTRO CONFIRMADO</small><strong>{unconfirmed}</strong><p>No implica que nunca se hayan cantado antes de Himnodia.</p></article>
    </section>

    <aside className={styles.usageNotice}><span><CircleAlert size={15}/></span><div><b>Lectura cuidadosa del historial</b><p>Una interpretación se cuenta únicamente cuando coordinación finaliza la actividad. Lo añadido a un programa, pero no confirmado, permanece como programado.</p></div></aside>

    <section className={styles.usageFilters} aria-label="Filtros de uso de alabanzas">
      <label className={styles.usageSearch}><Search size={14}/><span className="sr-only">Buscar alabanza</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar alabanza por título o autor…"/></label>
      <select aria-label="Tipo de actividad" value={eventKind} onChange={event => setEventKind(event.target.value)}><option value="all">Todas las actividades (sin ensayos)</option><option value="service">Solo cultos</option><option value="conference">Solo conferencias</option><option value="special">Solo actividades especiales</option></select>
      <select aria-label="Estado de rotación" value={rotation} onChange={event => setRotation(event.target.value as Rotation)}><option value="all">Todas las rotaciones</option><option value="frequent">Frecuentes (≥ 6 veces)</option><option value="regular">Uso regular (2–5 veces)</option><option value="low">Uso bajo (1 vez)</option><option value="stale">Sin uso en el período</option><option value="unconfirmed">Sin registro confirmado</option></select>
      <select aria-label="Categoría" value={category} onChange={event => setCategory(event.target.value)}><option value="all">Todas las categorías</option><option value="hymn">Himnos</option><option value="worship">Adoración</option><option value="exaltation">Exaltación</option><option value="praise">Alabanza</option></select>
      <select aria-label="Temática" value={theme} onChange={event => setTheme(event.target.value)}><option value="all">Todas las temáticas</option>{themes.map(item => <option key={item} value={item}>{item}</option>)}</select>
      <select aria-label="Ordenar alabanzas" value={ordering} onChange={event => setOrdering(event.target.value as Ordering)}><option value="performed">Más interpretadas</option><option value="recent">Interpretación más reciente</option><option value="stale">Mayor tiempo sin uso</option><option value="alphabetical">Orden alfabético</option></select>
      <button type="button" onClick={clearFilters}><RotateCcw size={13}/> Limpiar</button>
    </section>

    <div className={styles.usageLayout}>
      <section className={`${styles.card} ${styles.usageCatalog}`}>
        <header><div><p className="eyebrow">CATÁLOGO Y ROTACIÓN</p><h2>Alabanzas</h2></div><span>{visibleSongs.length} de {songs.length}</span></header>
        <div className={styles.usageTableHead}><span>Alabanza</span><span>Interpretada</span><span>Última vez</span><span>Rotación</span><span/></div>
        <div className={styles.usageRows}>{visibleSongs.map(song => <button className={song.songId === selected?.songId ? styles.selectedSong : undefined} type="button" key={song.songId} onClick={() => setSelectedId(song.songId)}>
          <span className={styles.usageSongName}><b>{song.title}</b><small>{song.author || 'Autoría no informada'}</small></span>
          <strong>{song.filteredPerformed}<small> veces</small></strong>
          <span className={styles.lastUse}>{song.lastPerformedAt ? formatDate(song.lastPerformedAt) : '—'}<small>{song.daysSince === null ? 'Sin confirmación' : relativeDays(song.daysSince)}</small></span>
          <span className={`${styles.rotationPill} ${styles[`rotation_${song.status}`]}`}>{rotationLabel(song.status)}</span>
          <i>›</i>
        </button>)}</div>
        {visibleSongs.length === 0 && <div className={styles.noUsageResults}><Search size={20}/><b>No hay alabanzas con estos filtros</b><p>Prueba otra búsqueda o limpia los filtros.</p><button type="button" onClick={clearFilters}>Limpiar filtros</button></div>}
      </section>

      {selected && <aside className={`${styles.card} ${styles.usageDetail}`}>
        <header><div><p className="eyebrow">ALABANZA SELECCIONADA</p><h2>{selected.title}</h2><p>{selected.author || 'Autoría no informada'}</p></div></header>
        <div className={styles.detailStats}><div><small>INTERPRETADA</small><strong>{selected.filteredPerformed}</strong></div><div><small>PROGRAMADA</small><strong>{selected.filteredScheduled}</strong></div><div><small>OMITIDA</small><strong>{selected.filteredSkipped}</strong></div></div>
        <div className={styles.firstLast}><span><small>PRIMER REGISTRO CONFIRMADO</small><b>{selected.firstPerformedAt ? formatDate(selected.firstPerformedAt) : 'Sin registro'}</b></span><span><small>ÚLTIMO REGISTRO CONFIRMADO</small><b>{selected.lastPerformedAt ? formatDate(selected.lastPerformedAt) : 'Sin registro'}</b></span></div>
        <h3>Historial en Himnodia</h3>
        <div className={styles.usageTimeline}>{selected.filteredTimeline.map(item => <Link key={item.eventSongId} href={item.eventPath}><span className={`${styles.timelineDot} ${styles[`timeline_${item.status}`]}`}/><span><b>{item.eventTitle}</b><small>{timelineLabel(item.status)} · {eventKindLabel(item.eventKind)}</small></span><time>{formatDate(item.startsAt)}</time></Link>)}</div>
        {selected.filteredTimeline.length === 0 && <div className={styles.emptyTimeline}><p>No hay apariciones de esta alabanza en el período y tipo de actividad seleccionados.</p></div>}
        <p className={styles.usageCaution}><b>Importante:</b> “Sin registro” significa que todavía no existe una interpretación confirmada dentro de Himnodia.</p>
      </aside>}
    </div>
  </>;
}

function periodCutoff(period: Period, reference: Date) {
  if (period === 'all') return null;
  if (period === 'year') return new Date(reference.getFullYear(), 0, 1);
  const date = new Date(reference);
  date.setMonth(date.getMonth() - (period === '6m' ? 6 : 12));
  return date;
}

function splitThemes(theme: string | null) {
  return (theme ?? '').split(/[,;·]/).map(item => item.trim()).filter(Boolean);
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-CL').trim();
}

function compareText(a: string, b: string) {
  return a.localeCompare(b, 'es', { sensitivity: 'base' });
}

function dateValue(value: string | null) {
  return value ? new Date(value).getTime() : 0;
}

const SANTIAGO_DATE_FORMATTER = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Santiago',
});

function formatDate(value: string) {
  return SANTIAGO_DATE_FORMATTER.format(new Date(value));
}


function relativeDays(days: number) {
  if (days === 0) return 'hoy';
  if (days === 1) return 'hace 1 día';
  if (days < 31) return `hace ${days} días`;
  if (days < 365) return `hace ${Math.round(days / 30)} meses`;
  return `hace ${Math.round(days / 365)} años`;
}

function rotationLabel(status: Exclude<Rotation, 'all'>) {
  return { frequent: 'Frecuente', regular: 'Uso regular', low: 'Uso bajo', stale: 'Sin uso en el período', unconfirmed: 'Sin registro' }[status];
}

function timelineLabel(status: UsageTimelineItem['status']) {
  return { performed: 'Interpretación confirmada', skipped: 'Programada · no interpretada', planned: 'Actividad programada', pending: 'Pendiente de confirmación' }[status];
}
