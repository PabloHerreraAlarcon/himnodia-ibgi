'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AppLink as Link } from '../../ui/app-link';
import { musicalKeyOptions } from '../../../lib/musical-keys';
import { participationOptions } from '../../../lib/participation';
import { timeSignatureOptions } from '../../../lib/time-signatures';
import { isJsonRecord, jsonString, readJsonRecord } from '../../../lib/http-json';
import { Alert, Badge, Button } from '../../../lib/ui-core';
import { ConfirmationDialog } from '../../ui/confirmation-dialog';

type Visibility = 'public' | 'private';
type Upload = { id: string; file: File; label: string; kind: 'score' | 'chords' | 'audio'; visibility: Visibility };
type DriveResource = { id: string; url: string; label: string; kind: 'score' | 'chords' | 'audio'; visibility: Visibility };
export type ExistingResource = { id: number; label: string; kind: 'score' | 'chords' | 'audio'; visibility: Visibility; source: 'drive' | 'upload' };
export type ResearchSourceInput={title:string;publisher:string;url:string;supports:string;notes:string};
export type EditableHymn = { revision:string;id:string;state:'active'|'draft'|'archived';title:string;originalTitle:string;authors:string[];translator:string;year:string;category:'hymn'|'worship'|'exaltation';instrumentation:string;musicalKey:string;timeSignature:string;bpm:number|null;scripture:string[];themes:string[];lyrics:string;history:string;researchSources:ResearchSourceInput[];directorNotes:string;requiresAttention?:boolean;youtubeUrl:string;resources:ExistingResource[] };

const initialCatalogs={titles:['Santo, Santo, Santo','Castillo fuerte es nuestro Dios','Oh, criaturas del Señor','En Cristo solamente'],contributors:['Reginald Heber','Juan Bautista Cabrera','Martín Lutero','Federico Fliedner','Francisco de Asís','William H. Draper','Vicente Mendoza','Keith Getty','Stuart Townend','Equipo Himnodia IBGI'],themes:['Santidad de Dios','Trinidad','Adoración','Confianza','Soberanía de Dios','Perseverancia','Creación','Alabanza','Providencia','Evangelio','Cristología','Gracia']};

