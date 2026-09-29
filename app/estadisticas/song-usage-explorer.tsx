'use client';

import type { SongUsageItem } from '../../lib/song-usage-transport';
import type { SongUsageAggregate } from '../../lib/song-usage-aggregate';
import { getRotationTier } from '../../lib/ministry-statistics';
import { SongUsageTimeline } from './song-usage-timeline';
import Link from 'next/link';
import { ArrowRight, CalendarDays, CircleAlert, Music2, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import styles from './statistics.module.css';
import type { UnclosedEventItem } from '../../lib/unclosed-events';


type Period = '12m' | '6m' | 'year' | 'all';
type Rotation = 'all' | 'frequent' | 'regular' | 'low' | 'stale' | 'unconfirmed';
type Ordering = 'performed' | 'recent' | 'stale' | 'alphabetical';

export function SongUsageExplorer({ songs, asOf, unclosedEvents = [] }: { songs: (Pick<SongUsageItem, 'songId' | 'title' | 'author' | 'category' | 'theme'> & {editorialState?:string})[]; asOf: string; unclosedEvents?: UnclosedEventItem[] }) {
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

  const queryKey = new URLSearchParams({ to: String(referenceDate.getTime() / 1000), kind: eventKind, ...(cutoff ? { from: String(cutoff.getTime() / 1000) } : {}) }).toString();
  const [response, setResponse] = useState<{ key: string; rows: SongUsageAggregate[]; error: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 15000);
    void fetch('/api/statistics/song-usage-summary?' + queryKey, { signal: controller.signal, cache: 'no-store' })
      .then(async result => {
        if (!result.ok) throw new Error('Unavailable');
        const data = await result.json() as { items: SongUsageAggregate[] };
        if (!Array.isArray(data.items)) throw new Error('Invalid summary');
        if (active) setResponse({ key: queryKey, rows: data.items, error: false });
      }).catch(() => { if (active) setResponse({ key: queryKey, rows: [], error: true }); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; controller.abort(); clearTimeout(timeout); };
  }, [queryKey, retry]);
  const computed = useMemo(() => {
    const rows = new Map((response?.key === queryKey ? response.rows : []).map(row => [row.songId, row]));
    return songs.flatMap(song => {
      const row = rows.get(song.songId);
      if (!row) return [];
      const status: Exclude<Rotation, 'all'> = row.performed === 0 ? 'unconfirmed' : row.filteredPerformed === 0 ? 'stale' : getRotationTier(row.filteredPerformed);
      return [{ ...song, ...row, status,
        firstPerformedAt: row.firstPerformedAt === null ? null : new Date(row.firstPerformedAt * 1000).toISOString(),
        lastPerformedAt: row.lastPerformedAt === null ? null : new Date(row.lastPerformedAt * 1000).toISOString(),
        daysSince: row.lastPerformedAt === null ? null : Math.max(0, Math.floor((referenceDate.getTime() - row.lastPerformedAt * 1000) / 86400000)),
      }];
    });
  }, [songs, response, queryKey, referenceDate]);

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
  const totalPerformances = computed.reduce((sum, row) => sum + row.filteredPerformed, 0);
  const uniqueSongs = computed.filter(row => row.filteredPerformed > 0).length;
  const unconfirmed = computed.filter(row => row.performed === 0).length;
  const intervalCount = computed.reduce((sum, row) => sum + row.intervalCount, 0);
  const averageInterval = intervalCount ? Math.round(computed.reduce((sum, row) => sum + row.intervalSum, 0) / intervalCount) : null;

  function clearFilters() {
    setQuery('');
    setEventKind('all');
    setRotation('all');
    setCategory('all');
    setTheme('all');
    setOrdering('performed');
  }

  const loading = response?.key !== queryKey;
  const failed = !loading && response.error;
  const ready = !loading && !failed;

  return <>
    <section className={styles.usageHeading}>
      <div><p className="eyebrow">TRAZABILIDAD MUSICAL</p><h2>Uso de alabanzas</h2><p>Distingue lo programado de lo que el equipo confirmó que realmente se interpretó.</p></div>
      {unclosedEvents.length > 0 && (
        <Link
          href="/estadisticas?vista=events"
          className={styles.unclosedTrigger}
          title="Hay actividades pasadas pendientes de confirmación. Ver en Actividades"
        >
          <span className={styles.unclosedDot} />
          <span>{unclosedEvents.length === 1 ? '1 culto sin cerrar' : `${unclosedEvents.length} cultos sin cerrar`}</span>
          <ArrowRight size={13} />
        </Link>
      )}
      <label><span>PERÍODO</span><select value={period} onChange={event => setPeriod(event.target.value as Period)}><option value="12m">Últimos 12 meses</option><option value="6m">Últimos 6 meses</option><option value="year">Año actual</option><option value="all">Todo el historial</option></select></label>
    </section>

    {ready && <section className={`${styles.summary} ${styles.usageSummary}`} aria-label="Resumen de uso de alabanzas">
      <article><Music2 size={18}/><small>INTERPRETACIONES</small><strong>{totalPerformances}</strong><p>Resultados confirmados en el período.</p></article>
      <article><CalendarDays size={18}/><small>ALABANZAS DIFERENTES</small><strong>{uniqueSongs}</strong><p>Con interpretaciones confirmadas en el período, incluidas las retiradas del catálogo.</p></article>
      <article><RotateCcw size={18}/><small>INTERVALO PROMEDIO</small><strong>{averageInterval === null ? '—' : `${averageInterval} días`}</strong><p>Entre interpretaciones de una misma alabanza.</p></article>
      <article className={styles.attentionMetric}><CircleAlert size={18}/><small>SIN REGISTRO CONFIRMADO</small><strong>{unconfirmed}</strong><p>No implica que nunca se hayan cantado antes de Himnodia.</p></article>
    </section>}

    <section className={styles.usageFilters} aria-label="Filtros de uso de alabanzas">
      <label className={styles.usageSearch}><Search size={14}/><span className="sr-only">Buscar alabanza</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar alabanza por título o autor…"/></label>
      <select aria-label="Tipo de actividad" value={eventKind} onChange={event => setEventKind(event.target.value)}><option value="all">Todas las actividades (sin ensayos)</option><option value="service">Solo cultos</option><option value="conference">Solo conferencias</option><option value="special">Solo actividades especiales</option></select>
      <select aria-label="Estado de rotación" value={rotation} onChange={event => setRotation(event.target.value as Rotation)}><option value="all">Todas las rotaciones</option><option value="frequent">Frecuentes (≥ 6 veces)</option><option value="regular">Uso regular (2–5 veces)</option><option value="low">Uso bajo (1 vez)</option><option value="stale">Sin uso en el período</option><option value="unconfirmed">Sin registro confirmado</option></select>
      <select aria-label="Categoría" value={category} onChange={event => setCategory(event.target.value)}><option value="all">Todas las categorías</option><option value="hymn">Himnos</option><option value="worship">Adoración</option><option value="exaltation">Exaltación</option><option value="praise">Alabanza</option></select>
      <select aria-label="Temática" value={theme} onChange={event => setTheme(event.target.value)}><option value="all">Todas las temáticas</option>{themes.map(item => <option key={item} value={item}>{item}</option>)}</select>
      <select aria-label="Ordenar alabanzas" value={ordering} onChange={event => setOrdering(event.target.value as Ordering)}><option value="performed">Más interpretadas</option><option value="recent">Interpretación más reciente</option><option value="stale">Mayor tiempo sin uso</option><option value="alphabetical">Orden alfabético</option></select>
      <button type="button" onClick={clearFilters}><RotateCcw size={13}/> Limpiar</button>
    </section>

    {loading && <p role="status">Cargando indicadores… Puedes seguir ajustando los filtros.</p>}
    {failed && <div role="alert"><p>No se pudieron cargar los indicadores. Tus datos siguen guardados.</p><button type="button" onClick={() => { setResponse(null); setRetry(value => value + 1); }}>Reintentar</button></div>}

    {ready && <div className={styles.usageLayout}>
      <section className={`${styles.card} ${styles.usageCatalog}`}>
        <header><div><p className="eyebrow">CATÁLOGO Y ROTACIÓN</p><h2>Alabanzas</h2></div><span>{visibleSongs.length} de {songs.length}</span></header>
        <div className={styles.usageTableHead}><span>Alabanza</span><span>Interpretada</span><span>Última vez</span><span>Rotación</span><span/></div>
        <div className={styles.usageRows}>{visibleSongs.map(song => <button className={song.songId === selected?.songId ? styles.selectedSong : undefined} type="button" key={song.songId} onClick={() => setSelectedId(song.songId)}>
          <span className={styles.usageSongName}><b>{song.title}</b><small>{song.author || 'Autoría no informada'}{song.editorialState && song.editorialState !== 'Activa' ? ` · ${song.editorialState}` : ''}</small></span>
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
        <SongUsageTimeline key={`${selected.songId}:${queryKey}:${retry}`} songId={selected.songId} filters={queryKey}/>
        <p className={styles.usageCaution}><b>Importante:</b> “Sin registro” significa que todavía no existe una interpretación confirmada dentro de Himnodia.</p>
      </aside>}
    </div>}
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
