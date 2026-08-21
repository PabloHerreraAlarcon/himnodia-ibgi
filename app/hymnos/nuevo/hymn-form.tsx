'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

type Visibility = 'public' | 'private';
type Upload = { id: string; file: File; label: string; kind: 'score' | 'chords' | 'audio'; visibility: Visibility };
type DriveResource = { id: string; url: string; label: string; kind: 'score' | 'chords' | 'audio'; visibility: Visibility };

const keys = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const initialCatalogs={titles:['Santo, Santo, Santo','Castillo fuerte es nuestro Dios','Oh, criaturas del Señor','En Cristo solamente'],contributors:['Reginald Heber','Juan Bautista Cabrera','Martín Lutero','Federico Fliedner','Francisco de Asís','William H. Draper','Vicente Mendoza','Keith Getty','Stuart Townend','Equipo Himnodia IBGI'],themes:['Santidad de Dios','Trinidad','Adoración','Confianza','Soberanía de Dios','Perseverancia','Creación','Alabanza','Providencia','Evangelio','Cristología','Gracia']};

function TagPicker({name,label,help,suggestions}:{name:string;label:string;help:string;suggestions:string[]}){
  const [items,setItems]=useState<string[]>([]);const [draft,setDraft]=useState('');const listId=useId();
  const add=()=>{const value=draft.trim().replace(/[,;]+$/,'');if(!value)return;setItems(current=>current.some(item=>item.localeCompare(value,'es',{sensitivity:'base'})===0)?current:[...current,value]);setDraft('');};
  return <div className="field span-2"><span>{label}</span><div className="tag-editor">{items.map(item=><span className="tag-chip" key={item}>{item}<button type="button" onClick={()=>setItems(current=>current.filter(value=>value!==item))} aria-label={`Quitar ${item}`}>×</button></span>)}<div className="tag-entry"><input value={draft} list={listId} onChange={event=>setDraft(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'||event.key===','){event.preventDefault();add();}}} onBlur={()=>{if(draft.trim())add();}} placeholder={items.length?'Añadir otro…':'Escribe o selecciona…'}/><button type="button" onMouseDown={event=>event.preventDefault()} onClick={add}>Añadir</button></div></div><datalist id={listId}>{suggestions.filter(suggestion=>!items.some(item=>item.localeCompare(suggestion,'es',{sensitivity:'base'})===0)).map(suggestion=><option value={suggestion} key={suggestion}/>)}</datalist><input type="hidden" name={name} value={items.join(', ')}/><small>{help}</small></div>;
}

export default function HymnForm({ userName }: { userName: string }) {
  const [uploads,setUploads]=useState<Upload[]>([]);
  const [driveResources,setDriveResources]=useState<DriveResource[]>([]);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [catalogs,setCatalogs]=useState(initialCatalogs);
  const formRef=useRef<HTMLFormElement>(null);
  const resourceSummary=useMemo(()=>{const parts=[];if(uploads.length)parts.push(`${uploads.length} ${uploads.length===1?'archivo subido':'archivos subidos'}`);if(driveResources.length)parts.push(`${driveResources.length} ${driveResources.length===1?'enlace de Drive':'enlaces de Drive'}`);return parts.length?`${parts.join(' · ')} preparados`:'Puedes continuar sin recursos y añadirlos después.';},[driveResources.length,uploads.length]);
  useEffect(()=>{fetch('/api/songs',{headers:{Accept:'application/json'}}).then(response=>response.ok?response.json():Promise.reject()).then(payload=>{const data=payload as {catalogs?:typeof initialCatalogs};if(data.catalogs)setCatalogs(data.catalogs);}).catch(()=>{});},[]);

  const addFiles=(files:FileList|null)=>{
    if(!files)return;
    setError('');
    const available=Math.max(0,8-uploads.length);
    const next=Array.from(files).slice(0,available).map(file=>({id:crypto.randomUUID(),file,label:file.name.replace(/\.[^.]+$/,''),kind:file.type.startsWith('audio/')?'audio' as const:'score' as const,visibility:'private' as const}));
    setUploads(current=>[...current,...next]);
    if(files.length>available)setError('El máximo es de 8 recursos por himno.');
  };

  const updateUpload=(id:string,patch:Partial<Pick<Upload,'label'|'kind'|'visibility'>>)=>setUploads(current=>current.map(upload=>upload.id===id?{...upload,...patch}:upload));
  const addDriveResource=()=>{if(driveResources.length>=24){setError('Puedes añadir hasta 24 enlaces de Google Drive por himno.');return;}setDriveResources(current=>[...current,{id:crypto.randomUUID(),url:'',label:'',kind:'score',visibility:'private'}]);};
  const updateDriveResource=(id:string,patch:Partial<Pick<DriveResource,'url'|'label'|'kind'|'visibility'>>)=>setDriveResources(current=>current.map(resource=>resource.id===id?{...resource,...patch}:resource));

  const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault(); setError('');
    const form=event.currentTarget;
    if(!form.reportValidity())return;
    setSaving(true);
    try{
      const data=new FormData(form);
      data.delete('files');
      uploads.forEach(upload=>data.append('files',upload.file,upload.file.name));
      data.set('resourceMeta',JSON.stringify(uploads.map(({label,kind,visibility})=>({label:label.trim(),kind,visibility}))));
      data.set('driveResources',JSON.stringify(driveResources.map(({url,label,kind,visibility})=>({url:url.trim(),label:label.trim(),kind,visibility}))));
      const response=await fetch('/api/songs',{method:'POST',body:data,headers:{Accept:'application/json'}});
      const result=await response.json().catch(()=>({error:'Respuesta inesperada del servidor.'})) as {error?:string;id?:string};
      if(!response.ok)throw new Error(result.error||'No pudimos publicar el himno.');
      if(!result.id)throw new Error('El himno se guardó sin un identificador válido.');
      window.location.assign(`/?song=${encodeURIComponent(result.id)}#biblioteca`);
    }catch(reason){setError(reason instanceof Error?reason.message:'No pudimos publicar el himno.');setSaving(false);window.scrollTo({top:0,behavior:'smooth'});}
  };

  return <main className="composer-shell">
    <header className="composer-header"><Link href="/" className="composer-brand" aria-label="Volver a Himnodia IBGI"><img src="/brand/ibgi.svg" alt="IBGI"/></Link><div className="composer-account"><span>Creando como</span><b>{userName}</b></div></header>
    <div className="composer-layout">
      <aside className="composer-guide"><Link href="/" className="back-link">← Volver a la biblioteca</Link><p className="eyebrow">NUEVO REGISTRO</p><h1>Añadir himno</h1><p>Completa la ficha una sola vez. Al publicarla aparecerá inmediatamente en la Himnodia IBGI.</p><nav aria-label="Secciones del formulario"><a href="#identidad"><span>1</span>Identidad</a><a href="#musica"><span>2</span>Música y teología</a><a href="#contenido"><span>3</span>Letra e historia</a><a href="#recursos"><span>4</span>Recursos</a></nav><div className="security-note"><b>Publicación protegida</b><p>Los datos se validan antes de guardarse y los archivos permanecen dentro del repositorio privado.</p></div></aside>
      <section className="composer-main">
        <div className="composer-title"><div><p className="eyebrow">HIMNODIA IBGI</p><h2>Ficha del himno</h2><p>Solo el nombre del himno es obligatorio. Completa el resto cuando la información esté disponible.</p></div><span className="draft-pill">Borrador sin guardar</span></div>
        {error&&<div className="form-alert" role="alert"><b>No pudimos completar la publicación</b><span>{error}</span></div>}
        <form ref={formRef} onSubmit={submit} className="hymn-form">
          <section className="form-section" id="identidad"><div className="section-heading"><span>01</span><div><h3>Identidad del himno</h3><p>Información bibliográfica que permite encontrarlo y relacionarlo con otros autores.</p></div></div><div className="form-grid">
            <label className="field span-2"><span>Nombre del himno *</span><input name="title" required maxLength={160} autoFocus list="existing-hymn-titles" placeholder="Ej. Grande es tu fidelidad"/><datalist id="existing-hymn-titles">{catalogs.titles.map(title=><option value={title} key={title}/>)}</datalist><small>Busca primero en la lista. No se permitirá publicar un nombre duplicado.</small></label>
            <label className="field span-2"><span>Título original</span><input name="originalTitle" maxLength={180} placeholder="Ej. Great Is Thy Faithfulness"/></label>
            <TagPicker name="authors" label="Autoría" help="Puedes añadir varios autores. Las sugerencias evitan crear nombres duplicados." suggestions={catalogs.contributors}/>
            <label className="field"><span>Traducción</span><input name="translator" maxLength={160} list="existing-contributors" placeholder="Nombre del traductor o equipo"/><datalist id="existing-contributors">{catalogs.contributors.map(name=><option value={name} key={name}/>)}</datalist></label>
            <label className="field"><span>Año</span><input name="year" type="number" min="500" max={new Date().getFullYear()+1} placeholder="1826"/></label>
            <label className="field"><span>Tipo</span><select name="category" defaultValue="hymn"><option value="hymn">Himno</option><option value="worship">Adoración</option><option value="exaltation">Exaltación</option></select></label>
            <label className="field"><span>Participación</span><select name="instrumentation" defaultValue=""><option value="">Sin especificar</option><option>Músicos</option><option>Instrumentistas</option><option>Voces + piano</option></select></label>
          </div></section>

          <section className="form-section" id="musica"><div className="section-heading"><span>02</span><div><h3>Música y teología</h3><p>Datos prácticos para el ensayo y criterios que conectan el repertorio.</p></div></div><div className="form-grid">
            <label className="field"><span>Tonalidad</span><select name="musicalKey" defaultValue=""><option value="">Sin especificar</option>{keys.map(key=><option key={key}>{key}</option>)}</select></label>
            <label className="field"><span>Tempo (BPM)</span><input name="bpm" type="number" min="30" max="260" placeholder="72"/></label>
            <label className="field span-2"><span>Referencia bíblica</span><input name="scripture" maxLength={180} placeholder="Ej. Apocalipsis 4:8"/></label>
            <TagPicker name="themes" label="Temáticas" help="Selecciona temáticas existentes o crea una nueva solamente cuando sea necesario." suggestions={catalogs.themes}/>
          </div></section>

          <section className="form-section" id="contenido"><div className="section-heading"><span>03</span><div><h3>Letra e historia</h3><p>Conserva saltos de línea y estrofas para que la lectura congregacional sea clara.</p></div></div><div className="form-grid">
            <label className="field span-2"><span>Letra completa</span><textarea name="lyrics" maxLength={20000} rows={12} placeholder={'VERSO 1\nEscribe aquí la letra…\n\nCORO\nEscribe aquí el coro…'}/><small>Himnodia IBGI reconoce automáticamente VERSO, ESTROFA, CORO, PUENTE, INTRO, FINAL y CODA, y separa visualmente cada sección.</small></label>
            <label className="field span-2"><span>Historicidad del himno</span><textarea name="history" maxLength={12000} rows={7} placeholder="Origen, contexto, primera publicación y valor para la adoración congregacional…"/></label>
            <label className="field span-2"><span>Notas del director · Privado</span><textarea name="directorNotes" maxLength={8000} rows={5} placeholder="Indicaciones de ensayo, entradas, dinámica o acuerdos internos del equipo…"/><small>Solo serán visibles para el equipo de alabanza, coordinadores y administradores con sesión iniciada.</small></label>
          </div></section>

          <section className="form-section" id="recursos"><div className="section-heading"><span>04</span><div><h3>Recursos y referencia</h3><p>Sube partituras y audios con un nombre que el equipo reconozca rápidamente.</p></div></div><div className="form-grid">
            <label className="field span-2"><span>Referencia en YouTube</span><input name="youtubeUrl" type="url" inputMode="url" maxLength={500} placeholder="https://www.youtube.com/watch?v=…"/><small>Solo se aceptan enlaces HTTPS de YouTube.</small></label>
            <div className="upload-area span-2"><div><b>Añadir partituras o demos</b><p>PDF hasta 15 MB; MP3, M4A, WAV u OGG hasta 50 MB.</p></div><label className="upload-button">＋ Seleccionar archivos<input name="files" type="file" multiple accept="application/pdf,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg" onChange={event=>{addFiles(event.target.files);event.target.value='';}}/></label></div>
            {uploads.length>0&&<div className="upload-list span-2">{uploads.map(upload=><article key={upload.id}><span className={`file-kind ${upload.kind==='audio'?'audio':''}`}>{upload.kind==='audio'?'▶':'PDF'}</span><label><span>Nombre visible</span><input value={upload.label} maxLength={120} required onChange={event=>updateUpload(upload.id,{label:event.target.value})}/></label><label><span>Tipo</span><select value={upload.kind} onChange={event=>updateUpload(upload.id,{kind:event.target.value as Upload['kind']})}><option value="score">Partitura</option><option value="chords">Cifrado / acordes</option><option value="audio">Audio</option></select></label><label><span>Visibilidad</span><select value={upload.visibility} onChange={event=>updateUpload(upload.id,{visibility:event.target.value as Visibility})}><option value="public">Público</option><option value="private">Privado</option></select></label><button type="button" onClick={()=>setUploads(current=>current.filter(item=>item.id!==upload.id))} aria-label={`Quitar ${upload.label}`}>×</button></article>)}</div>}
            <div className="drive-link-area span-2"><div><b>Usar archivo de Google Drive</b><p>El recurso se verá dentro de Himnodia IBGI, pero continuará alojado y administrado en Drive.</p></div><button type="button" onClick={addDriveResource} disabled={driveResources.length>=24}>＋ Añadir enlace</button></div>
            {driveResources.length>0&&<div className="drive-link-list span-2">{driveResources.map(resource=><article key={resource.id}><span className={`file-kind ${resource.kind==='audio'?'audio':''}`}>{resource.kind==='audio'?'▶':'PDF'}</span><div className="drive-link-fields"><label><span>Nombre visible</span><input value={resource.label} maxLength={120} required placeholder="Ej. Acordes o Demo general" onChange={event=>updateDriveResource(resource.id,{label:event.target.value})}/></label><label><span>Enlace de Google Drive</span><input value={resource.url} type="url" inputMode="url" required placeholder="https://drive.google.com/file/d/…/view" onChange={event=>updateDriveResource(resource.id,{url:event.target.value})}/></label></div><label><span>Tipo</span><select value={resource.kind} onChange={event=>updateDriveResource(resource.id,{kind:event.target.value as DriveResource['kind']})}><option value="score">Partitura / letra</option><option value="chords">Cifrado / acordes</option><option value="audio">Audio</option></select></label><label><span>Visibilidad</span><select value={resource.visibility} onChange={event=>updateDriveResource(resource.id,{visibility:event.target.value as Visibility})}><option value="public">Público</option><option value="private">Privado</option></select></label><button type="button" onClick={()=>setDriveResources(current=>current.filter(item=>item.id!==resource.id))} aria-label={`Quitar ${resource.label||'enlace de Drive'}`}>×</button></article>)}</div>}
            <p className="resource-summary span-2">{resourceSummary}</p>
          </div></section>

          <footer className="form-actions"><Link href="/" className="secondary">Cancelar</Link><div><small>Los recursos públicos y privados conservarán la visibilidad seleccionada.</small><button className="primary" type="submit" disabled={saving}>{saving?'Publicando…':'Publicar himno'}</button></div></footer>
        </form>
      </section>
    </div>
  </main>;
}
