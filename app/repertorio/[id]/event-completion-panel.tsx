'use client';

import { type EventKind } from '../../../lib/event-kinds';
import { Check, CheckCircle2, History, Music2, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useImperativeHandle, useMemo, useState, type Ref } from 'react';
import type { SongOutcomeStatus } from '../../../lib/event-completion';
import { jsonString, readJsonRecord } from '../../../lib/http-json';
import { ConfirmationDialog } from '../../ui/confirmation-dialog';
import styles from './event-completion-panel.module.css';

type CompletionSong = {
  eventSongId: number;
  songId: number;
  title: string;
  musicalKey: string;
  status: SongOutcomeStatus;
};

type CompletionPayload = {
  event: { id: number; kind: EventKind; status: 'draft' | 'published' | 'cancelled' | 'completed' };
  songs: CompletionSong[];
};

export type CompletionHandle = { save: () => Promise<void>; finalize?: () => Promise<void>; canFinalize?: () => boolean };
export function EventCompletionPanel({ ref, eventId, attendanceReady, onStatusChange, onDirtyChange, onLoadingChange, onBusyChange, onReadyChange, savingAll, onSaveAll }: { ref?: Ref<CompletionHandle>; eventId: number; attendanceReady: boolean; onStatusChange?: (status: CompletionPayload['event']['status']) => void; onDirtyChange: (dirty: boolean) => void; onLoadingChange: (loading: boolean) => void; onBusyChange: (busy: boolean) => void; onReadyChange?: (ready: boolean) => void; savingAll: boolean; onSaveAll: () => Promise<boolean> }) {
  const [payload, setPayload] = useState<CompletionPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  useEffect(() => onLoadingChange(loading), [loading, onLoadingChange]);
  useEffect(() => onBusyChange(busy), [busy, onBusyChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/completion`, { cache: 'no-store' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cargar el registro del evento.');
      setPayload(body as CompletionPayload);
      setDirty(false);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No pudimos cargar el registro del evento.');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const pendingSongs = useMemo(() => payload?.songs.filter(song => song.status === 'pending').length ?? 0, [payload]);
  const performedSongs = useMemo(() => payload?.songs.filter(song => song.status === 'performed').length ?? 0, [payload]);
  const completed = payload?.event.status === 'completed';
  const editable = payload?.event.status === 'published' && !busy && !savingAll;
  const ready = pendingSongs === 0 && (payload?.songs.length ?? 0) > 0;
  useEffect(() => onReadyChange?.(ready), [ready, onReadyChange]);

  function setOutcome(eventSongId: number, status: SongOutcomeStatus) {
    if (!editable) return;
    setPayload(current => current ? { ...current, songs: current.songs.map(song => song.eventSongId === eventSongId ? { ...song, status } : song) } : current);
    setDirty(true);
    setConfirmOpen(false);
    setNotice('');
  }

  function markAllPerformed() {
    if (!editable) return;
    setPayload(current => current ? { ...current, songs: current.songs.map(song => ({ ...song, status: 'performed' })) } : current);
    setDirty(true);
    setConfirmOpen(false);
    setNotice('');
  }

  async function saveOutcomes() {
    if (!payload || loading) throw new Error('El repertorio todavía no se ha cargado.');
    if (!dirty) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/completion`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outcomes: payload.songs.map(song => ({ eventSongId: song.eventSongId, status: song.status })) }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar el resultado de las alabanzas.');
      setDirty(false);
      if (!savingAll) setNotice(jsonString(body.message) || 'Resultado guardado.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No pudimos guardar el resultado de las alabanzas.');
      throw saveError;
    } finally {
      setBusy(false);
    }
  }

  async function changeCompletion(action: 'complete' | 'reopen') {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (action === 'complete' && !await onSaveAll()) return;
      setBusy(true);
      const response = await fetch(`/api/repertoire/${eventId}/completion`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos actualizar la actividad.');
      const nextStatus = String(body.status) as CompletionPayload['event']['status'];
      setPayload(current => current ? { ...current, event: { ...current.event, status: nextStatus } } : current);
      onStatusChange?.(nextStatus);
      setConfirmOpen(false);
      setNotice(jsonString(body.message) || 'Actividad actualizada.');
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : 'No pudimos actualizar la actividad.');
    } finally {
      setBusy(false);
    }
  }

  async function finalize() {
    if (!ready || payload?.event.status !== 'published') return;
    const response = await fetch(`/api/repertoire/${eventId}/completion`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'complete' }),
    });
    const body = await readJsonRecord(response);
    if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos finalizar el repertorio.');
    const nextStatus = String(body.status) as CompletionPayload['event']['status'];
    setPayload(current => current ? { ...current, event: { ...current.event, status: nextStatus } } : current);
    onStatusChange?.(nextStatus);
  }

  useImperativeHandle(ref, () => ({
    save: saveOutcomes,
    finalize,
    canFinalize: () => ready && payload?.event.status === 'published',
  }));
  if (loading) return <section className={styles.loading} aria-live="polite">Preparando cierre de la actividad…</section>;
  if (!payload) return <section className={styles.page} role="alert">{error || 'No pudimos cargar el repertorio.'}<button type="button" onClick={() => void load()}>Reintentar</button></section>;
  if (payload.event.kind === 'rehearsal') return null;

  return <><section className={styles.page} aria-labelledby="completion-title">
    <header className={styles.heading}>
      <div><p className="eyebrow">REGISTRO DEL EVENTO</p><h2 id="completion-title">Alabanzas interpretadas</h2><p>Confirma lo que realmente ocurrió. Solo las alabanzas marcadas como interpretadas alimentarán las estadísticas.</p></div>
      <span className={`${styles.state} ${completed ? styles.completed : ''}`}>{completed ? <CheckCircle2 size={16}/> : <History size={16}/>} {completed ? 'Repertorio finalizado' : `${performedSongs}/${payload.songs.length} interpretadas`}</span>
    </header>

    {error && <div className={styles.error} role="alert">{error}<button type="button" onClick={() => setError('')}>Cerrar</button></div>}
    {notice && <div className={styles.notice} role="status">{notice}</div>}

    <div className={styles.toolbar}><p>{pendingSongs > 0 ? `${pendingSongs} ${pendingSongs === 1 ? 'alabanza pendiente' : 'alabanzas pendientes'} de confirmar.` : 'Todas las alabanzas tienen un resultado.'}</p>{editable && <button type="button" onClick={markAllPerformed}><Check size={14}/> Todas se cantaron</button>}</div>
    <div className={styles.songList}>
      {payload.songs.map((song, index) => <article key={song.eventSongId} className={styles.song}>
        <span className={styles.order}>{String(index + 1).padStart(2, '0')}</span>
        <span className={styles.songName}><Music2 size={15}/><span><b>{song.title}</b>{song.musicalKey && <small>{song.musicalKey}</small>}</span></span>
        <div className={styles.outcomes} role="group" aria-label={`Resultado de ${song.title}`}>
          <button type="button" disabled={!editable} className={song.status === 'performed' ? styles.selected : ''} onClick={() => setOutcome(song.eventSongId, 'performed')}><Check size={13}/> Se cantó</button>
          <button type="button" disabled={!editable} className={song.status === 'skipped' ? styles.skipped : ''} onClick={() => setOutcome(song.eventSongId, 'skipped')}><X size={13}/> No se cantó</button>
        </div>
      </article>)}
    </div>

    {payload.event.status === 'published' ? <footer className={styles.footer}>
      <div className={styles.readiness}>
        <span className={attendanceReady ? styles.ready : ''}><CheckCircle2 size={14}/> {attendanceReady ? 'Asistencia guardada' : 'Asistencia pendiente · puede completarse después'}</span>
        <span className={pendingSongs === 0 && !dirty ? styles.ready : ''}><CheckCircle2 size={14}/> Alabanzas confirmadas</span>
      </div>
    </footer> : completed ? <footer className={styles.completedFooter}><p>Este registro ya puede utilizarse en los indicadores de Himnodia.</p><button className="secondary" type="button" disabled={busy || savingAll} onClick={() => void changeCompletion('reopen')}><RotateCcw size={14}/> Reabrir para corregir</button></footer> : <div className={styles.blocked}>Publica la actividad para registrar su resultado final.</div>}
  </section><ConfirmationDialog open={confirmOpen} title="Finalizar repertorio" description="Se guardarán los cambios de ambas pestañas y se finalizará el repertorio. La asistencia que siga pendiente podrá completarse después." confirmLabel="Guardar y finalizar" busy={busy || savingAll} onCancel={() => setConfirmOpen(false)} onConfirm={() => void changeCompletion('complete')}/></>;
}