function TagPicker({name,label,help,suggestions,initialItems=[],delimiter=', ',onDirty}:{name:string;label:string;help:string;suggestions:string[];initialItems?:string[];delimiter?:string;onDirty:()=>void}){
  const [items,setItems]=useState<string[]>(initialItems);const [draft,setDraft]=useState('');const listId=useId();
  const add=()=>{const value=draft.trim().replace(/[,;]+$/,'');if(!value)return;setItems(current=>current.some(item=>item.localeCompare(value,'es',{sensitivity:'base'})===0)?current:[...current,value]);setDraft('');onDirty();};
  return <div className="field span-2"><span>{label}</span><div className="tag-editor">{items.map(item=><span className="tag-chip" key={item}>{item}<button type="button" onClick={()=>{setItems(current=>current.filter(value=>value!==item));onDirty();}} aria-label={`Quitar ${item}`}>×</button></span>)}<div className="tag-entry"><input value={draft} list={listId} onChange={event=>setDraft(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'||event.key===','){event.preventDefault();add();}}} onBlur={()=>{if(draft.trim())add();}} placeholder={items.length?'Añadir otro…':'Escribe o selecciona…'}/><button type="button" onMouseDown={event=>event.preventDefault()} onClick={add}>Añadir</button></div></div><datalist id={listId}>{suggestions.filter(suggestion=>!items.some(item=>item.localeCompare(suggestion,'es',{sensitivity:'base'})===0)).map(suggestion=><option value={suggestion} key={suggestion}/>)}</datalist><input type="hidden" name={name} value={items.join(delimiter)}/><small>{help}</small></div>;
}

export default function HymnForm({ userName, initialSong }: { userName: string; initialSong?: EditableHymn }) {
  const [uploads,setUploads]=useState<Upload[]>([]);
  const [driveResources,setDriveResources]=useState<DriveResource[]>([]);
  const [existingResources,setExistingResources]=useState<ExistingResource[]>(initialSong?.resources??[]);
  const [researchSources,setResearchSources]=useState<ResearchSourceInput[]>(initialSong?.researchSources??[]);
  const [saving,setSaving]=useState(false);
  const [dirty,setDirty]=useState(false);
  const [error,setError]=useState('');
  const [savedWithCleanup,setSavedWithCleanup]=useState<string|null>(null);
  const [leaveConfirmationOpen,setLeaveConfirmationOpen]=useState(false);
  const [catalogs,setCatalogs]=useState(initialCatalogs);
  const formRef=useRef<HTMLFormElement>(null);
  const dirtyRef=useRef(false);
  const returnUrl=initialSong?.state==='draft'?'/borradores':initialSong?.state==='archived'?'/archivo':initialSong?`/?song=${encodeURIComponent(initialSong.id)}#biblioteca`:'/';
  const markDirty=()=>{dirtyRef.current=true;setDirty(true);};
  const leaveForm=()=>{
    if(dirtyRef.current){setLeaveConfirmationOpen(true);return;}
    window.location.assign(returnUrl);
  };
  const confirmLeave=()=>{
    dirtyRef.current=false;
    window.location.assign(returnUrl);
  };
  const resourceSummary=useMemo(()=>{const parts=[];if(uploads.length)parts.push(`${uploads.length} ${uploads.length===1?'archivo subido':'archivos subidos'}`);if(driveResources.length)parts.push(`${driveResources.length} ${driveResources.length===1?'enlace de Drive':'enlaces de Drive'}`);return parts.length?`${parts.join(' · ')} preparados`:'Puedes continuar sin recursos y añadirlos después.';},[driveResources.length,uploads.length]);
  useEffect(()=>{fetch('/api/songs?view=summary',{headers:{Accept:'application/json'}}).then(response=>response.ok?readJsonRecord(response):Promise.reject()).then(data=>{if(isJsonRecord(data.catalogs)){const {titles,contributors,themes}=data.catalogs;if(Array.isArray(titles)&&titles.every(value=>typeof value==='string')&&Array.isArray(contributors)&&contributors.every(value=>typeof value==='string')&&Array.isArray(themes)&&themes.every(value=>typeof value==='string'))setCatalogs({titles,contributors,themes});}}).catch(()=>{});},[]);
  useEffect(()=>{const warn=(event:BeforeUnloadEvent)=>{if(!dirtyRef.current)return;event.preventDefault();event.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[]);

  const addFiles=(files:FileList|null)=>{
    if(!files)return;
    setError('');
    const available=Math.max(0,8-uploads.length);
    const next=Array.from(files).slice(0,available).map(file=>({id:crypto.randomUUID(),file,label:file.name.replace(/\.[^.]+$/,''),kind:file.type.startsWith('audio/')?'audio' as const:'score' as const,visibility:'private' as const}));
    setUploads(current=>[...current,...next]);
    if(files.length>available)setError('El máximo es de 8 recursos por canción.');
  };

  const updateUpload=(id:string,patch:Partial<Pick<Upload,'label'|'kind'|'visibility'>>)=>setUploads(current=>current.map(upload=>upload.id===id?{...upload,...patch}:upload));
  const addDriveResource=()=>{if(driveResources.length>=24){setError('Puedes añadir hasta 24 enlaces de Google Drive por canción.');return;}setDriveResources(current=>[...current,{id:crypto.randomUUID(),url:'',label:'',kind:'score',visibility:'private'}]);};
  const updateDriveResource=(id:string,patch:Partial<Pick<DriveResource,'url'|'label'|'kind'|'visibility'>>)=>setDriveResources(current=>current.map(resource=>resource.id===id?{...resource,...patch}:resource));
  const updateResearchSource=(index:number,patch:Partial<ResearchSourceInput>)=>setResearchSources(current=>current.map((source,position)=>position===index?{...source,...patch}:source));
  const addResearchSource=()=>{setResearchSources(current=>[...current,{title:'',publisher:'',url:'',supports:'',notes:''}]);markDirty();};

  const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault(); setError('');
    const form=event.currentTarget;
    if(!form.reportValidity())return;
    setSaving(true);
    try{
      const data=new FormData(form);
      if (initialSong) data.set('revision',initialSong.revision);
      const submitter=(event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null;
      data.set('publicationIntent',submitter?.value??'preserve');
      data.delete('files');
      uploads.forEach(upload=>data.append('files',upload.file,upload.file.name));
      data.set('resourceMeta',JSON.stringify(uploads.map(({label,kind,visibility})=>({label:label.trim(),kind,visibility}))));
      data.set('driveResources',JSON.stringify(driveResources.map(({url,label,kind,visibility})=>({url:url.trim(),label:label.trim(),kind,visibility}))));
      data.set('existingResources',JSON.stringify(existingResources.map(({id,label,kind,visibility})=>({id,label:label.trim(),kind,visibility}))));
      data.set('researchSources',JSON.stringify(researchSources.map(source=>({title:source.title.trim(),publisher:source.publisher.trim(),url:source.url.trim(),supports:source.supports.trim(),notes:source.notes.trim()}))));
      const response=await fetch(initialSong?`/api/songs/${encodeURIComponent(initialSong.id)}`:'/api/songs',{method:initialSong?'PATCH':'POST',body:data,headers:{Accept:'application/json'}});
      const result:Record<string,unknown>=await readJsonRecord(response).catch(()=>({error:'Respuesta inesperada del servidor.'}));
      if(!response.ok)throw new Error(jsonString(result.error)||'No pudimos publicar la canción.');
      const id=jsonString(result.id);
      if(!id)throw new Error('La canción se guardó sin un identificador válido.');
      const state=result.state==='draft'||result.state==='archived'||result.state==='active'?result.state:'active';
      dirtyRef.current=false;
      const destination=state==='draft'?'/borradores':state==='archived'?'/archivo':`/?song=${encodeURIComponent(id)}#biblioteca`;
      if(result.cleanupPending===true){setDirty(false);setSaving(false);setSavedWithCleanup(destination);return;}
      window.location.assign(destination);
    }catch(reason){setError(reason instanceof Error?reason.message:'No pudimos publicar la canción.');setSaving(false);window.scrollTo({top:0,behavior:'smooth'});}
  };

  if(savedWithCleanup)return <main className="composer-shell">
    <section className="form-section composer-saved-card" aria-labelledby="saved-hymn-heading">
      <div role="status"><h1 id="saved-hymn-heading">Cambios guardados</h1>
        <p>La ficha de la canción se guardó correctamente. Los archivos retirados se conservan temporalmente; su eliminación física queda pendiente de revisión administrativa.</p>
        <p>No necesitas volver a guardar. Este aviso no indica que se hayan perdido tus cambios.</p></div>
      <div><Button size="sm" href={savedWithCleanup}>Continuar</Button></div>
    </section>
  </main>;

  return <main className="composer-shell">
    <header className="composer-header"><Link href="/" className="composer-brand" aria-label="Volver a Himnodia IBGI"><img src="/brand/ibgi.svg" alt="IBGI"/></Link><div className="composer-account"><span>{initialSong?'Editando como':'Creando como'}</span><b>{userName}</b></div></header>
    <div className="composer-layout">
      <aside className="composer-guide"><Button variant="ghost" size="sm" icon="arrow-left" onClick={leaveForm} className="back-link">Volver</Button><p className="eyebrow">{initialSong?'EDICIÓN':'NUEVO REGISTRO'}</p><h1>{initialSong?'Editar canción':'Añadir canción'}</h1><p>{initialSong?'Actualiza únicamente lo necesario. El estado de la canción se conservará al guardar.':'Puedes guardarla como borrador para completarla después o publicarla directamente en la biblioteca.'}</p><nav aria-label="Secciones del formulario"><a href="#identidad"><span>1</span>Identidad</a><a href="#musica"><span>2</span>Música y teología</a><a href="#contenido"><span>3</span>Letra e historia</a><a href="#recursos"><span>4</span>Recursos</a></nav><div className="security-note"><b>{initialSong?'Edición protegida':'Guardado protegido'}</b><p>Los datos se validan antes de guardarse y los borradores solo son visibles para administradores y coordinadores.</p></div></aside>
      <section className="composer-main">
        <div className="composer-title"><div><p className="eyebrow">HIMNODIA IBGI</p><h2>Ficha de la canción</h2><p>Solo el nombre de la canción es obligatorio. Completa el resto cuando la información esté disponible.</p></div><Badge tone={dirty?'warning':'neutral'} size="sm" dot>{dirty?(initialSong?'Cambios sin guardar':'Borrador sin guardar'):'Sin cambios pendientes'}</Badge></div>
        {error&&<Alert className="composer-alert" tone="danger" title="No pudimos completar la publicación" onClose={()=>setError('')}>{error}</Alert>}
        <form ref={formRef} onSubmit={submit} onChange={markDirty} onClick={event=>{const button=(event.target as HTMLElement).closest('button[type="button"]');if(button&&!button.classList.contains('secondary'))markDirty();}} className="hymn-form">
          <section className="form-section" id="identidad"><div className="section-heading"><span>01</span><div><h3>Identidad de la canción</h3><p>Información bibliográfica que permite encontrarlo y relacionarlo con otros autores.</p></div></div><div className="form-grid">
            <label className="field span-2"><span>Nombre de la canción *</span><input name="title" required maxLength={160} autoFocus list="existing-hymn-titles" defaultValue={initialSong?.title} placeholder="Ej. Grande es tu fidelidad"/><datalist id="existing-hymn-titles">{catalogs.titles.map(title=><option value={title} key={title}/>)}</datalist><small>Busca primero en la lista. No se permitirá publicar un nombre duplicado.</small></label>
            <label className="field span-2"><span>Título original</span><input name="originalTitle" maxLength={180} defaultValue={initialSong?.originalTitle} placeholder="Ej. Great Is Thy Faithfulness"/></label>
            <TagPicker name="authors" label="Autoría" help="Puedes añadir varios autores. Las sugerencias evitan crear nombres duplicados." suggestions={catalogs.contributors} initialItems={initialSong?.authors} onDirty={markDirty}/>
            <label className="field"><span>Traducción</span><input name="translator" maxLength={160} list="existing-contributors" defaultValue={initialSong?.translator} placeholder="Nombre del traductor o equipo"/><datalist id="existing-contributors">{catalogs.contributors.map(name=><option value={name} key={name}/>)}</datalist></label>
            <label className="field"><span>Año o periodo</span><input name="year" list="year-period-options" maxLength={12} defaultValue={initialSong?.year??''} placeholder="Ej. 1969 o Siglo XX"/><datalist id="year-period-options"><option value="Siglo XX"/></datalist><small>Escribe el año exacto o selecciona “Siglo XX” cuando no esté disponible.</small></label>
            <label className="field"><span>Tipo</span><select name="category" defaultValue={initialSong?.category??'hymn'}><option value="hymn">Himno</option><option value="worship">Adoración</option><option value="exaltation">Exaltación</option></select></label>
            <label className="field"><span>Participación</span><select name="instrumentation" defaultValue={initialSong?.instrumentation??''}><option value="">Sin especificar</option>{participationOptions.map(option=><option key={option} value={option}>{option}</option>)}</select></label>
          </div></section>

          <section className="form-section" id="musica"><div className="section-heading"><span>02</span><div><h3>Música y teología</h3><p>Datos prácticos para el ensayo y criterios que conectan el repertorio.</p></div></div><div className="form-grid">
            <label className="field"><span>Tonalidad</span><select name="musicalKey" defaultValue={initialSong?.musicalKey??''}><option value="">Sin especificar</option><optgroup label="Tonalidades mayores">{musicalKeyOptions.filter(([value])=>!value.endsWith('m')).map(([value,label])=><option value={value} key={value}>{label}</option>)}</optgroup><optgroup label="Tonalidades menores">{musicalKeyOptions.filter(([value])=>value.endsWith('m')).map(([value,label])=><option value={value} key={value}>{label}</option>)}</optgroup></select></label>
            <label className="field"><span>Compás</span><select name="timeSignature" defaultValue={initialSong?.timeSignature??''}><option value="">Sin especificar</option>{timeSignatureOptions.map(value=><option value={value} key={value}>{value}</option>)}</select><small>Indicación métrica de la alabanza, por ejemplo 3/4, 4/4, 4/4 lento o 6/8.</small></label>
            <label className="field"><span>Tempo (BPM)</span><input name="bpm" type="number" min="30" max="260" defaultValue={initialSong?.bpm??''} placeholder="72"/></label>
            <TagPicker name="scripture" label="Referencias bíblicas" help="Añade cada pasaje por separado. Himnodia conservará varias referencias en la misma ficha." suggestions={[]} initialItems={initialSong?.scripture} delimiter="; " onDirty={markDirty}/>
            <TagPicker name="themes" label="Temáticas" help="Selecciona temáticas existentes o crea una nueva solamente cuando sea necesario." suggestions={catalogs.themes} initialItems={initialSong?.themes} onDirty={markDirty}/>
          </div></section>

          <section className="form-section" id="contenido"><div className="section-heading"><span>03</span><div><h3>Letra y detalles</h3><p>Conserva saltos de línea y estrofas para que la lectura congregacional sea clara.</p></div></div><div className="form-grid">
            <label className="field span-2"><span>Letra completa</span><textarea name="lyrics" maxLength={20000} rows={12} defaultValue={initialSong?.lyrics} placeholder={'VERSO 1\nEscribe aquí la letra…\n\nCORO\nEscribe aquí el coro…'}/><small>Himnodia IBGI reconoce automáticamente VERSO, ESTROFA, ESTRIBILLO, CORO, PUENTE, INTRO, FINAL y CODA, y separa visualmente cada sección.</small></label>
            <label className="field span-2"><span>Sobre la alabanza</span><textarea name="history" maxLength={12000} rows={7} defaultValue={initialSong?.history} placeholder="Origen, contexto, contenido, uso congregacional o antecedentes…"/><small>Información general sobre el contexto, autoría, trasfondo o uso congregacional.</small></label>
            <details className="sources-editor span-2"><summary><span><b>Fuentes documentales</b><small>{researchSources.length?`${researchSources.length} ${researchSources.length===1?'fuente asociada':'fuentes asociadas'}`:'Opcional'}</small></span><span className="sources-editor-action">Agregar fuentes</span></summary><div className="sources-editor-body"><p>Guarda los enlaces que respaldan la autoría, fecha, traducción o contexto de la canción.</p><div className="research-source-editor">{researchSources.map((source,index)=><article key={index}><label><span>Título de la fuente</span><input value={source.title} maxLength={180} required onChange={event=>updateResearchSource(index,{title:event.target.value})}/></label><label><span>Institución o publicación</span><input value={source.publisher} maxLength={120} onChange={event=>updateResearchSource(index,{publisher:event.target.value})}/></label><label className="span-2"><span>Enlace HTTPS</span><input value={source.url} type="url" inputMode="url" maxLength={1000} required onChange={event=>updateResearchSource(index,{url:event.target.value})}/></label><label className="span-2"><span>Qué datos respalda</span><input value={source.supports} maxLength={300} required placeholder="Autoría, fecha, título original…" onChange={event=>updateResearchSource(index,{supports:event.target.value})}/></label><label className="span-2"><span>Observación o discrepancia</span><textarea value={source.notes} maxLength={1000} rows={2} onChange={event=>updateResearchSource(index,{notes:event.target.value})}/></label><button type="button" onClick={()=>{setResearchSources(current=>current.filter((_,position)=>position!==index));markDirty();}}>Quitar fuente</button></article>)}{!researchSources.length&&<p className="empty-research-sources">Todavía no hay fuentes asociadas.</p>}</div><button type="button" className="secondary" onClick={addResearchSource}>＋ Agregar fuente</button></div></details>
            <label className="field span-2"><span>Notas del liderazgo · Privado</span><textarea name="directorNotes" maxLength={8000} rows={5} defaultValue={initialSong?.directorNotes} placeholder="Indicaciones de ensayo, entradas, dinámica o acuerdos internos del equipo…"/><small>Solo serán visibles para administradores y coordinadores. El público y los instrumentistas no recibirán esta información.</small></label>
            <label className="checkbox-field span-2"><input type="checkbox" name="requiresAttention" defaultChecked={initialSong?.requiresAttention ?? false} /><div><b>Requiere atención del liderazgo</b><small>Marca esta opción si la canción requiere revisión de tonalidad, letra, arreglos o notas del liderazgo.</small></div></label>
          </div></section>

          <section className="form-section" id="recursos"><div className="section-heading"><span>04</span><div><h3>Recursos y referencia</h3><p>Sube partituras y audios con un nombre que el equipo reconozca rápidamente.</p></div></div><div className="form-grid">
            <label className="field span-2"><span>Referencia en YouTube</span><input name="youtubeUrl" type="url" inputMode="url" maxLength={500} defaultValue={initialSong?.youtubeUrl} placeholder="https://www.youtube.com/watch?v=…"/><small>Solo se aceptan enlaces HTTPS de YouTube.</small></label>
            {existingResources.length>0&&<div className="existing-resource-block span-2"><div><b>Recursos actuales</b><p>Puedes renombrarlos, cambiar su visibilidad o quitarlos de la canción. Los archivos de Google Drive no se modifican.</p></div><div className="upload-list">{existingResources.map(resource=><article key={resource.id}><span className={`file-kind ${resource.kind==='audio'?'audio':''}`}>{resource.kind==='audio'?'▶':'PDF'}</span><label><span>Nombre visible</span><input value={resource.label} maxLength={120} required onChange={event=>setExistingResources(current=>current.map(item=>item.id===resource.id?{...item,label:event.target.value}:item))}/></label><label><span>Tipo</span><select value={resource.kind} onChange={event=>setExistingResources(current=>current.map(item=>item.id===resource.id?{...item,kind:event.target.value as ExistingResource['kind']}:item))}><option value="score">Partitura</option><option value="chords">Cifrado / acordes</option><option value="audio">Audio</option></select></label><label><span>Visibilidad</span><select value={resource.visibility} onChange={event=>setExistingResources(current=>current.map(item=>item.id===resource.id?{...item,visibility:event.target.value as Visibility}:item))}><option value="public">Público</option><option value="private">Privado</option></select></label><button type="button" onClick={()=>setExistingResources(current=>current.filter(item=>item.id!==resource.id))} aria-label={`Quitar ${resource.label}`}>×</button></article>)}</div></div>}
            <div className="upload-area span-2"><div><b>Añadir partituras o demos</b><p>PDF hasta 15 MB; MP3, M4A, WAV u OGG hasta 50 MB.</p></div><label className="upload-button">＋ Seleccionar archivos<input name="files" type="file" multiple accept="application/pdf,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg" onChange={event=>{addFiles(event.target.files);event.target.value='';}}/></label></div>
            {uploads.length>0&&<div className="upload-list span-2">{uploads.map(upload=><article key={upload.id}><span className={`file-kind ${upload.kind==='audio'?'audio':''}`}>{upload.kind==='audio'?'▶':'PDF'}</span><label><span>Nombre visible</span><input value={upload.label} maxLength={120} required onChange={event=>updateUpload(upload.id,{label:event.target.value})}/></label><label><span>Tipo</span><select value={upload.kind} onChange={event=>updateUpload(upload.id,{kind:event.target.value as Upload['kind']})}><option value="score">Partitura</option><option value="chords">Cifrado / acordes</option><option value="audio">Audio</option></select></label><label><span>Visibilidad</span><select value={upload.visibility} onChange={event=>updateUpload(upload.id,{visibility:event.target.value as Visibility})}><option value="public">Público</option><option value="private">Privado</option></select></label><button type="button" onClick={()=>setUploads(current=>current.filter(item=>item.id!==upload.id))} aria-label={`Quitar ${upload.label}`}>×</button></article>)}</div>}
            <div className="drive-link-area span-2"><div><b>Usar archivo de Google Drive</b><p>El recurso se verá dentro de Himnodia IBGI, pero continuará alojado y administrado en Drive.</p></div><Button size="sm" variant="outlined" icon="plus" onClick={addDriveResource} disabled={driveResources.length>=24}>Añadir enlace</Button></div>
            {driveResources.length>0&&<div className="drive-link-list span-2">{driveResources.map(resource=><article key={resource.id}><span className={`file-kind ${resource.kind==='audio'?'audio':''}`}>{resource.kind==='audio'?'▶':'PDF'}</span><div className="drive-link-fields"><label><span>Nombre visible</span><input value={resource.label} maxLength={120} required placeholder="Ej. Acordes o Demo general" onChange={event=>updateDriveResource(resource.id,{label:event.target.value})}/></label><label><span>Enlace de Google Drive</span><input value={resource.url} type="url" inputMode="url" required placeholder="https://drive.google.com/file/d/…/view" onChange={event=>updateDriveResource(resource.id,{url:event.target.value})}/></label></div><label><span>Tipo</span><select value={resource.kind} onChange={event=>updateDriveResource(resource.id,{kind:event.target.value as DriveResource['kind']})}><option value="score">Partitura / letra</option><option value="chords">Cifrado / acordes</option><option value="audio">Audio</option></select></label><label><span>Visibilidad</span><select value={resource.visibility} onChange={event=>updateDriveResource(resource.id,{visibility:event.target.value as Visibility})}><option value="public">Público</option><option value="private">Privado</option></select></label><button type="button" onClick={()=>setDriveResources(current=>current.filter(item=>item.id!==resource.id))} aria-label={`Quitar ${resource.label||'enlace de Drive'}`}>×</button></article>)}</div>}
            <p className="resource-summary span-2">{resourceSummary}</p>
          </div></section>

          <footer className="form-actions"><Button variant="outlined" size="sm" onClick={leaveForm} className="secondary">Cancelar</Button><div><small>Los recursos conservarán la visibilidad seleccionada.</small>{(!initialSong||initialSong.state==='draft')&&<Button variant="outlined" size="sm" type="submit" name="publicationIntent" value="draft" disabled={saving}>{saving?'Guardando…':'Guardar borrador'}</Button>}<Button size="sm" type="submit" name="publicationIntent" value={!initialSong||initialSong.state==='draft'?'publish':'preserve'} loading={saving}>{saving?'Guardando…':!initialSong||initialSong.state==='draft'?'Publicar canción':'Guardar cambios'}</Button></div></footer>
        </form>
      </section>
    </div>
    <ConfirmationDialog open={leaveConfirmationOpen} title="Descartar cambios sin guardar" description="Los cambios realizados en esta ficha se perderán. Esta acción no afecta la versión que ya esté guardada en la biblioteca." confirmLabel="Descartar y salir" tone="danger" onCancel={()=>setLeaveConfirmationOpen(false)} onConfirm={confirmLeave}/>
  </main>;
}
