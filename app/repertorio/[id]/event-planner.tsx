'use client';

import { ArrowLeft, CalendarDays, Download, ExternalLink, GripVertical, Music2, Pencil, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { jsonString, readJsonRecord } from '../../../lib/http-json';
import { musicalKeyName } from '../../../lib/musical-keys';
import { ConfirmationDialog } from '../../ui/confirmation-dialog';
import { AppLink } from '../../ui/app-link';

type EventDetail = { id:number; kind:'service'|'conference'|'rehearsal'; title:string; startsAt:string; endsAt:string|null; allDay:boolean; location:string; status:'draft'|'published'|'cancelled'|'completed' };
type Section = { id:number; kind:string; title:string; startsAt:string|null; position:number };
type EventSong = { id:number; sectionId:number|null; songId:number; title:string; authors:string[]; instrumentation:string; musicalKey:string; notes:string; position:number };
type AvailableSong = { id:number; title:string; authors:string[]; musicalKey:string; lastEventAt:string|null; lastEventKind:'service'|'conference'|null };
type PlannerPayload = { canEdit:boolean; event:EventDetail; sections:Section[]; songs:EventSong[]; availableSongs:AvailableSong[] };
type ProgramItem = { type:'section'; position:number; id:number; value:Section }|{ type:'song'; position:number; id:number; value:EventSong };
type ShareTemplate = 'himnodia'|'traditional';

const sectionPresets = [
  ['welcome','Bienvenida y oración'],['prayer','Oración'],['locution','Locución'],['scripture','Lectura bíblica'],['sermon','Sermón'],['offering','Ofrenda'],['closing','Oración pastoral y cierre'],['session','Sesión'],['custom','Sección personalizada'],
] as const;

export default function EventPlanner({ eventId, canEdit, viewMode=false }: { eventId:number; canEdit:boolean; viewMode?:boolean }) {
  const [data,setData]=useState<PlannerPayload|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [sectionKind,setSectionKind]=useState('welcome');
  const [sectionTitle,setSectionTitle]=useState('Bienvenida y oración');
  const [selectedSong,setSelectedSong]=useState('');
  const [songPickerMode,setSongPickerMode]=useState<'search'|'library'>('search');
  const [songQuery,setSongQuery]=useState('');
  const [songNotes,setSongNotes]=useState('');
  const [removeSong,setRemoveSong]=useState<EventSong|null>(null);
  const [removeSection,setRemoveSection]=useState<Section|null>(null);
  const [editingSection,setEditingSection]=useState<Section|null>(null);
  const [editingSectionTitle,setEditingSectionTitle]=useState('');
  const [ordering,setOrdering]=useState(false);
  const [draggedKey,setDraggedKey]=useState<string|null>(null);
  const [dropIndex,setDropIndex]=useState<number|null>(null);

  const load=useCallback(async()=>{setLoading(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}`,{cache:'no-store'});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos cargar la actividad.');setData(body as PlannerPayload);}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos cargar la actividad.');}finally{setLoading(false);}},[eventId]);
  useEffect(()=>{const timer=window.setTimeout(()=>void load(),0);return()=>window.clearTimeout(timer);},[load]);

  const programItems=useMemo<ProgramItem[]>(()=>[
    ...(data?.sections??[]).map(section=>({type:'section' as const,position:section.position,id:section.id,value:section})),
    ...(data?.songs??[]).map(song=>({type:'song' as const,position:song.position,id:song.id,value:song})),
  ].sort((first,second)=>first.position-second.position||(first.type==='section'?-1:1)||first.id-second.id),[data]);
  const filteredSongs=useMemo(()=>{const query=normalize(songQuery);if(!query)return[];return(data?.availableSongs??[]).filter(song=>normalize(`${song.title} ${song.authors.join(' ')}`).includes(query)).slice(0,7);},[data,songQuery]);

  const addSection=async(event:React.FormEvent)=>{event.preventDefault();setBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}/sections`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:sectionKind,title:sectionTitle})});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos añadir la sección.');setNotice(jsonString(body.message)||'Sección añadida.');await load();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos añadir la sección.');}finally{setBusy(false);}};
  const addSong=async(event:React.FormEvent)=>{event.preventDefault();setBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}/songs`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({songId:Number(selectedSong),notes:songNotes})});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos añadir el himno.');setSelectedSong('');setSongQuery('');setSongNotes('');setNotice(jsonString(body.message)||'Himno añadido.');await load();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos añadir el himno.');}finally{setBusy(false);}};
  const changeStatus=async(action:'publish'|'draft')=>{setBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({action})});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos cambiar el estado.');if(action==='publish'&&data){window.location.assign(`/repertorio?date=${eventDateKey(data.event.startsAt)}&published=${eventId}`);return;}setNotice(jsonString(body.message)||'Estado actualizado.');await load();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos cambiar el estado.');}finally{setBusy(false);}};
  const confirmRemove=async()=>{if(!removeSong)return;setBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}/songs/${removeSong.id}`,{method:'DELETE'});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos retirar la canción.');setRemoveSong(null);setNotice(jsonString(body.message)||'Canción retirada.');await load();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos retirar la canción.');}finally{setBusy(false);}};
  const confirmRemoveSection=async()=>{if(!removeSection)return;setBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}/sections/${removeSection.id}`,{method:'DELETE'});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos retirar la sección.');setRemoveSection(null);setNotice(jsonString(body.message)||'Sección retirada.');await load();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos retirar la sección.');}finally{setBusy(false);}};
  const confirmEditSection=async()=>{if(!editingSection||!editingSectionTitle.trim())return;setBusy(true);setError('');try{const response=await fetch(`/api/repertoire/${eventId}/sections/${editingSection.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:editingSectionTitle})});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos actualizar la sección.');setEditingSection(null);setEditingSectionTitle('');setNotice(jsonString(body.message)||'Sección actualizada.');await load();}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos actualizar la sección.');}finally{setBusy(false);}};
  const saveProgramOrder=async(items:ProgramItem[])=>{if(!data||ordering)return;const previous=data;const positions=new Map(items.map((item,index)=>[programItemKey(item),index]));setOrdering(true);setError('');setData({...data,sections:data.sections.map(section=>({...section,position:positions.get(`section:${section.id}`)??section.position})),songs:data.songs.map(song=>({...song,position:positions.get(`song:${song.id}`)??song.position}))});try{const response=await fetch(`/api/repertoire/${eventId}/order`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:items.map(item=>({type:item.type,id:item.id}))})});const body=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(body.error)||'No pudimos guardar el nuevo orden.');setNotice('Orden actualizado.');}catch(reason){setData(previous);setError(reason instanceof Error?reason.message:'No pudimos guardar el nuevo orden.');}finally{setOrdering(false);}};
  const moveToIndex=(key:string,toIndex:number)=>{const fromIndex=programItems.findIndex(item=>programItemKey(item)===key);if(fromIndex<0||toIndex<0||toIndex>=programItems.length||fromIndex===toIndex)return;const next=[...programItems];const [moved]=next.splice(fromIndex,1);next.splice(toIndex,0,moved);void saveProgramOrder(next);};
  const moveToBoundary=(key:string,boundary:number)=>{const fromIndex=programItems.findIndex(item=>programItemKey(item)===key);if(fromIndex<0)return;const destination=Math.max(0,Math.min(programItems.length-1,boundary-(fromIndex<boundary?1:0)));moveToIndex(key,destination);};

  if(loading&&!data)return <main className="planner-loading"><Music2 size={28}/><p>Cargando planificación…</p></main>;
  if(error&&!data)return <main className="planner-loading"><p role="alert">{error}</p><button className="secondary" onClick={()=>void load()}>Reintentar</button><AppLink href="/repertorio">Volver al calendario</AppLink></main>;
  if(!data)return null;
  const isRehearsal=data.event.kind==='rehearsal';
  const selectedSongData=data.availableSongs.find(song=>song.id===Number(selectedSong));
  if(viewMode)return <RepertoireViewer event={data.event} items={programItems}/>;

  return <main className="planner-shell">
    <header className="planner-header">
      <AppLink href="/repertorio" className="planner-back"><ArrowLeft size={16}/> Calendario</AppLink>
      <div><p className="eyebrow">{kindLabel(data.event.kind).toUpperCase()}</p><h1>{data.event.title}</h1><p><CalendarDays size={13}/>{formatDate(data.event.startsAt)} · {formatRange(data.event)}{data.event.location?` · ${data.event.location}`:''}</p></div>
      <div className="planner-header-actions"><span className={`repertoire-status status-${data.event.status}`}>{statusLabel(data.event.status)}</span>{canEdit&&(data.event.status==='draft'?<button className="primary" disabled={busy} onClick={()=>void changeStatus('publish')}><Send size={14}/> Publicar</button>:data.event.status==='published'?<button className="secondary" disabled={busy} onClick={()=>void changeStatus('draft')}>Volver a borrador</button>:null)}</div>
    </header>
    {notice&&<div className="repertoire-notice" role="status">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
    {error&&<div className="repertoire-error" role="alert">{error}<button onClick={()=>setError('')}>Cerrar</button></div>}

    <div className="planner-layout">
      <section className="planner-program">
        <div className="planner-section-heading"><div><p className="eyebrow">ORDEN MUSICAL</p><h2>{isRehearsal?'Canciones del ensayo':'Programa del culto'}</h2>{canEdit&&programItems.length>1&&<p className="planner-order-hint"><GripVertical size={12}/> Arrastra cada elemento para cambiar su posición.</p>}</div><span>{data.songs.length} {data.songs.length===1?'himno':'himnos'}</span></div>
        {programItems.length===0&&<div className="planner-empty"><b>El programa todavía está vacío</b><p>Añade separadores visuales cuando sean necesarios e incorpora los himnos en el orden en que se utilizarán.</p></div>}
        <div className="planner-sequence">{programItems.map((item,index)=>{const key=programItemKey(item);return <div
          key={key}
          className={`planner-sortable${canEdit?' is-editable':''}${draggedKey===key?' is-dragging':''}${dropIndex===index?' drop-before':''}${dropIndex===index+1?' drop-after':''}`}
          draggable={canEdit&&!ordering}
          tabIndex={canEdit?0:undefined}
          aria-label={canEdit?`${item.type==='section'?'Sección':'Himno'} ${index+1}. Arrastra o usa las flechas arriba y abajo para cambiar su posición.`:undefined}
          onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==='ArrowUp'){event.preventDefault();moveToIndex(key,index-1);}if(event.key==='ArrowDown'){event.preventDefault();moveToIndex(key,index+1);}}}
          onDragStart={event=>{event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',key);setDraggedKey(key);}}
          onDragOver={event=>{if(!canEdit||ordering)return;event.preventDefault();event.dataTransfer.dropEffect='move';const rect=event.currentTarget.getBoundingClientRect();setDropIndex(index+(event.clientY>rect.top+rect.height/2?1:0));}}
          onDrop={event=>{event.preventDefault();const source=draggedKey||event.dataTransfer.getData('text/plain');const rect=event.currentTarget.getBoundingClientRect();const boundary=index+(event.clientY>rect.top+rect.height/2?1:0);if(source)moveToBoundary(source,boundary);setDraggedKey(null);setDropIndex(null);}}
          onDragEnd={()=>{setDraggedKey(null);setDropIndex(null);}}
        >{canEdit&&<span className="planner-drag-indicator" aria-hidden="true"><GripVertical size={15}/></span>}{item.type==='section'
          ?<SectionRow section={item.value} index={index} canEdit={canEdit} onEdit={()=>{setEditingSection(item.value);setEditingSectionTitle(item.value.title);}} onRemove={()=>setRemoveSection(item.value)}/>
          :<SongRow song={item.value} index={index} canEdit={canEdit} onRemove={()=>setRemoveSong(item.value)}/>}</div>})}
        </div>
      </section>

      {canEdit&&<aside className="planner-tools">
        {!isRehearsal&&<section><p className="eyebrow">PASO 1</p><h2>Añadir sección</h2><form onSubmit={addSection}><label><span>Tipo de sección</span><select value={sectionKind} onChange={event=>{setSectionKind(event.target.value);const preset=sectionPresets.find(item=>item[0]===event.target.value);if(preset)setSectionTitle(preset[1]);}}>{sectionPresets.map(preset=><option key={preset[0]} value={preset[0]}>{preset[1]}</option>)}</select></label><label><span>Nombre visible</span><input value={sectionTitle} maxLength={100} onChange={event=>setSectionTitle(event.target.value)}/></label><button className="secondary" disabled={busy}><Plus size={14}/> Añadir sección</button></form></section>}
        <section><p className="eyebrow">{isRehearsal?'CANCIONES':'PASO 2'}</p><h2>Añadir himno</h2><div className="planner-picker-tabs" role="tablist" aria-label="Forma de seleccionar himno"><button type="button" role="tab" aria-selected={songPickerMode==='search'} onClick={()=>setSongPickerMode('search')}>Buscar por nombre</button><button type="button" role="tab" aria-selected={songPickerMode==='library'} onClick={()=>setSongPickerMode('library')}>Ver biblioteca</button></div><form onSubmit={addSong}>{songPickerMode==='search'?<div className="planner-song-search"><label><span>Nombre del himno</span><input value={songQuery} placeholder="Escribe un título o autor…" autoComplete="off" onChange={event=>{setSongQuery(event.target.value);setSelectedSong('');}}/></label>{songQuery&&!selectedSong&&<div className="planner-song-suggestions">{filteredSongs.length?filteredSongs.map(song=><button type="button" key={song.id} onClick={()=>{setSelectedSong(String(song.id));setSongQuery(song.title);}}><span><b>{song.title}</b><small>{song.authors.join(' · ')||'Autor desconocido'}</small></span><em>{song.musicalKey||'—'}</em></button>):<p>No encontramos himnos publicados.</p>}</div>}</div>:<label><span>Biblioteca de himnos publicados</span><select required value={selectedSong} onChange={event=>setSelectedSong(event.target.value)}><option value="">Seleccionar…</option>{data.availableSongs.map(song=><option value={song.id} key={song.id}>{song.title}{song.musicalKey?` · ${song.musicalKey}`:''}</option>)}</select></label>}{selectedSongData&&<div className="planner-key-rule"><b>{selectedSongData.title}{selectedSongData.musicalKey?` (${formatMusicalKey(selectedSongData.musicalKey)})`:''}</b><p>{selectedSongData.lastEventAt?`Última vez en ${selectedSongData.lastEventKind==='conference'?'una conferencia':'un culto'}: ${formatHistoryDate(selectedSongData.lastEventAt)}.`:'Aún no registra apariciones anteriores en cultos o conferencias.'}</p></div>}<label><span>Nota para músicos <small>Opcional</small></span><input value={songNotes} maxLength={500} onChange={event=>setSongNotes(event.target.value)}/></label><button className="primary" disabled={busy||!selectedSong}><Plus size={14}/> Añadir himno</button></form></section>
      </aside>}
    </div>
    <ConfirmationDialog open={Boolean(removeSong)} title="Retirar canción" description={`¿Quieres retirar “${removeSong?.title??''}” de esta actividad? El himno permanecerá intacto en la biblioteca.`} confirmLabel="Retirar" tone="danger" busy={busy} onCancel={()=>setRemoveSong(null)} onConfirm={()=>void confirmRemove()}/>
    <ConfirmationDialog open={Boolean(removeSection)} title="Retirar sección" description={`¿Quieres retirar el separador “${removeSection?.title??''}”? Los himnos permanecerán en el programa como elementos independientes.`} confirmLabel="Retirar" tone="danger" busy={busy} onCancel={()=>setRemoveSection(null)} onConfirm={()=>void confirmRemoveSection()}/>
    <ConfirmationDialog open={Boolean(editingSection)} title="Editar sección" description="Actualiza el texto que se mostrará en el programa, el visor y la imagen para compartir." confirmLabel="Guardar cambios" busy={busy} confirmDisabled={!editingSectionTitle.trim()} onCancel={()=>{setEditingSection(null);setEditingSectionTitle('');}} onConfirm={()=>void confirmEditSection()}><label className="planner-edit-section-field"><span>Nombre visible</span><input value={editingSectionTitle} maxLength={100} autoFocus onChange={event=>setEditingSectionTitle(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&editingSectionTitle.trim()){event.preventDefault();void confirmEditSection();}}}/></label></ConfirmationDialog>
  </main>;
}

