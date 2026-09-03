'use client';

import { Check, Clock3, RotateCcw, Save, Search, ShieldCheck, UserMinus, UsersRound } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AttendanceStatus } from '../../../lib/attendance';
import { jsonString, readJsonRecord } from '../../../lib/http-json';
import styles from './attendance-panel.module.css';
import { EventCompletionPanel } from './event-completion-panel';
import { getUserInitials } from '../../../lib/user-profile';

type AttendanceMember = {
  id: string;
  firstName: string;
  lastName: string;
  musicalCode: string | null;
  instruments: string | null;
  active: boolean;
  status: AttendanceStatus;
};

type AttendancePayload = {
  recorded: boolean;
  members: AttendanceMember[];
};

const options: { value: AttendanceStatus; label: string }[] = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'present', label: 'Presente' },
  { value: 'late', label: 'Atrasado' },
  { value: 'absent', label: 'Ausente' },
  { value: 'excused', label: 'Justificado' },
];

export type ConfirmationView = 'attendance' | 'songs';

export function AttendancePanel({ eventId, eventStatus, initialView = 'attendance', onStatusChange }: { eventId: number; eventStatus: 'draft' | 'published' | 'cancelled' | 'completed'; initialView?: ConfirmationView; onStatusChange?: (status: 'draft' | 'published' | 'cancelled' | 'completed') => void }) {
  const [members, setMembers] = useState<AttendanceMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [view, setView] = useState<ConfirmationView>(initialView);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/attendance`, { cache: 'no-store' });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cargar la asistencia.');
      const payload = body as AttendancePayload;
      setMembers(payload.members || []);
      setRecorded(Boolean(payload.recorded));
      setDirty(false);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No pudimos cargar la asistencia.');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const counts = useMemo(() => Object.fromEntries(options.map(option => [
    option.value,
    members.filter(member => member.status === option.value).length,
  ])) as Record<AttendanceStatus, number>, [members]);
  const visibleMembers = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es-CL');
    if (!normalized) return members;
    return members.filter(member => `${member.firstName} ${member.lastName} ${member.musicalCode || ''}`.toLocaleLowerCase('es-CL').includes(normalized));
  }, [members, query]);

  function setStatus(userId: string, status: AttendanceStatus) {
    setMembers(current => current.map(member => member.id === userId ? { ...member, status } : member));
    setDirty(true);
    setNotice('');
  }

  function markAllPresent() {
    setMembers(current => current.map(member => ({ ...member, status: 'present' })));
    setDirty(true);
    setNotice('');
  }

  function resetPending() {
    setMembers(current => current.map(member => ({ ...member, status: 'pending' })));
    setDirty(true);
    setNotice('');
  }

  async function save() {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/repertoire/${eventId}/attendance`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: members.map(member => ({ userId: member.id, status: member.status })) }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar la asistencia.');
      setRecorded(true);
      setDirty(false);
      setNotice(jsonString(body.message) || 'Asistencia guardada correctamente.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No pudimos guardar la asistencia.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <section className={styles.loading} aria-live="polite"><span/><p>Cargando equipo musical…</p></section>;

  const attendanceReady = recorded && !dirty && counts.pending === 0;
  const locked = eventStatus === 'cancelled';

  return <><nav className={styles.views} aria-label="Confirmación de la actividad">
    <button type="button" className={view === 'attendance' ? styles.activeView : ''} onClick={() => setView('attendance')}><UsersRound size={15}/><span><b>Asistencia</b><small>Confirmar integrantes</small></span></button>
    <button type="button" className={view === 'songs' ? styles.activeView : ''} onClick={() => setView('songs')}><Check size={15}/><span><b>Alabanzas del culto</b><small>Confirmar lo interpretado</small></span></button>
  </nav>{view === 'attendance' ? <section className={styles.page} aria-labelledby="attendance-title">
    <header className={styles.heading}>
      <div><p className="eyebrow">EQUIPO DE ALABANZA</p><h2 id="attendance-title">Asistencia</h2><p>Registra únicamente a los integrantes musicales de Himnodia.</p></div>
      <div className={styles.headingStatus}><ShieldCheck size={17}/><span>{recorded ? 'Registro guardado' : 'Sin registrar'}</span></div>
    </header>

    <div className={styles.summary} aria-label="Resumen de asistencia">
      <article><UsersRound size={17}/><span>Equipo</span><strong>{members.length}</strong></article>
      <article className={styles.present}><Check size={17}/><span>Presentes</span><strong>{counts.present}</strong></article>
      <article><Clock3 size={17}/><span>Atrasados</span><strong>{counts.late}</strong></article>
      <article><UserMinus size={17}/><span>Ausentes</span><strong>{counts.absent}</strong></article>
      <article><ShieldCheck size={17}/><span>Justificados</span><strong>{counts.excused}</strong></article>
    </div>

    <div className={styles.toolbar}>
      <label className={styles.search}><Search size={15}/><span className="sr-only">Buscar integrante</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar integrante…"/></label>
      <div className={styles.bulkActions}>
        <button type="button" disabled={locked} onClick={markAllPresent}><Check size={14}/> Todos presentes</button>
        <button type="button" disabled={locked} onClick={resetPending}><RotateCcw size={14}/> Limpiar</button>
      </div>
    </div>

    {error && <div className={styles.error} role="alert">{error}<button type="button" onClick={() => setError('')}>Cerrar</button></div>}
    {notice && <div className={styles.notice} role="status">{notice}</div>}

    {members.length === 0 ? <div className={styles.empty}><UsersRound size={25}/><h3>No hay integrantes musicales activos</h3><p>Configura sus instrumentos o capacidades desde Usuarios y roles.</p></div> : <div className={styles.list}>
      {visibleMembers.map(member => <article key={member.id} className={styles.member}>
        <span className={styles.avatar}>{initials(member)}</span>
        <span className={styles.identity}><b>{member.firstName} {member.lastName}</b><small>{member.musicalCode || 'Sin código'}{member.active ? '' : ' · Cuenta inactiva'}</small></span>
        <label className={`${styles.status} ${styles[member.status]}`}><span className="sr-only">Estado de {member.firstName} {member.lastName}</span><select value={member.status} disabled={locked} onChange={event => setStatus(member.id, event.target.value as AttendanceStatus)}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      </article>)}
      {visibleMembers.length === 0 && <div className={styles.noResults}>No encontramos integrantes con ese nombre.</div>}
    </div>}

    <footer className={styles.footer}><p>{locked ? 'No se registra asistencia en una actividad cancelada.' : counts.pending > 0 ? `${counts.pending} ${counts.pending === 1 ? 'integrante pendiente' : 'integrantes pendientes'} de confirmar.` : 'Todo el equipo tiene un estado registrado.'}</p><button className="primary" type="button" disabled={locked || saving || !dirty || members.length === 0} onClick={() => void save()}><Save size={15}/>{saving ? 'Guardando…' : 'Guardar asistencia'}</button></footer>
  </section> : <EventCompletionPanel eventId={eventId} attendanceReady={attendanceReady} onStatusChange={onStatusChange}/>}</>;
}

function initials(member: AttendanceMember) {
  return getUserInitials(member.firstName, member.lastName);
}
