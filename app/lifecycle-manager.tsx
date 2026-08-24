'use client';

import { useEffect, useMemo, useState } from 'react';
import { AppLink as Link } from './ui/app-link';
import { isJsonRecord, jsonString, readJsonRecord } from '../lib/http-json';
import { ConfirmationDialog } from './ui/confirmation-dialog';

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
      .then(async response=>{const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos cargar los himnos.');setSongs(Array.isArray(data.songs)?data.songs.filter(isManagedSong):[]);})
      .catch(reason=>setError(reason instanceof Error?reason.message:'No pudimos cargar los himnos.'))
      .finally(()=>setLoading(false));
  },[state]);

  const filtered=useMemo(()=>{const value=query.trim().toLocaleLowerCase('es');return value?songs.filter(song=>song.title.toLocaleLowerCase('es').includes(value)||song.authors.some(author=>author.toLocaleLowerCase('es').includes(value))):songs;},[query,songs]);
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
    try{const response=await fetch(`/api/songs/${encodeURIComponent(song.id)}/trash`,{method:'POST',headers:{Accept:'application/json','X-Confirm-Delete':trashPhrase}});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos enviar el himno a la papelera.');setSongs(current=>current.filter(item=>item.id!==song.id));setPending(null);setTrashPhrase('');}
    catch(reason){setPending(null);setTrashPhrase('');setError(reason instanceof Error?reason.message:'No pudimos completar la acción.');}
    finally{setBusy('');}
  };

  return <main className="trash-shell">
    <header className="trash-header"><Link href="/" className="composer-brand"><img src="/brand/ibgi.svg" alt="IBGI"/></Link><Link href="/" className="secondary">← Volver a la biblioteca</Link></header>
    {undo&&<div className="action-toast lifecycle-toast" role="status"><span>{undo.message}</span><button disabled={Boolean(busy)} onClick={undoStatus}>Deshacer</button><button aria-label="Cerrar mensaje" onClick={()=>setUndo(null)}>×</button></div>}
    <section className="trash-content lifecycle-content">
      <p className="eyebrow">ADMINISTRACIÓN DEL REPERTORIO</p><h1>{archived?'Archivo':'Borradores'}</h1>
      <p>{archived?'Himnos conservados fuera del repertorio activo. Puedes editarlos o restaurarlos cuando vuelvan a utilizarse.':'Himnos en preparación que todavía no aparecen en la biblioteca principal.'}</p>
      {error&&<div className="form-alert" role="alert"><b>No pudimos completar la acción</b><span>{error}</span></div>}
      <div className="lifecycle-toolbar"><label className="lifecycle-search"><span>Buscar</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Buscar por título o autor…"/></label><span className="lifecycle-total">{songs.length} {songs.length===1?'himno':'himnos'}</span></div>
      <div className="trash-card">{loading?<p className="trash-empty">Cargando…</p>:filtered.length===0?<div className="trash-empty"><b>{query?'No encontramos resultados':archived?'El archivo está vacío':'No hay borradores'}</b><p>{query?'Prueba con otra búsqueda.':archived?'Los himnos que archives aparecerán aquí.':'Crea un himno y elige “Guardar borrador”.'}</p></div>:filtered.map(song=><article className="trash-row" key={song.id}>
        <span className="trash-icon">{archived?'▤':'✎'}</span>
        <div className="lifecycle-song-info"><span className={`state-badge ${archived?'state-archived':'state-draft'}`}>{archived?'Archivado':'Borrador'}</span><h2>{song.title}</h2><p>{song.authors.join(' · ')||'Autoría pendiente'}</p><small>{archived&&song.archivedAt?`Archivado ${formatDate(song.archivedAt)}`:`Actualizado ${formatDate(song.updatedAt??song.createdAt)}`}{archived&&song.archiveReason?` · ${song.archiveReason}`:''}</small>{!archived&&<MissingData song={song}/>}</div>
        <div className="trash-actions"><Link className="secondary lifecycle-link" href={`/hymnos/${encodeURIComponent(song.id)}/editar`}>Editar</Link><button className="primary" disabled={busy===song.id} onClick={()=>setPending({song,kind:'status'})}>{archived?'Restaurar':'Publicar'}</button><button className="danger-button" disabled={busy===song.id} onClick={()=>{setPending({song,kind:'trash'});setTrashPhrase('');}}>Papelera</button></div>
      </article>)}</div>
      <p className="trash-note">Solo administradores y coordinadores pueden acceder a esta sección. Todas las transiciones quedan registradas.</p>
    </section>
    <ConfirmationDialog open={pending!==null} title={pending?.kind==='trash'?`Mover “${pending.song.title}” a la papelera`:archived?`Restaurar “${pending?.song.title}”`:`Publicar “${pending?.song.title}”`} description={pending?.kind==='trash'?'El himno dejará esta sección y podrá restaurarse posteriormente desde la Papelera.':archived?'El himno volverá a estar disponible en la biblioteca pública.':'El himno quedará visible para todas las personas que visiten la biblioteca.'} confirmLabel={pending?.kind==='trash'?'Mover a papelera':archived?'Restaurar himno':'Publicar himno'} tone={pending?.kind==='trash'?'danger':'default'} busy={Boolean(busy)} confirmDisabled={pending?.kind==='trash'&&trashPhrase!=='BORRAR'} onCancel={()=>{setPending(null);setTrashPhrase('');}} onConfirm={()=>pending?.kind==='trash'?void trash():void statusAction()}>{pending?.kind==='trash'&&<label className="repertoire-confirm-field"><span>Escribe BORRAR para confirmar</span><input value={trashPhrase} autoComplete="off" spellCheck={false} onChange={event=>setTrashPhrase(event.target.value)} placeholder="BORRAR"/></label>}</ConfirmationDialog>
  </main>;
}

function MissingData({song}:{song:ManagedSong}){const missing=[!song.authors.length?'autoría':'',!song.hasLyrics?'letra':'',!song.musicalKey?'tonalidad':'',!song.timeSignature?'compás':'',!song.resourceCount?'recursos':''].filter(Boolean);return <div className="draft-readiness"><b>{missing.length?`Pendiente: ${missing.join(', ')}`:'Ficha esencial completa'}</b></div>;}
async function changeStatus(song:ManagedSong,action:'publish'|'draft'|'archive'|'restore',reason=''){const response=await fetch(`/api/songs/${encodeURIComponent(song.id)}/status`,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({action,reason})});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos completar la acción.');}
function isManagedSong(value:unknown):value is ManagedSong{return isJsonRecord(value)&&typeof value.id==='string'&&typeof value.title==='string'&&Array.isArray(value.authors)&&value.authors.every(author=>typeof author==='string')&&typeof value.musicalKey==='string'&&typeof value.timeSignature==='string'&&typeof value.hasLyrics==='boolean'&&typeof value.resourceCount==='number'&&typeof value.archiveReason==='string';}
function formatDate(value:string|null){return value?new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'';}
