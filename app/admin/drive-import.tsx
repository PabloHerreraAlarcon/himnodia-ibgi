'use client';
import { useState } from 'react';
import { AppLink as Link } from '../ui/app-link';
import { jsonNumber, jsonString, readJsonRecord } from '../../lib/http-json';

type ManifestSong={sourceFileId:string;title:string;category:'hymn'|'worship'|'exaltation';instrumentation:string;musicalKey?:string;lyrics:string;resources:Array<{label:string;kind:string;visibility:string;url:string}>};
type Summary={songs:ManifestSong[];hymns:number;worship:number;exaltation:number;resources:number;audios:number;pdfs:number};

export default function DriveImport(){
  const [summary,setSummary]=useState<Summary|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState<{created:number;updated:number;resourcesAdded:number;resourcesUpdated:number}|null>(null),[progress,setProgress]=useState(0);
  const choose=async(file?:File)=>{
    setError('');setDone(null);setProgress(0);setSummary(null);if(!file)return;
    try{const parsed=JSON.parse(await file.text()) as {songs?:ManifestSong[]};if(!Array.isArray(parsed.songs)||!parsed.songs.length||parsed.songs.length>200)throw new Error('El archivo no contiene un catálogo válido.');
      const titles=new Set<string>();for(const song of parsed.songs){const key=song.title?.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();if(!key||titles.has(key)||!song.sourceFileId||!song.lyrics||!Array.isArray(song.resources))throw new Error(`Revisa el registro “${song.title||'sin nombre'}”: falta información o está duplicado.`);titles.add(key);}
      setSummary({songs:parsed.songs,hymns:parsed.songs.filter(s=>s.category==='hymn').length,worship:parsed.songs.filter(s=>s.category==='worship').length,exaltation:parsed.songs.filter(s=>s.category==='exaltation').length,resources:parsed.songs.reduce((n,s)=>n+s.resources.length,0),audios:parsed.songs.reduce((n,s)=>n+s.resources.filter(r=>r.kind==='audio').length,0),pdfs:parsed.songs.reduce((n,s)=>n+s.resources.filter(r=>r.kind!=='audio').length,0)});
    }catch(reason){setError(reason instanceof Error?reason.message:'No pudimos revisar el archivo.');}
  };
  const run=async()=>{if(!summary)return;setBusy(true);setError('');setDone(null);setProgress(0);const total={created:0,updated:0,resourcesAdded:0,resourcesUpdated:0};
    try{for(let index=0;index<summary.songs.length;index+=20){const chunk=summary.songs.slice(index,index+20);const response=await fetch('/api/admin/import-drive',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({songs:chunk})});const result=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(result.error)||'La importación se interrumpió. Puedes volver a ejecutarla sin duplicar datos.');for(const key of Object.keys(total) as Array<keyof typeof total>)total[key]+=jsonNumber(result[key]);setProgress(Math.min(index+chunk.length,summary.songs.length));}setDone(total);}catch(reason){setError(reason instanceof Error?reason.message:'No pudimos completar la importación.');}finally{setBusy(false);}};
  return <section className="admin-card import-card"><div className="import-intro"><p className="eyebrow">IMPORTACIÓN MANUAL</p><h2>Catálogo desde Google Drive</h2><p>Drive se utiliza únicamente como fuente de lectura. La herramienta valida la carga, conserva los archivos en Drive y evita crear registros duplicados al repetir una importación.</p></div>
    <label className="manifest-picker"><input type="file" accept="application/json,.json" disabled={busy} onChange={event=>choose(event.target.files?.[0])}/><span>Seleccionar catálogo preparado</span><small>Archivo JSON validado para Himnodia IBGI</small></label>
    {summary&&<div className="import-summary"><div><strong>{summary.songs.length}</strong><span>Canciones</span></div><div><strong>{summary.hymns}</strong><span>Himnos</span></div><div><strong>{summary.worship}</strong><span>Adoración</span></div><div><strong>{summary.exaltation}</strong><span>Exaltación</span></div><div><strong>{summary.pdfs}</strong><span>PDF públicos</span></div><div><strong>{summary.audios}</strong><span>Audios privados</span></div></div>}
    {summary&&<div className="import-actions"><p>{busy?`Procesando ${progress} de ${summary.songs.length} canciones…`:'La operación puede repetirse: los registros existentes se actualizan y los enlaces no se duplican.'}</p><button type="button" disabled={busy} onClick={run}>{busy?'Importando…':'Importar catálogo'}</button></div>}
    {error&&<p className="form-error">{error}</p>}
    {done&&<div className="import-success"><b>Importación completada</b><p>{done.created} canciones creadas · {done.updated} actualizadas · {done.resourcesAdded} recursos añadidos · {done.resourcesUpdated} verificados.</p><Link href="/">Revisar la biblioteca →</Link></div>}
  </section>;
}
