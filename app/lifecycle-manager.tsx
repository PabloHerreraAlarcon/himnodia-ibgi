'use client';

import { useEffect, useMemo, useState } from 'react';
import { isJsonRecord, jsonString, readJsonRecord } from '../lib/http-json';
import { Alert, Badge, Button, EmptyState } from '../lib/ui-core';
import { ConfirmationDialog } from './ui/confirmation-dialog';
import { matchesSearchText } from '../lib/search';

type ManagedSong={
  id:string;title:string;authors:string[];musicalKey:string;timeSignature:string;hasLyrics:boolean;resourceCount:number;
  createdAt:string|null;updatedAt:string|null;archivedAt:string|null;archiveReason:string;
};
type UndoAction={song:ManagedSong;action:'draft'|'archive';message:string};

export default function LifecycleManager({state}:{state:'draft'|'archived'}){
  const [songs,setSongs]=useState<ManagedSong[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState('');
  const [query,setQuery]=useState('');
  const [undo,setUndo]=useState<UndoAction|null>(null);
  const [pending,setPending]=useState<{song:ManagedSong;kind:'status'|'trash'}|null>(null);
  const [trashPhrase,setTrashPhrase]=useState('');
  const archived=state==='archived';

  useEffect(()=>{
    fetch(`/api/workflow?state=${state}`,{headers:{Accept:'application/json'}})
      .then(async response=>{const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos cargar las canciones.');setSongs(Array.isArray(data.songs)?data.songs.filter(isManagedSong):[]);})
      .catch(reason=>setError(reason instanceof Error?reason.message:'No pudimos cargar las canciones.'))
      .finally(()=>setLoading(false));
  },[state]);

  const filtered=useMemo(()=>query.trim()?songs.filter(song=>matchesSearchText(query,[song.title,...song.authors])):songs,[query,songs]);
  const statusAction=async()=>{
    if(!pending)return;
    const song=pending.song;
    const action=archived?'restore':'publish';
    setBusy(song.id);setError('');
    try{
      await changeStatus(song,action);
      setSongs(current=>current.filter(item=>item.id!==song.id));
      setUndo({song,action:archived?'archive':'draft',message:archived?`“${song.title}” fue restaurado a la Biblioteca.`:`“${song.title}” fue publicado.`});
      setPending(null);
    }catch(reason){setPending(null);setError(reason instanceof Error?reason.message:'No pudimos completar la acción.');}
    finally{setBusy('');}
  };
  const undoStatus=async()=>{
    if(!undo)return;
    setBusy(undo.song.id);setError('');
    try{
      await changeStatus(undo.song,undo.action,undo.song.archiveReason);
      setSongs(current=>[...current,undo.song].sort((a,b)=>a.title.localeCompare(b.title,'es',{sensitivity:'base'})));
      setUndo(null);
    }catch(reason){setError(reason instanceof Error?reason.message:'No pudimos deshacer la acción.');}
    finally{setBusy('');}
  };
  const trash=async()=>{
    if(!pending||pending.kind!=='trash'||trashPhrase!=='BORRAR')return;
    const song=pending.song;
    setBusy(song.id);setError('');
    try{const response=await fetch(`/api/songs/${encodeURIComponent(song.id)}/trash`,{method:'POST',headers:{Accept:'application/json','X-Confirm-Delete':trashPhrase}});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos enviar la canción a la papelera.');setSongs(current=>current.filter(item=>item.id!==song.id));setPending(null);setTrashPhrase('');}
    catch(reason){setPending(null);setTrashPhrase('');setError(reason instanceof Error?reason.message:'No pudimos completar la acción.');}
    finally{setBusy('');}
  };

  return <div className="trash-shell lifecycle-shell">
    <header className="trash-header"><div><p className="eyebrow">GESTIÓN EDITORIAL</p><b>{archived?'Archivo':'Borradores'}</b></div><Button size="sm" variant="outlined" icon="arrow-left" href="/">Volver a la biblioteca</Button></header>
    {undo&&<Alert className="lifecycle-alert" tone="success" title={undo.message} onClose={()=>setUndo(null)} actions={<Button size="sm" variant="outlined" loading={Boolean(busy)} onClick={undoStatus}>Deshacer</Button>} />}
    <section className="trash-content lifecycle-content">
      <p className="eyebrow">ADMINISTRACIÓN DEL REPERTORIO</p><h1>{archived?'Archivo':'Borradores'}</h1>
      <p>{archived?'Canciones conservadas fuera del repertorio activo. Puedes editarlas o restaurarlas cuando vuelvan a utilizarse.':'Canciones en preparación que todavía no aparecen en la biblioteca principal.'}</p>
      {error&&<Alert className="lifecycle-alert" tone="danger" title="No pudimos completar la acción" onClose={()=>setError('')}>{error}</Alert>}
      <div className="lifecycle-toolbar"><label className="lifecycle-search"><span>Buscar</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Buscar por título o autor…"/></label><Badge tone="neutral" size="sm">{songs.length} {songs.length===1?'canción':'canciones'}</Badge></div>
      <div className="trash-card">{loading?<p className="trash-empty">Cargando…</p>:filtered.length===0?<EmptyState icon="document" title={query?'No encontramos resultados':archived?'El archivo está vacío':'No hay borradores'}>{query?'Prueba con otra búsqueda.':archived?'Las canciones que archives aparecerán aquí.':'Crea una canción y elige “Guardar borrador”.'}</EmptyState>:filtered.map(song=><article className="trash-row" key={song.id}>
        <span className="trash-icon">{archived?'▤':'✎'}</span>
        <div className="lifecycle-song-info"><Badge tone={archived?'neutral':'warning'} size="sm" dot>{archived?'Archivado':'Borrador'}</Badge><h2>{song.title}</h2><p>{song.authors.join(' · ')||'Autoría pendiente'}</p><small>{archived&&song.archivedAt?`Archivado ${formatDate(song.archivedAt)}`:`Actualizado ${formatDate(song.updatedAt??song.createdAt)}`}{archived&&song.archiveReason?` · ${song.archiveReason}`:''}</small>{!archived&&<MissingData song={song}/>}</div>
        <div className="trash-actions"><Button size="sm" variant="outlined" icon="edit" href={`/hymnos/${encodeURIComponent(song.id)}/editar`}>Editar</Button><Button size="sm" loading={busy===song.id} onClick={()=>setPending({song,kind:'status'})}>{archived?'Restaurar':'Publicar'}</Button><Button size="sm" variant="destructive" icon="trash" disabled={busy===song.id} onClick={()=>{setPending({song,kind:'trash'});setTrashPhrase('');}}>Papelera</Button></div>
      </article>)}</div>
      <p className="trash-note">Solo administradores y coordinadores pueden acceder a esta sección. Todas las transiciones quedan registradas.</p>
    </section>
    <ConfirmationDialog open={pending!==null} title={pending?.kind==='trash'?`Mover “${pending.song.title}” a la papelera`:archived?`Restaurar “${pending?.song.title}”`:`Publicar “${pending?.song.title}”`} description={pending?.kind==='trash'?'La canción dejará esta sección y podrá restaurarse posteriormente desde la Papelera.':archived?'La canción volverá a estar disponible en la biblioteca pública.':'La canción quedará visible para todas las personas que visiten la biblioteca.'} confirmLabel={pending?.kind==='trash'?'Mover a papelera':archived?'Restaurar canción':'Publicar canción'} tone={pending?.kind==='trash'?'danger':'default'} busy={Boolean(busy)} confirmDisabled={pending?.kind==='trash'&&trashPhrase!=='BORRAR'} onCancel={()=>{setPending(null);setTrashPhrase('');}} onConfirm={()=>pending?.kind==='trash'?void trash():void statusAction()}>{pending?.kind==='trash'&&<label className="repertoire-confirm-field"><span>Escribe BORRAR para confirmar</span><input value={trashPhrase} autoComplete="off" spellCheck={false} onChange={event=>setTrashPhrase(event.target.value)} placeholder="BORRAR"/></label>}</ConfirmationDialog>
  </div>;
}

function MissingData({song}:{song:ManagedSong}){const missing=[!song.authors.length?'autoría':'',!song.hasLyrics?'letra':'',!song.musicalKey?'tonalidad':'',!song.timeSignature?'compás':'',!song.resourceCount?'recursos':''].filter(Boolean);return <div className="draft-readiness"><b>{missing.length?`Pendiente: ${missing.join(', ')}`:'Ficha esencial completa'}</b></div>;}
async function changeStatus(song:ManagedSong,action:'publish'|'draft'|'archive'|'restore',reason=''){const response=await fetch(`/api/songs/${encodeURIComponent(song.id)}/status`,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({action,reason})});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos completar la acción.');}
function isManagedSong(value:unknown):value is ManagedSong{return isJsonRecord(value)&&typeof value.id==='string'&&typeof value.title==='string'&&Array.isArray(value.authors)&&value.authors.every(author=>typeof author==='string')&&typeof value.musicalKey==='string'&&typeof value.timeSignature==='string'&&typeof value.hasLyrics==='boolean'&&typeof value.resourceCount==='number'&&typeof value.archiveReason==='string';}
function formatDate(value:string|null){return value?new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'';}
