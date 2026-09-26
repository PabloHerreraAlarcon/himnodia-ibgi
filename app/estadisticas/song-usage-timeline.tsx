'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { eventKindLabel } from '../../lib/event-kinds';
import type { UsageTimelineItem } from '../../lib/song-usage-transport';
import styles from './statistics.module.css';

const PAGE_SIZE = 20;
const dateFormat = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Santiago' });
const labels = { performed: 'Interpretación confirmada', skipped: 'Programada · no interpretada', planned: 'Actividad programada', pending: 'Pendiente de confirmación' };

/** Parent resets the component when the selected song or filters change. */
export function SongUsageTimeline({ songId, filters }: { songId: number; filters: string }) {
  const [state, setState] = useState<{ items: UsageTimelineItem[]; cursor: string | null; loading: boolean; error: boolean }>({ items: [], cursor: null, loading: true, error: false });
  const [request, setRequest] = useState<{ cursor: string | null; attempt: number }>({ cursor: null, attempt: 0 });
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 15000);
    const params = new URLSearchParams(filters);
    params.set('songId', String(songId)); params.set('limit', String(PAGE_SIZE));
    if (request.cursor) params.set('cursor', request.cursor);
    void fetch('/api/statistics/song-usage?' + params, { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('Unavailable');
        const data = await response.json() as { items: UsageTimelineItem[]; nextCursor: string | null };
        if (!Array.isArray(data.items) || !(data.nextCursor === null || typeof data.nextCursor === 'string')) throw new Error('Invalid history');
        if (active) setState(previous => ({ items: request.cursor ? [...previous.items, ...data.items.filter(item => !previous.items.some(row => row.eventSongId === item.eventSongId))] : data.items, cursor: data.nextCursor, loading: false, error: false }));
      }).catch(() => { if (active) setState(previous => ({ ...previous, loading: false, error: true })); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; controller.abort(); clearTimeout(timeout); };
  }, [songId, filters, request]);
  return <>
    <div className={styles.usageTimeline}>
      {state.items.map(item => <Link key={item.eventSongId} href={item.eventPath}>
        <span className={`${styles.timelineDot} ${styles[`timeline_${item.status}`]}`}/>
        <span><b>{item.eventTitle}</b><small>{labels[item.status]} · {eventKindLabel(item.eventKind)}</small></span>
        <time>{dateFormat.format(new Date(item.startsAt))}</time>
      </Link>)}
    </div>
    <div className={styles.timelineControls}>
      {state.loading && <p role="status">Cargando historial…</p>}
      {state.error && <p role="alert">No se pudo cargar el historial. Puedes reintentar.</p>}
      {!state.loading && !state.error && state.items.length === 0 && <p>No hay apariciones en el período y tipo de actividad seleccionados.</p>}
      {!state.loading && (state.error || state.cursor) && <button type="button" onClick={() => { setState(previous => ({ ...previous, loading: true, error: false })); setRequest(previous => ({ cursor: state.error ? previous.cursor : state.cursor, attempt: previous.attempt + 1 })); }}>{state.error ? 'Reintentar' : 'Cargar más historial'}</button>}
    </div>
  </>;
}