function RepertoireViewer({event,items}:{event:EventDetail;items:ProgramItem[]}) {
  const [template,setTemplate]=useState<ShareTemplate>('himnodia');
  let songIndex=0;
  return <main className="repertoire-viewer-shell">
    <header className="repertoire-viewer-header">
      <AppLink href={`/repertorio?date=${eventDateKey(event.startsAt)}`} className="planner-back"><ArrowLeft size={16}/> Volver al calendario</AppLink>
      <div><p className="eyebrow">REPERTORIO PUBLICADO</p><h1>{event.title}</h1><p><CalendarDays size={13}/>{formatDate(event.startsAt)} · {formatRange(event)}</p></div>
      <div className="repertoire-viewer-actions"><button className="secondary" onClick={()=>window.print()}><Printer size={15}/> Imprimir / PDF</button><button className="primary" onClick={()=>void downloadRepertoireImage(event,items,template)}><Download size={15}/> Descargar imagen</button></div>
    </header>
    <section className="repertoire-share-stage">
      <div className="repertoire-template-switch" role="tablist" aria-label="Modelo de presentación"><button type="button" role="tab" aria-selected={template==='himnodia'} onClick={()=>setTemplate('himnodia')}>Himnodia IBGI</button><button type="button" role="tab" aria-selected={template==='traditional'} onClick={()=>setTemplate('traditional')}>Tradicional</button></div>
      {template==='traditional'?<div className="repertoire-share-card template-traditional" aria-label={`Repertorio tradicional de ${formatDate(event.startsAt)}`}>
          <div className="repertoire-share-date">{shareDate(event.startsAt)}</div>
          {items.length===0?<div className="repertoire-share-empty">El repertorio todavía no tiene elementos.</div>:items.map(item=>item.type==='section'
            ?<div className="repertoire-share-section" key={programItemKey(item)}>{item.value.title}</div>
            :<div className={`repertoire-share-song tone-${songIndex++%2}`} key={programItemKey(item)}>{shareSongLabel(item.value)}</div>)}
        </div>:<HimnodiaShareCard event={event} items={items}/>} 
      <p className="repertoire-share-help">Esta presentación es la versión de lectura. Puedes imprimirla, guardarla como PDF o descargarla como imagen para compartir.</p>
    </section>
  </main>;
}

