'use client';

import { type EventKind, EVENT_KINDS, eventKindLabel } from '../../lib/event-kinds';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Church, Clock3, Copy, MapPin, MoreHorizontal, Music2, Plus, Trash2, UsersRound, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { readJsonRecord, jsonString } from '../../lib/http-json';
import { repertoireEventPath } from '../../lib/repertoire-paths';
import { AppLink } from '../ui/app-link';
import { ConfirmationDialog, useDialogFocus } from '../ui/confirmation-dialog';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';
import { EventDetailsDialog } from './event-details-dialog';
import { eventLocalDateTime } from '../../lib/event-details';

type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';
type CalendarEvent = {
  id: number;
  kind: EventKind;
  title: string;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  location: string;
  status: EventStatus;
  songCount: number;
  sectionCount: number;
  isHistoricalRecord?: boolean;
};

const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const shortMonths = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const weekdays = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

export default function RepertoireCalendar({ canEdit, displayName, role, initialDate, initialNotice='' }: { canEdit: boolean; displayName: string; role: 'admin' | 'coordinator' | 'musician' | 'viewer'; initialDate?:string; initialNotice?:string }) {
  const router = useRouter();
  const today = useMemo(() => initialDate?parseDateKey(initialDate):new Date(), [initialDate]);
  const [cursor, setCursor] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(() => dateKey(today));
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const calendarRequest=useRef<AbortController|null>(null);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState(initialNotice);
  const [duplicateEvent,setDuplicateEvent]=useState<CalendarEvent|null>(null);
  const [duplicateDate,setDuplicateDate]=useState('');
  const duplicateSubmitting=useRef(false);
  const [removeEvent,setRemoveEvent]=useState<CalendarEvent|null>(null);
  const [deletePhrase,setDeletePhrase]=useState('');
  const [actionBusy,setActionBusy]=useState(false);
  const [pastEditEvent,setPastEditEvent]=useState<CalendarEvent|null>(null);
  const [detailsEvent, setDetailsEvent] = useState<CalendarEvent|null>(null);
  const [actionsEventId, setActionsEventId] = useState<number|null>(null);
  useEffect(() => {
    if (actionsEventId === null) return;
    const trigger = document.querySelector<HTMLButtonElement>('.repertoire-more-trigger[aria-expanded="true"]');
    const container = trigger?.closest('.repertoire-more-actions');
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !container?.contains(event.target)) setActionsEventId(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setActionsEventId(null);
      trigger?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [actionsEventId]);

  const days = useMemo(() => calendarDays(cursor), [cursor]);
  const [rangeStart, rangeEnd] = useMemo(() => [days[0], addDays(days.at(-1)!, 1)], [days]);

  const loadEvents = useCallback(async (afterConfirmedSave = false) => {
    calendarRequest.current?.abort();
    const controller=new AbortController();
    calendarRequest.current=controller;
    const current=()=>calendarRequest.current===controller&&!controller.signal.aborted;
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ from: rangeStart.toISOString(), to: rangeEnd.toISOString() });
      const response = await fetch(`/api/repertoire?${params}`, { cache: 'no-store', signal: AbortSignal.any([controller.signal,AbortSignal.timeout(20_000)]) });
      const body = await readJsonRecord(response);
      if(!current())return;
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos cargar el calendario.');
      setEvents(Array.isArray(body.events) ? body.events as CalendarEvent[] : []);
    } catch (reason) {
      if(!current())return;
      setError(afterConfirmedSave
        ? 'Los datos se guardaron, pero no pudimos actualizar el calendario. Recarga la página; no necesitas guardar otra vez.'
        : reason instanceof Error ? reason.message : 'No pudimos cargar el calendario.');
    } finally { if(current())setLoading(false); }
  }, [rangeEnd, rangeStart]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadEvents(), 0);
    return () => {window.clearTimeout(timer);calendarRequest.current?.abort();};
  }, [loadEvents]);

  const eventsByDay = useMemo(() => {
    const grouped = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const key = dateKey(new Date(event.startsAt));
      grouped.set(key, [...(grouped.get(key) ?? []), event]);
    }
    return grouped;
  }, [events]);
  const selectedEvents = eventsByDay.get(selectedDate) ?? [];

  const moveMonth = (offset: number) => {
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + offset, 1);
    setCursor(next); setSelectedDate(dateKey(next));
  };
  const openDuplicate=(event:CalendarEvent)=>{setDuplicateEvent(event);setDuplicateDate(suggestedDuplicateDate(event));};
  const confirmDuplicate=async()=>{
    if(!duplicateEvent||!duplicateDate||duplicateSubmitting.current)return;
    duplicateSubmitting.current=true;
    setActionBusy(true);setError('');setNotice('');
    let sent=false, rejected=false, confirmed=false;
    try {
      const timing=moveEventToDate(duplicateEvent,duplicateDate);
      sent=true;
      const response=await fetch(`/api/repertoire/${duplicateEvent.id}/duplicate`,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(timing),signal:AbortSignal.timeout(20_000),
      });
      rejected=response.status>=400&&response.status<500;
      confirmed=response.ok;
      const body=await readJsonRecord(response);
      if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos duplicar la actividad.');
      setDuplicateEvent(null);
      setNotice(jsonString(body.message)||'Actividad duplicada como borrador.');
      const next=parseDateKey(duplicateDate);
      setCursor(startOfMonth(next));setSelectedDate(duplicateDate);
    } catch(reason) {
      setError(confirmed
        ? 'La copia se guardó, pero no pudimos actualizar la vista. Recarga el calendario para verla.'
        : sent&&!rejected
          ? 'No pudimos confirmar el resultado. La copia podría haberse creado. Revisa el calendario en la fecha elegida antes de volver a duplicar.'
          : reason instanceof Error?reason.message:'No pudimos duplicar la actividad.');
      setDuplicateEvent(null);
    } finally {setActionBusy(false);duplicateSubmitting.current=false;}
  };
  const confirmRemove=async()=>{if(!removeEvent||deletePhrase!=='BORRAR')return;setActionBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${removeEvent.id}`,{method:'DELETE',headers:{'X-Confirm-Delete':deletePhrase}});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos eliminar la actividad.');setRemoveEvent(null);setDeletePhrase('');setNotice(jsonString(body.message)||'Actividad eliminada.');await loadEvents();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos eliminar la actividad.');setRemoveEvent(null);setDeletePhrase('');}finally{setActionBusy(false);}};
  const confirmPastEdit=async()=>{if(!pastEditEvent)return;setActionBusy(true);setError('');try{if(pastEditEvent.status==='completed'){const response=await fetch(`/api/repertoire/${pastEditEvent.id}/completion`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'reopen'})});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos reabrir la actividad.');}const destination=repertoireEventPath(pastEditEvent);setPastEditEvent(null);router.push(destination);}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos abrir la actividad.');setPastEditEvent(null);}finally{setActionBusy(false);}};

  return <main className="repertoire-shell">
    <ResponsiveSidebar active="repertoire" signedIn canEdit={canEdit} isAdmin={role==='admin'} displayName={displayName} role={role} returnTo="/repertorio" photoUrl="/api/profile/avatar"/>

    <section className="repertoire-main">
      <header className="repertoire-header">
        <div><p className="eyebrow">PLANIFICACIÓN MUSICAL</p><h1>Repertorio {cursor.getFullYear()}</h1><p>Actividades del ministerio de música.</p></div>
        {canEdit&&<button className="primary repertoire-create" onClick={()=>setCreateOpen(true)}><Plus size={16}/> Crear actividad</button>}
      </header>

      <div className="repertoire-month-bar">
        <button className="repertoire-arrow" aria-label="Mes anterior" onClick={()=>moveMonth(-1)}><ChevronLeft size={17}/></button>
        <div className="repertoire-months" aria-label="Meses del año">{shortMonths.map((month,index)=><button key={month} className={cursor.getMonth()===index?'active':''} onClick={()=>{const next=new Date(cursor.getFullYear(),index,1);setCursor(next);setSelectedDate(dateKey(next));}}>{month}</button>)}</div>
        <button className="repertoire-arrow" aria-label="Mes siguiente" onClick={()=>moveMonth(1)}><ChevronRight size={17}/></button>
      </div>

      {notice&&<div className="repertoire-notice" role="status">{notice}<button aria-label="Cerrar aviso" onClick={()=>setNotice('')}>×</button></div>}
      {error&&<div className="repertoire-error" role="alert">{error}<button onClick={()=>void loadEvents()}>Reintentar</button></div>}

      <div className="repertoire-workspace">
        <section className="repertoire-calendar-panel" aria-busy={loading}>
          <div className="repertoire-calendar-heading"><div><p className="eyebrow">{cursor.getFullYear()}</p><h2>{monthNames[cursor.getMonth()]}</h2></div>{loading&&<span>Cargando…</span>}</div>
          <div className="repertoire-calendar-grid">
            {weekdays.map(day=><div className="repertoire-weekday" key={day}>{day}</div>)}
            {days.map(day=>{
              const key=dateKey(day), dayEvents=eventsByDay.get(key)??[], outside=day.getMonth()!==cursor.getMonth();
              return <button key={key} className={`repertoire-day${outside?' outside':''}${selectedDate===key?' selected':''}`} onClick={()=>setSelectedDate(key)} aria-label={`${formatLongDate(day)}, ${dayEvents.length} actividades`}>
                <span>{day.getDate()}</span>
                <div>{dayEvents.slice(0,2).map(event=><small className={`event-${event.kind}`} key={event.id} title={`${kindLabel(event.kind)} · ${formatTime(event.startsAt,event.allDay)} · ${event.title}`}>{event.kind==='rehearsal'?<Music2 size={11}/>:(event.kind==='conference'||event.kind==='special')?<UsersRound size={11}/>:<Church size={11}/>}<span>{formatTime(event.startsAt,event.allDay)} · {event.title}</span></small>)}{dayEvents.length>2&&<small className="event-more">+{dayEvents.length-2} más</small>}</div>
              </button>;
            })}
          </div>
        </section>

        <aside className="repertoire-day-panel">
          <div className="repertoire-day-heading"><p className="eyebrow">FECHA SELECCIONADA</p><h2>{formatSelectedDate(selectedDate)}</h2></div>
{loading?<p className="repertoire-empty">Cargando actividades…</p>:selectedEvents.length===0?<div className="repertoire-empty"><CalendarDays size={24}/><b>No hay actividades</b><p>Esta fecha todavía está libre.</p>{canEdit&&<button className="secondary" onClick={()=>setCreateOpen(true)}>Crear aquí</button>}</div>:<div className="repertoire-event-list">{selectedEvents.map(event=><article key={event.id} className={`repertoire-event event-${event.kind}`}><div className="repertoire-event-top"><span>{kindLabel(event.kind)}</span>{event.isHistoricalRecord&&<span className="repertoire-badge-historical">Histórico</span>}<small className={`repertoire-status status-${event.status}`}>{statusLabel(event.status)}</small></div><h3>{event.title}</h3><p><Clock3 size={13}/>{formatEventRange(event)}</p>{event.location&&<p><MapPin size={13}/>{event.location}</p>}<dl><div><dt>Himnos</dt><dd>{event.songCount}</dd></div><div><dt>Secciones</dt><dd>{event.sectionCount}</dd></div></dl><div className="repertoire-event-actions">{['published','completed'].includes(event.status)&&<AppLink className="primary repertoire-view-link" href={repertoireEventPath(event,true)}>Ver repertorio</AppLink>}{canEdit&&(hasEventPassed(event)?<button className="secondary repertoire-prepare-link" type="button" onClick={()=>setPastEditEvent(event)}>{event.status==='draft'?'Preparar contenido':'Editar contenido'}</button>:<AppLink className="secondary repertoire-prepare-link" href={repertoireEventPath(event)}>{event.status==='draft'?'Preparar contenido':'Editar contenido'}</AppLink>)}{canEdit&&event.kind!=='rehearsal'&&['published','completed'].includes(event.status)&&<AppLink className="secondary repertoire-confirm-link" href={`${repertoireEventPath(event)}/confirmar`}><CheckCircle2 size={14}/>{event.status==='completed'?'Revisar asistencia y repertorio':'Confirmar asistencia y repertorio'}</AppLink>}{canEdit&&<div className="repertoire-more-actions"><button className="secondary repertoire-more-trigger" aria-expanded={actionsEventId===event.id} aria-label={`Más acciones para ${event.title}`} onClick={()=>setActionsEventId(actionsEventId===event.id?null:event.id)}><MoreHorizontal size={17}/> Más acciones</button>{actionsEventId===event.id&&<div className="repertoire-more-menu"><button onClick={click=>{click.currentTarget.closest('.repertoire-more-actions')?.querySelector<HTMLButtonElement>('.repertoire-more-trigger')?.focus();setActionsEventId(null);setDetailsEvent(event)}}><CalendarDays size={14}/> Editar horario y lugar</button><button onClick={()=>{setActionsEventId(null);openDuplicate(event)}}><Copy size={14}/> Duplicar</button><button className="danger" onClick={()=>{setActionsEventId(null);setRemoveEvent(event);setDeletePhrase('')}}><Trash2 size={14}/> Eliminar</button></div>}</div>}</div></article>)}</div>}
        </aside>
      </div>
    </section>

    {createOpen&&<CreateEventDialog selectedDate={selectedDate} onClose={()=>setCreateOpen(false)} onCreated={async message=>{setCreateOpen(false);setNotice(message);await loadEvents(true);}}/>}
    {detailsEvent && <EventDetailsDialog event={detailsEvent} onClose={refresh => { setDetailsEvent(null); if (refresh) void loadEvents(); }} onSaved={async startsAt => { const key = eventLocalDateTime(startsAt).slice(0,10); setDetailsEvent(null); setNotice('Datos actualizados; programa y registros conservados.'); setSelectedDate(key); setCursor(startOfMonth(parseDateKey(key))); await loadEvents(true); }}/ >}
    <ConfirmationDialog open={Boolean(duplicateEvent)} title="Duplicar actividad" description={`Se copiarán el programa, sus secciones, himnos y notas como un nuevo borrador. Elige la fecha de “${duplicateEvent?.title??''}”.`} confirmLabel="Crear copia" busy={actionBusy} onCancel={()=>setDuplicateEvent(null)} onConfirm={()=>void confirmDuplicate()}><label className="repertoire-confirm-field"><span>Nueva fecha</span><input type="date" required value={duplicateDate} onChange={event=>setDuplicateDate(event.target.value)}/></label></ConfirmationDialog>
    <ConfirmationDialog open={Boolean(removeEvent)} title="Eliminar actividad" description={`Se eliminará “${removeEvent?.title??''}” junto con su programa. También dejará de contar en el historial de uso de los himnos. Esta acción no se puede deshacer.`} confirmLabel="Eliminar definitivamente" tone="danger" busy={actionBusy} confirmDisabled={deletePhrase!=='BORRAR'} onCancel={()=>{setRemoveEvent(null);setDeletePhrase('');}} onConfirm={()=>void confirmRemove()}><DeletePhraseField value={deletePhrase} onChange={setDeletePhrase}/></ConfirmationDialog>
    <ConfirmationDialog open={Boolean(pastEditEvent)} title="Editar una actividad pasada" description={`“${pastEditEvent?.title??''}” ya ocurrió. Si continúas, podrás modificar su programa y designaciones.${pastEditEvent?.status==='completed'?' Para proteger los indicadores, la actividad se reabrirá automáticamente y tendrás que finalizarla nuevamente.':''}`} confirmLabel="Editar de todos modos" busy={actionBusy} onCancel={()=>setPastEditEvent(null)} onConfirm={()=>void confirmPastEdit()}/>
  </main>;
}

function isDateInPast(dateKeyStr: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseDateKey(dateKeyStr);
  return target.getTime() < today.getTime();
}

function CreateEventDialog({ selectedDate, onClose, onCreated }: { selectedDate: string; onClose: () => void; onCreated: (message: string) => Promise<void> }) {
  const [kind,setKind]=useState<EventKind>('service');
  const [title,setTitle]=useState('Culto general');
  const [date,setDate]=useState(selectedDate);
  const [start,setStart]=useState('11:00');
  const [end,setEnd]=useState('13:00');
  const [location,setLocation]=useState('');
  const [allDay,setAllDay]=useState(false);
  const [inviteAll,setInviteAll]=useState(false);
  const [isHistoricalRecord, setIsHistoricalRecord] = useState(() => isDateInPast(selectedDate));
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const submitting=useRef(false);
  const outcomeLocked=useRef(false);
  const [needsReview,setNeedsReview]=useState(false);
  const dialogRef=useDialogFocus(true,busy,onClose);

  const chooseKind=(value:EventKind)=>{setKind(value);setTitle(value==='special'?'':value==='service'?'Culto general':value==='conference'?'Conferencia':'Ensayo musical');setStart(value==='rehearsal'?'18:30':value==='conference'?'09:00':'11:00');setEnd(value==='rehearsal'?'21:00':value==='conference'?'19:00':'13:00');setAllDay(false);setInviteAll(value==='rehearsal');};
  const onDateChange=(value:string)=>{
    setDate(value);
    setIsHistoricalRecord(isDateInPast(value));
  };
  const submit=async(event:React.FormEvent)=>{
    event.preventDefault();
    if(submitting.current||outcomeLocked.current)return;
    submitting.current=true;setBusy(true);setError('');
    let sent=false,rejected=false,confirmed=false;
    try{
      const startsAt=localDateTime(date,start),endsAt=end?localDateTime(date,end):null;
      const body=JSON.stringify({kind,title,startsAt:startsAt.toISOString(),endsAt:endsAt?.toISOString(),location,allDay,inviteAll,isHistoricalRecord});
      const signal=AbortSignal.timeout(20_000);
      sent=true;
      const response=await fetch('/api/repertoire',{method:'POST',headers:{'Content-Type':'application/json'},body,signal});
      rejected=response.status>=400&&response.status<500;confirmed=response.ok;
      const result=await readJsonRecord(response);
      if(!response.ok)throw new Error(jsonString(result.error)||'No pudimos crear la actividad.');
      outcomeLocked.current=true;
      await onCreated(jsonString(result.message)||'Actividad creada.');
    }catch(reason){
      if(confirmed||(sent&&!rejected)){
        outcomeLocked.current=true;setNeedsReview(true);
        setError(confirmed?'La actividad se creó, pero no pudimos actualizar la vista. Cierra esta ventana y recarga el calendario.':`No pudimos confirmar el resultado. La actividad podría haberse creado. Cierra esta ventana y revisa el calendario en la fecha ${date} antes de volver a crearla.`);
      }else setError(reason instanceof Error?reason.message:'No pudimos crear la actividad.');
    }finally{submitting.current=false;setBusy(false);}
  };

  return <div className="repertoire-dialog-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget&&!submitting.current)onClose();}}>
    <section ref={dialogRef} tabIndex={-1} className="repertoire-dialog" role="dialog" aria-modal="true" aria-busy={busy} aria-labelledby="create-event-title">
      <header><div><p className="eyebrow">NUEVA ACTIVIDAD</p><h2 id="create-event-title">Añadir al calendario</h2></div><button className="repertoire-dialog-close" aria-label="Cerrar" disabled={busy} onClick={onClose}><X size={18}/></button></header>
      <form onSubmit={submit}>
        <label><span>Tipo de actividad</span><select value={kind} onChange={event=>chooseKind(event.target.value as EventKind)}>{EVENT_KINDS.map(value=><option key={value} value={value}>{eventKindLabel(value)}</option>)}</select></label>
        <label><span>Nombre</span><input value={title} placeholder={kind==='special'?'Ej. Aniversario IBGI o encuentro de jóvenes':undefined} maxLength={120} required onChange={event=>setTitle(event.target.value)}/></label>
        <div className="repertoire-form-row"><label><span>Fecha</span><input type="date" value={date} required onChange={event=>onDateChange(event.target.value)}/></label><label><span>Inicio</span><input type="time" value={start} required onChange={event=>setStart(event.target.value)}/></label><label><span>Término</span><input type="time" value={end} onChange={event=>setEnd(event.target.value)}/></label></div>
        {isDateInPast(date) && (
          <div className="repertoire-record-type-box">
            <span className="repertoire-record-type-title">REGISTRO DE LA ACTIVIDAD</span>
            <div className="repertoire-radio-group">
              <label className="repertoire-radio-label">
                <input
                  type="radio"
                  name="recordType"
                  checked={!isHistoricalRecord}
                  onChange={() => setIsHistoricalRecord(false)}
                />
                <span>Actividad operativa</span>
              </label>
              <label className="repertoire-radio-label">
                <input
                  type="radio"
                  name="recordType"
                  checked={isHistoricalRecord}
                  onChange={() => setIsHistoricalRecord(true)}
                />
                <span><strong>Registro histórico</strong></span>
              </label>
            </div>
            <p className="repertoire-record-type-hint">
              {isHistoricalRecord
                ? 'Registro histórico: reconstruye una actividad realizada anteriormente y permite utilizar integrantes que pertenecían anteriormente al ministerio.'
                : 'Actividad operativa habitual. No incluye integrantes históricos en las opciones de designación.'}
            </p>
          </div>
        )}
        <label><span>Lugar <small>Opcional</small></span><input value={location} maxLength={160} onChange={event=>setLocation(event.target.value)}/></label>
        {(kind==='conference'||kind==='special')&&<label className="repertoire-check"><input type="checkbox" checked={allDay} onChange={event=>setAllDay(event.target.checked)}/><span>Evento de jornada completa</span></label>}
        {kind==='rehearsal'&&<label className="repertoire-check"><input type="checkbox" checked={inviteAll} onChange={event=>setInviteAll(event.target.checked)}/><span>Convocar inicialmente a todo el equipo</span></label>}
        {error&&<p className="repertoire-form-error" role="alert">{error}</p>}
        <footer><button type="button" className="secondary" disabled={busy} onClick={onClose}>{needsReview?'Cerrar':'Cancelar'}</button><button type="submit" className="primary" disabled={busy||needsReview}>{busy?'Creando…':'Crear borrador'}</button></footer>
      </form>
    </section>
  </div>;
}

function calendarDays(month:Date){const first=startOfMonth(month);const offset=(first.getDay()+6)%7;const start=addDays(first,-offset);return Array.from({length:42},(_,index)=>addDays(start,index));}
function startOfMonth(value:Date){return new Date(value.getFullYear(),value.getMonth(),1);}
function addDays(value:Date,amount:number){return new Date(value.getFullYear(),value.getMonth(),value.getDate()+amount);}
function dateKey(value:Date){return `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;}
function parseDateKey(value:string){const [year,month,day]=value.split('-').map(Number);return new Date(year,month-1,day);}
function suggestedDuplicateDate(event:CalendarEvent){const date=new Date(event.startsAt);date.setDate(date.getDate()+7);return dateKey(date);}
function moveEventToDate(event:CalendarEvent,dateKeyValue:string){const target=parseDateKey(dateKeyValue),source=new Date(event.startsAt);target.setHours(source.getHours(),source.getMinutes(),source.getSeconds(),0);const duration=event.endsAt?new Date(event.endsAt).getTime()-source.getTime():null;return{startsAt:target.toISOString(),endsAt:duration===null?null:new Date(target.getTime()+duration).toISOString()};}
function localDateTime(date:string,time:string){const [year,month,day]=date.split('-').map(Number);const [hours,minutes]=time.split(':').map(Number);return new Date(year,month-1,day,hours,minutes);}
function formatLongDate(value:Date){return new Intl.DateTimeFormat('es-CL',{weekday:'long',day:'numeric',month:'long'}).format(value);}
function formatSelectedDate(value:string){const [year,month,day]=value.split('-').map(Number);const formatted=new Intl.DateTimeFormat('es-CL',{weekday:'long',day:'numeric',month:'long'}).format(new Date(year,month-1,day)).replace(',','');return formatted.charAt(0).toUpperCase()+formatted.slice(1);}
function formatTime(value:string,allDay:boolean){return allDay?'Todo el día':new Intl.DateTimeFormat('es-CL',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(value));}
function formatEventRange(event:CalendarEvent){const start=formatTime(event.startsAt,event.allDay);if(event.allDay||!event.endsAt)return start;return `${start}–${formatTime(event.endsAt,false)} hrs`;}
function hasEventPassed(event:CalendarEvent){return new Date(event.endsAt??event.startsAt).getTime()<Date.now();}
function kindLabel(kind:EventKind){return eventKindLabel(kind);}
function statusLabel(status:EventStatus){return status==='draft'?'Borrador':status==='published'?'Publicado':status==='cancelled'?'Cancelado':'Realizado';}
function DeletePhraseField({value,onChange}:{value:string;onChange:(value:string)=>void}){return <label className="repertoire-confirm-field"><span>Escribe BORRAR para confirmar</span><input value={value} autoComplete="off" spellCheck={false} onChange={event=>onChange(event.target.value)} placeholder="BORRAR"/></label>;}
