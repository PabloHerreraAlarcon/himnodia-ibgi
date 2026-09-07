'use client';

import { useState } from 'react';
import { eventLocalDateTime, eventLocalToISO } from '../../lib/event-details';
import { jsonString, readJsonRecord } from '../../lib/http-json';
import { ConfirmationDialog } from '../ui/confirmation-dialog';

type EventDetails = { id: number; title: string; startsAt: string; endsAt: string | null; location: string; allDay: boolean };

export function EventDetailsDialog({ event, onClose, onSaved }: { event: EventDetails; onClose: () => void; onSaved: (startsAt: string) => Promise<void> }) {
  const [title, setTitle] = useState(event.title);
  const originalStart = eventLocalDateTime(event.startsAt);
  const originalEnd = event.endsAt ? eventLocalDateTime(event.endsAt) : '';
  const startDate = originalStart.slice(0, 10);
  const endDate = originalEnd.slice(0, 10) || startDate;
  const [start, setStart] = useState(originalStart.slice(11));
  const [end, setEnd] = useState(originalEnd.slice(11));
  const [location, setLocation] = useState(event.location);
  const [allDay, setAllDay] = useState(event.allDay);
  const [confirmPast, setConfirmPast] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [past] = useState(() => Date.parse(event.startsAt) < Date.now());
  async function save() {
    if (past && !confirmPast) {
      setError('Para guardar, marca la confirmación de edición de esta actividad pasada.');
      return;
    }
    setBusy(true); setError('');
    try {
      const startsAt = start === originalStart.slice(11) ? event.startsAt : eventLocalToISO(startDate + 'T' + start);
      const endsAt = end ? event.endsAt && end === originalEnd.slice(11) ? event.endsAt : eventLocalToISO(endDate + 'T' + end) : null;
      if (!startsAt || (end && !endsAt)) throw new Error('Horario no válido o ambiguo por cambio de hora en Chile. Elige otro horario.');
      if (endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) throw new Error('La hora de término debe ser posterior a la hora de inicio.');
      const previous = { title: event.title, startsAt: event.startsAt, endsAt: event.endsAt, location: event.location, allDay: event.allDay };
      const response = await fetch(`/api/repertoire/${event.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update_details', title, startsAt, endsAt, location, allDay, previous, confirmPast }) });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar los datos.');
      await onSaved(startsAt);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'No pudimos guardar los datos.'); }
    finally { setBusy(false); }
  }
  return <ConfirmationDialog open title="Editar datos de la actividad" description="Cambia nombre, horario o lugar. La fecha, el programa, las designaciones y los registros se conservarán. Horario de Chile (Santiago)." confirmLabel="Guardar datos" busy={busy} confirmDisabled={!title.trim() || !start} onCancel={onClose} onConfirm={() => void save()}>
    <div className="event-details-fields">
    <label className="repertoire-confirm-field"><span>Nombre</span><input value={title} maxLength={120} disabled={busy} onChange={e => setTitle(e.target.value)}/></label>
    <label className="repertoire-confirm-field"><span>Fecha · no editable</span><input readOnly value={startDate.split('-').reverse().join('/')}/></label>
    <label className="repertoire-confirm-field"><span>Hora de inicio</span><input type="time" value={start} disabled={busy} onChange={e => setStart(e.target.value)}/></label>
    {endDate !== startDate && <label className="repertoire-confirm-field"><span>Fecha de término · no editable</span><input readOnly value={endDate.split('-').reverse().join('/')}/></label>}
    <label className="repertoire-confirm-field"><span>Hora de término · opcional</span><input type="time" value={end} disabled={busy} onChange={e => setEnd(e.target.value)}/></label>
    <label className="repertoire-confirm-field"><span>Lugar · opcional</span><input value={location} maxLength={160} disabled={busy} onChange={e => setLocation(e.target.value)}/></label>
    <label className="repertoire-check"><input type="checkbox" checked={allDay} disabled={busy} onChange={e => setAllDay(e.target.checked)}/><span>Jornada completa</span></label>
    {past && <label className="repertoire-check"><input type="checkbox" checked={confirmPast} disabled={busy} onChange={e => setConfirmPast(e.target.checked)}/><span>Confirmo que quiero editar los datos de esta actividad pasada.</span></label>}
    {past && !confirmPast && <p>Antes de guardar, marca la confirmación de arriba.</p>}
    {error && <p role="alert" className="repertoire-form-error">{error}</p>}
    </div>
  </ConfirmationDialog>;
}