function HimnodiaShareCard({event,items}:{event:EventDetail;items:ProgramItem[]}) {
  let hymnNumber=0;
  return <div className="repertoire-share-card template-himnodia" aria-label={`Repertorio Himnodia IBGI de ${formatDate(event.startsAt)}`}>
    <header className="himnodia-share-brand"><img src="/brand/ibgi.svg" alt="IBGI"/><div><b>HIMNODIA IBGI</b><span>REPERTORIO CONGREGACIONAL</span></div><time>{shareDate(event.startsAt)}</time></header>
    <div className="himnodia-share-title"><span>{kindLabel(event.kind).toUpperCase()}</span><h2>{event.title}</h2><p>{formatDate(event.startsAt)} · {formatRange(event)}</p></div>
    <div className="himnodia-share-program">{items.length===0?<div className="repertoire-share-empty">El repertorio todavía no tiene elementos.</div>:items.map(item=>item.type==='section'
      ?<div className="himnodia-share-section" key={programItemKey(item)}><span>SECCIÓN</span><b>{item.value.title}</b></div>
      :<div className="himnodia-share-song" key={programItemKey(item)}><span>{String(++hymnNumber).padStart(2,'0')}</span><div><b>{item.value.title}</b><small>{item.value.instrumentation||'Participación sin definir'}</small></div><em>{item.value.musicalKey?formatMusicalKey(item.value.musicalKey):'—'}</em></div>)}</div>
    <footer>HIMNODIA IBGI · PLANIFICACIÓN MUSICAL</footer>
  </div>;
}

function SectionRow({section,index,canEdit,onEdit,onRemove}:{section:Section;index:number;canEdit:boolean;onEdit:()=>void;onRemove:()=>void}){return <div className={`planner-divider${canEdit?'':' is-readonly'}`}><span>{String(index+1).padStart(2,'0')}</span><b>{section.title}</b>{canEdit&&<div className="planner-divider-actions"><button aria-label={`Editar sección ${section.title}`} onClick={onEdit}><Pencil size={14}/></button><button aria-label={`Retirar sección ${section.title}`} onClick={onRemove}><Trash2 size={14}/></button></div>}</div>}
function SongRow({song,index,canEdit,onRemove}:{song:EventSong;index:number;canEdit:boolean;onRemove:()=>void}){return <div className={`planner-song${canEdit?'':' is-readonly'}`}><span className="planner-song-order">{String(index+1).padStart(2,'0')}</span><div><b>{song.title}</b><small>{song.instrumentation||'Participación sin definir'}{song.notes?` · ${song.notes}`:''}</small></div><span className="planner-song-key">{song.musicalKey?formatMusicalKey(song.musicalKey):'—'}<small>Ficha del himno</small></span>{canEdit&&<AppLink href={`/hymnos/db-${song.songId}/editar`} className="planner-edit-song" aria-label={`Editar ficha de ${song.title}`}><ExternalLink size={14}/></AppLink>}{canEdit&&<button className="planner-remove-song" aria-label={`Retirar ${song.title}`} onClick={onRemove}><Trash2 size={14}/></button>}</div>}
function kindLabel(value:EventDetail['kind']){return value==='service'?'Culto':value==='conference'?'Conferencia':'Ensayo';}
function statusLabel(value:EventDetail['status']){return value==='draft'?'Borrador':value==='published'?'Publicado':value==='cancelled'?'Cancelado':'Realizado';}
function formatDate(value:string){const date=new Date(value);const text=new Intl.DateTimeFormat('es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(date).replace(',','');return text.charAt(0).toUpperCase()+text.slice(1);}
function formatRange(event:EventDetail){if(event.allDay)return'Todo el día';const time=(value:string)=>new Intl.DateTimeFormat('es-CL',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(value));return event.endsAt?`${time(event.startsAt)}–${time(event.endsAt)} hrs`:`${time(event.startsAt)} hrs`;}
function normalize(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();}
function formatMusicalKey(value:string){const latin=musicalKeyName(value);return latin===value?value:`${value}/${latin}`;}
function formatHistoryDate(value:string){return new Intl.DateTimeFormat('es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(value)).replace(',','');}
function programItemKey(item:ProgramItem){return `${item.type}:${item.id}`;}
function eventDateKey(value:string){const date=new Date(value);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function shareDate(value:string){const date=new Date(value),days=['DOM','LUN','MAR','MIÉ','JUE','VIE','SÁB'],months=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;}
function shareSongLabel(song:EventSong){return `${song.title}${song.musicalKey?` (${formatMusicalKey(song.musicalKey)})`:''}`;}
async function downloadRepertoireImage(event:EventDetail,items:ProgramItem[],template:ShareTemplate){
  const canvas=template==='traditional'?renderTraditionalImage(event,items):await renderHimnodiaImage(event,items);await saveCanvas(canvas,`repertorio-${template}-${eventDateKey(event.startsAt)}.png`);
}
function renderTraditionalImage(event:EventDetail,items:ProgramItem[]){
  const width=1000,margin=44,headerHeight=92,rowHeight=52,emptyHeight=82,contentRows=Math.max(items.length,1),height=margin*2+headerHeight+(items.length?contentRows*rowHeight:emptyHeight);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');if(!context)return;
  context.fillStyle='#fff';context.fillRect(0,0,width,height);context.strokeStyle='#1b211c';context.lineWidth=3;context.strokeRect(margin,margin,width-margin*2,height-margin*2);
  context.fillStyle='#c7d9ee';context.fillRect(margin+1,margin+1,width-margin*2-2,headerHeight-1);drawCenteredText(context,shareDate(event.startsAt),width/2,margin+headerHeight/2+2,34,700,width-margin*2-40);
  let y=margin+headerHeight,songIndex=0;
  if(!items.length){context.fillStyle='#f7f7f3';context.fillRect(margin+1,y,width-margin*2-2,emptyHeight-1);drawCenteredText(context,'REPERTORIO SIN ELEMENTOS',width/2,y+emptyHeight/2,24,600,width-margin*2-40);}else for(const item of items){
    context.fillStyle=item.type==='section'?'#fff':songIndex++%2===0?'#e8e5f0':'#fae8d9';context.fillRect(margin+1,y,width-margin*2-2,rowHeight);
    context.strokeStyle='#d8d8d2';context.lineWidth=1;context.beginPath();context.moveTo(margin,y);context.lineTo(width-margin,y);context.stroke();
    const label=item.type==='section'?item.value.title.toUpperCase():shareSongLabel(item.value);drawCenteredText(context,label,width/2,y+rowHeight/2+1,item.type==='section'?25:25,item.type==='section'?700:500,width-margin*2-36);y+=rowHeight;
  }
  return canvas;
}
async function renderHimnodiaImage(event:EventDetail,items:ProgramItem[]){
  const width=1000,margin=42,brandHeight=80,titleHeight=72,sectionHeight=40,songHeight=48,footerHeight=36,programHeight=items.length?items.reduce((total,item)=>total+(item.type==='section'?sectionHeight:songHeight),0):72,height=margin*2+brandHeight+titleHeight+programHeight+footerHeight;
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');if(!context)return;
  context.fillStyle='#f3f1ea';context.fillRect(0,0,width,height);context.fillStyle='#fbfaf5';context.strokeStyle='#c8cdc2';context.lineWidth=2;context.beginPath();context.roundRect(margin,margin,width-margin*2,height-margin*2,20);context.fill();context.stroke();context.save();context.beginPath();context.roundRect(margin,margin,width-margin*2,height-margin*2,20);context.clip();
  context.fillStyle='#35442f';context.fillRect(margin,margin,width-margin*2,brandHeight);const logo=await loadCanvasImage('/brand/ibgi.svg');if(logo){context.fillStyle='#f8f6ef';context.beginPath();context.roundRect(margin+22,margin+13,116,54,8);context.fill();context.drawImage(logo,margin+29,margin+23,102,32);}else{context.fillStyle='#fff';context.font='700 29px Georgia, serif';context.textAlign='left';context.fillText('IBGI',margin+25,margin+51);}
  context.fillStyle='#fff';context.textAlign='left';context.textBaseline='middle';context.font='700 20px Arial, sans-serif';context.fillText('HIMNODIA IBGI',margin+154,margin+31);context.fillStyle='#d9dfd4';context.font='600 10px Arial, sans-serif';context.fillText('REPERTORIO CONGREGACIONAL',margin+154,margin+51);context.textAlign='right';context.fillStyle='#fff';context.font='700 18px Arial, sans-serif';context.fillText(shareDate(event.startsAt),width-margin-24,margin+40);
  let y=margin+brandHeight;context.fillStyle='#f4f1e7';context.fillRect(margin,y,width-margin*2,titleHeight);context.fillStyle='#7b866f';context.textAlign='left';context.font='700 10px Arial, sans-serif';context.fillText(kindLabel(event.kind).toUpperCase(),margin+26,y+14);drawLeftText(context,event.title,margin+26,y+36,28,700,width-margin*2-52,'Georgia, serif');context.fillStyle='#687064';context.font='500 12px Arial, sans-serif';context.fillText(`${formatDate(event.startsAt)} · ${formatRange(event)}`,margin+26,y+59);y+=titleHeight;
  if(!items.length){context.fillStyle='#fff';context.fillRect(margin,y,width-margin*2,72);drawCenteredText(context,'REPERTORIO SIN ELEMENTOS',width/2,y+36,19,650,width-margin*2-50);y+=72;}else{let hymnNumber=0;for(const item of items){if(item.type==='section'){context.fillStyle='#e6eadf';context.fillRect(margin,y,width-margin*2,sectionHeight);context.fillStyle='#69775f';context.textAlign='left';context.font='700 9px Arial, sans-serif';context.fillText('SECCIÓN',margin+25,y+sectionHeight/2);drawLeftText(context,item.value.title.toUpperCase(),margin+105,y+sectionHeight/2,17,700,width-margin*2-130,'Arial, sans-serif');y+=sectionHeight;}else{hymnNumber+=1;context.fillStyle='#fff';context.fillRect(margin,y,width-margin*2,songHeight);context.strokeStyle='#e3e4dd';context.lineWidth=1;context.beginPath();context.moveTo(margin+22,y+songHeight);context.lineTo(width-margin-22,y+songHeight);context.stroke();context.fillStyle='#9ba294';context.textAlign='left';context.font='600 10px Arial, sans-serif';context.fillText(String(hymnNumber).padStart(2,'0'),margin+25,y+songHeight/2);drawLeftText(context,item.value.title,margin+68,y+18,17,700,width-margin*2-220,'Georgia, serif');context.fillStyle='#7b8177';context.font='500 9px Arial, sans-serif';context.fillText(item.value.instrumentation||'Participación sin definir',margin+68,y+35);context.fillStyle='#35442f';context.textAlign='right';context.font='700 14px Arial, sans-serif';context.fillText(item.value.musicalKey?formatMusicalKey(item.value.musicalKey):'—',width-margin-27,y+songHeight/2);y+=songHeight;}}}
  context.fillStyle='#35442f';context.fillRect(margin,y,width-margin*2,footerHeight);context.fillStyle='#fff';context.textAlign='center';context.font='600 12px Arial, sans-serif';context.fillText('HIMNODIA IBGI · PLANIFICACIÓN MUSICAL',width/2,y+footerHeight/2);context.restore();return canvas;
}
async function saveCanvas(canvas:HTMLCanvasElement|undefined,filename:string){if(!canvas)return;const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png',1));if(!blob)return;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);}
async function loadCanvasImage(source:string){return new Promise<HTMLImageElement|null>(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=source;});}
function drawCenteredText(context:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,weight:number,maxWidth:number){let fontSize=size;do{context.font=`${weight} ${fontSize}px Arial, sans-serif`;if(context.measureText(text).width<=maxWidth)break;fontSize-=1;}while(fontSize>15);context.fillStyle='#171b17';context.textAlign='center';context.textBaseline='middle';context.fillText(text,x,y,maxWidth);}
function drawLeftText(context:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,weight:number,maxWidth:number,family:string){let fontSize=size;do{context.font=`${weight} ${fontSize}px ${family}`;if(context.measureText(text).width<=maxWidth)break;fontSize-=1;}while(fontSize>14);context.fillStyle='#20251f';context.textAlign='left';context.textBaseline='middle';context.fillText(text,x,y,maxWidth);}
