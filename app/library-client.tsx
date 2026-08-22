'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AppLink as Link } from './ui/app-link';
import { Download } from 'lucide-react';
import type { CatalogPayload, CatalogResource as Resource, CatalogSong as Song, CatalogViewer as Viewer } from '../lib/catalog';
import { musicalKeyOptions } from '../lib/musical-keys';

const emptySong: Song = {id:'',title:'No hay himnos en la biblioteca',originalTitle:'',authors:[],translator:'',year:null,key:'',keyName:'',bpm:null,themes:[],musicians:'',scripture:'',history:'',lyric:[],category:'hymn',resources:[]};
const mobilePageSize = 10;
const desktopPageSize = 15;
const musicalKeyOrder = new Map<string,number>(musicalKeyOptions.map(([value],index)=>[value,index]));
const titleCollator = new Intl.Collator('es',{sensitivity:'base',numeric:true});

const Icon = ({ children }: { children: React.ReactNode }) => <span className="icon" aria-hidden="true">{children}</span>;
const structureLabel = /^(?:VERSO|ESTROFA|ESTRIBILLO|CORO|PUENTE|PRE[- ]?CORO|INTRO|INTERLUDIO|FINAL|CODA)(?:\s+\d+)?(?:\s*\([^)]*\))?$/i;
const driveFileId = (url?: string | null) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'drive.google.com') return null;
    const pathMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    return pathMatch?.[1] ?? parsed.searchParams.get('id');
  } catch { return null; }
};
const drivePreviewUrl = (url?: string | null) => { const id=driveFileId(url); return id?`https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`:null; };
const driveDownloadUrl = (url?: string | null) => { const id=driveFileId(url); return id?`https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`:null; };

export default function LibraryClient({initialPayload,initialSelectedId}:{initialPayload:CatalogPayload;initialSelectedId?:string}) {
  const [songs,setSongs]=useState<Song[]>(initialPayload.songs);
  const [query,setQuery]=useState('');
  const [categoryFilter,setCategoryFilter]=useState<'all'|'hymn'|'worship'|'exaltation'>('all');
  const [sortMode,setSortMode]=useState<'recent'|'alphabetical'|'key'>('alphabetical');
  const [keyFilter,setKeyFilter]=useState('all');
  const [mobilePage,setMobilePage]=useState(0);
  const [desktopPage,setDesktopPage]=useState(0);
  const [selectedId,setSelectedId]=useState(initialSelectedId??initialPayload.songs[0]?.id??'');
  const [tab,setTab]=useState<'letra'|'historia'|'notas'|'recursos'>('letra');
  const [viewer]=useState<Viewer>(initialPayload.viewer);
  const [playing,setPlaying]=useState<string|null>(null);
  const [previewResource,setPreviewResource]=useState<Resource|null>(null);
  const [songMenuOpen,setSongMenuOpen]=useState(false);
  const [actionError,setActionError]=useState('');
  const [actionBusy,setActionBusy]=useState(false);
  const audioRef=useRef<HTMLAudioElement|null>(null);
  const availableKeyOptions=useMemo(()=>musicalKeyOptions.filter(([value])=>songs.some(song=>song.key===value)),[songs]);
  const filtered=useMemo(()=>{const q=query.toLocaleLowerCase('es');const matching=songs.filter(s=>(categoryFilter==='all'||s.category===categoryFilter)&&(sortMode!=='key'||keyFilter==='all'||(keyFilter==='missing'?!s.key:s.key===keyFilter))&&`${s.title} ${s.originalTitle} ${s.authors.join(' ')} ${s.themes.join(' ')} ${s.musicians}`.toLocaleLowerCase('es').includes(q));if(sortMode==='alphabetical')matching.sort((a,b)=>titleCollator.compare(a.title,b.title));if(sortMode==='key')matching.sort((a,b)=>(musicalKeyOrder.get(a.key)??999)-(musicalKeyOrder.get(b.key)??999)||titleCollator.compare(a.title,b.title));return matching;},[categoryFilter,keyFilter,query,songs,sortMode]);
  const mobilePageCount=Math.max(1,Math.ceil(filtered.length/mobilePageSize));
  const safeMobilePage=Math.min(mobilePage,mobilePageCount-1);
  const mobileStart=safeMobilePage*mobilePageSize;
  const mobileEnd=Math.min(mobileStart+mobilePageSize,filtered.length);
  const desktopPageCount=Math.max(1,Math.ceil(filtered.length/desktopPageSize));
  const safeDesktopPage=Math.min(desktopPage,desktopPageCount-1);
  const desktopStart=safeDesktopPage*desktopPageSize;
  const desktopEnd=Math.min(desktopStart+desktopPageSize,filtered.length);
  const selected=songs.find(s=>s.id===selectedId)??songs[0]??emptySong;
  const visibleTab=tab==='notas'&&(!viewer.canViewDirectorNotes||!selected.directorNotes)?'letra':tab;

  const resetPagination=()=>{setMobilePage(0);setDesktopPage(0);};
  const filterBy=(value:string)=>{setQuery(value);resetPagination();document.querySelector('.library-panel')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const selectSong=(id:string)=>{setSelectedId(id);setTab('letra');if(window.matchMedia('(max-width: 820px)').matches)window.requestAnimationFrame(()=>document.querySelector('.detail-panel')?.scrollIntoView({behavior:'smooth',block:'start'}));};
  const goToMobilePage=(page:number)=>{setMobilePage(page);document.querySelector('.library-panel')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const goToDesktopPage=(page:number)=>{setDesktopPage(page);document.querySelector('.library-panel')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const resetLibrary=()=>{setQuery('');setCategoryFilter('all');setSortMode('alphabetical');setKeyFilter('all');resetPagination();setSelectedId(songs[0]?.id??'');setTab('letra');setSongMenuOpen(false);window.scrollTo({top:0,behavior:'smooth'});};
  const openDetailTab=(next:'letra'|'recursos')=>{setTab(next);window.requestAnimationFrame(()=>document.querySelector('.tabs')?.scrollIntoView({behavior:'smooth',block:'start'}));};
  const playResource=(resource:Resource)=>{if(playing===resource.label){audioRef.current?.pause();setPlaying(null);return;}audioRef.current?.pause();if(resource.url){const audio=new Audio(resource.url);audioRef.current=audio;audio.onended=()=>setPlaying(null);audio.play().then(()=>setPlaying(resource.label)).catch(()=>setPlaying(null));}else setPlaying(resource.label);};
  const trashSelected=async()=>{if(!selected?.id.startsWith('db-')||!window.confirm(`¿Enviar “${selected.title}” a la papelera? Podrás restaurarlo después.`))return;setActionBusy(true);setActionError('');try{const response=await fetch(`/api/songs/${encodeURIComponent(selected.id)}/trash`,{method:'POST',headers:{Accept:'application/json'}});const data=await response.json();if(!response.ok)throw new Error(data.error||'No pudimos enviar el himno a la papelera.');const remaining=songs.filter(song=>song.id!==selected.id);setSongs(remaining);setSelectedId(remaining[0]?.id??'');setSongMenuOpen(false);}catch(reason){setActionError(reason instanceof Error?reason.message:'No pudimos completar la acción.');}finally{setActionBusy(false);}};
  useEffect(()=>{if(!previewResource)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setPreviewResource(null);};document.body.style.overflow='hidden';window.addEventListener('keydown',close);return()=>{document.body.style.overflow='';window.removeEventListener('keydown',close);};},[previewResource]);

  return <main className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand church-brand" aria-label="IBGI, volver al inicio" onClick={resetLibrary}><img src="/brand/ibgi.svg" alt="IBGI" /></Link>
      <nav className="nav" aria-label="Navegación principal"><a className="active" href="#biblioteca"><Icon>⌂</Icon> Biblioteca</a><span className="nav-disabled" aria-disabled="true"><Icon>◇</Icon> Colecciones <small>Próximamente</small></span><span className="nav-disabled" aria-disabled="true"><Icon>♡</Icon> Favoritos <small>Próximamente</small></span>{viewer.canEdit&&<Link href="/papelera"><Icon>♲</Icon> Papelera</Link>}{viewer.isAdmin&&<><span className="nav-label">ADMINISTRACIÓN</span><Link href="/admin?section=summary"><Icon>◎</Icon> Panel general</Link><Link href="/admin?section=users"><Icon>♙</Icon> Usuarios y roles</Link></>}</nav>
      {viewer.signedIn?<div className="profile-card"><span className="avatar">{(viewer.displayName??'IB').slice(0,2).toUpperCase()}</span><span><b>{viewer.displayName}</b><small>{viewer.role==='admin'?'Administrador':viewer.role==='coordinator'?'Coordinador':viewer.role==='musician'?'Equipo de alabanza':'Acceso público'}</small></span><a className="profile-signout" href="/auth/logout?return_to=%2F">Cerrar sesión</a></div>:<div className="profile-card public-profile"><span className="avatar">IB</span><span><b>Visita pública</b><small>Biblioteca congregacional</small></span><Link className="profile-signin" href="/login">Iniciar sesión</Link></div>}
    </aside>
    <section className="workspace" id="biblioteca">
      <header className="topbar"><div><p className="eyebrow">REPERTORIO</p><h1>Himnodia IBGI</h1></div><div className="top-actions">{viewer.canEdit?<Link className="primary add-hymn-link" href="/hymnos/nuevo">＋ Añadir himno</Link>:!viewer.signedIn?<Link className="secondary add-hymn-link" href="/login">Iniciar sesión</Link>:null}</div></header>
      <div className="content-grid fixed-grid">
        <section className="library-panel" aria-label="Listado de repertorio">
          <div className="library-search"><label className="search"><span>⌕</span><input value={query} onChange={e=>{setQuery(e.target.value);resetPagination();}} placeholder={viewer.member?'Buscar himno, autor, tema o músicos…':'Buscar himno, autor o tema…'} aria-label="Buscar repertorio"/><kbd>⌘ K</kbd></label></div>
          <div className="filter-row"><button className={`filter ${categoryFilter==='all'?'active':''}`} onClick={()=>{setCategoryFilter('all');setQuery('');resetPagination();}}>Todos <span>{songs.length}</span></button><button className={`filter ${categoryFilter==='hymn'?'active':''}`} onClick={()=>{setCategoryFilter('hymn');resetPagination();}}>Himnos</button><button className={`filter ${categoryFilter==='worship'?'active':''}`} onClick={()=>{setCategoryFilter('worship');resetPagination();}}>Adoración</button><button className={`filter ${categoryFilter==='exaltation'?'active':''}`} onClick={()=>{setCategoryFilter('exaltation');resetPagination();}}>Exaltación</button><label className="sort-control"><span className="sr-only">Ordenar repertorio</span><select value={sortMode} onChange={event=>{const next=event.target.value as typeof sortMode;setSortMode(next);if(next!=='key')setKeyFilter('all');resetPagination();}} aria-label="Ordenar repertorio"><option value="recent">Más recientes</option><option value="alphabetical">Orden alfabético</option><option value="key">Por tonalidad</option></select></label></div>
          {sortMode==='key'&&<div className="key-filter-row"><label><span>Seleccionar tonalidad</span><select value={keyFilter} onChange={event=>{setKeyFilter(event.target.value);resetPagination();}}><option value="all">Todas las tonalidades</option>{availableKeyOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}<option value="missing">Sin tonalidad</option></select></label><button type="button" aria-label="Quitar filtro por tonalidad" onClick={()=>{setKeyFilter('all');setSortMode('alphabetical');resetPagination();}}>× Quitar filtro</button></div>}
          <div className="song-list">{filtered.map((song,index)=><button key={song.id} className={`song-row ${viewer.member?'':'public-song-row'} ${selected.id===song.id?'selected':''} ${index>=mobileStart&&index<mobileEnd?'mobile-page-visible':''} ${index>=desktopStart&&index<desktopEnd?'desktop-page-visible':''}`} onClick={()=>selectSong(song.id)}><span className="song-index">{String(index+1).padStart(2,'0')}</span><span className="song-main"><b>{song.title}</b><small>{song.authors.join(' · ')||'-'}</small></span>{viewer.member&&<span className="song-meta musicians-meta"><small>PARTICIPACIÓN</small><b>{song.musicians||'-'}</b></span>}<span className="chevron">›</span></button>)}{filtered.length===0&&<p className="empty">No encontramos resultados para “{query}”.</p>}</div>
          {filtered.length>desktopPageSize&&<nav className="desktop-song-pagination" aria-label="Páginas del repertorio"><button type="button" disabled={safeDesktopPage===0} onClick={()=>goToDesktopPage(safeDesktopPage-1)}>← Anterior</button><span>Página {safeDesktopPage+1} de {desktopPageCount}</span><button type="button" disabled={safeDesktopPage===desktopPageCount-1} onClick={()=>goToDesktopPage(safeDesktopPage+1)}>Siguiente →</button></nav>}
          {filtered.length>mobilePageSize&&<nav className="mobile-song-pagination" aria-label="Páginas del repertorio"><button type="button" disabled={safeMobilePage===0} onClick={()=>goToMobilePage(safeMobilePage-1)}>← Anterior</button><span>Página {safeMobilePage+1} de {mobilePageCount}</span><button type="button" disabled={safeMobilePage===mobilePageCount-1} onClick={()=>goToMobilePage(safeMobilePage+1)}>Siguiente →</button></nav>}
          <p className="result-count desktop-result-count">{filtered.length?`Mostrando ${desktopStart+1}–${desktopEnd} de ${filtered.length}`:'0 resultados'}</p>
          <p className="result-count mobile-result-count">{filtered.length?`Mostrando ${mobileStart+1}–${mobileEnd} de ${filtered.length}`:'0 resultados'}</p>
        </section>
        <aside className="detail-panel" aria-label={`Detalle de ${selected.title}`}>
          {actionError&&<div className="inline-action-error" role="alert">{actionError}</div>}
          <div className="detail-heading"><img className="hymn-logo" src="/brand/sgv.svg" alt="SGV"/><div><p className="eyebrow">{selected.category==='worship'?'ADORACIÓN':selected.category==='exaltation'?'EXALTACIÓN':'HIMNO'}</p><h2>{selected.title}</h2><p>{selected.authors.join(' · ')||'-'}</p></div>{viewer.canEdit&&selected.id.startsWith('db-')&&<div className="song-menu-wrap"><button className="more" aria-label="Opciones del himno" aria-expanded={songMenuOpen} onClick={()=>setSongMenuOpen(value=>!value)}>•••</button>{songMenuOpen&&<div className="song-menu" role="menu"><Link role="menuitem" href={`/hymnos/${encodeURIComponent(selected.id)}/editar`}>Editar himno</Link><button role="menuitem" className="trash-option" disabled={actionBusy} onClick={trashSelected}>Mover a papelera</button></div>}</div>}</div>
          <div className="facts"><span><small>TONALIDAD</small><b>{selected.key?`${selected.key} (${selected.keyName})`:'-'}</b></span><span><small>TEMPO</small><b>{selected.bpm?`${selected.bpm} BPM`:'-'}</b></span><span><small>REFERENCIA</small><b>{selected.scripture||'-'}</b></span></div>
          <dl className="hymn-identity"><div><dt>AUTORÍA</dt><dd>{selected.authors.length?selected.authors.map(author=><button key={author} onClick={()=>filterBy(author)}>{author}</button>):'-'}</dd></div><div><dt>AÑO</dt><dd>{selected.year??'-'}</dd></div><div><dt>TÍTULO ORIGINAL</dt><dd>{selected.originalTitle||'-'}</dd></div><div><dt>TRADUCCIÓN</dt><dd>{selected.translator||'-'}</dd></div></dl>
          <div className="theme-block"><small>TEMÁTICAS</small><div>{selected.themes.length?selected.themes.map(theme=><button key={theme} onClick={()=>filterBy(theme)}>{theme}</button>):<em>-</em>}</div></div>
          <div className="tabs" role="tablist"><button role="tab" aria-selected={visibleTab==='letra'} onClick={()=>setTab('letra')} className={visibleTab==='letra'?'active':''}>Letra</button><button role="tab" aria-selected={visibleTab==='historia'} onClick={()=>setTab('historia')} className={visibleTab==='historia'?'active':''}>Historia</button>{viewer.canViewDirectorNotes&&selected.directorNotes&&<button role="tab" aria-selected={visibleTab==='notas'} onClick={()=>setTab('notas')} className={visibleTab==='notas'?'active':''}>Notas <span>Privado</span></button>}<button role="tab" aria-selected={visibleTab==='recursos'} onClick={()=>setTab('recursos')} className={visibleTab==='recursos'?'active':''}>Recursos <span>{selected.resources.length+(selected.youtubeUrl?1:0)}</span></button></div>
          {visibleTab==='letra'&&<div className="lyrics">{selected.lyric.length?selected.lyric.map((line,index)=>structureLabel.test(line.trim())?<small className="section-label" key={`${line}-${index}`}>{line}</small>:<p key={`${line}-${index}`}>{line}</p>):<p className="pending-copy">-</p>}</div>}
          {visibleTab==='historia'&&<article className="history"><p className="eyebrow">HISTORICIDAD DEL HIMNO</p><h3>Origen y uso congregacional</h3><p>{selected.history||'-'}</p><dl><div><dt>Texto original</dt><dd>{selected.authors.join(', ')||'-'}</dd></div><div><dt>Traducción utilizada</dt><dd>{selected.translator||'-'}</dd></div><div><dt>Primera publicación</dt><dd>{selected.year??'-'}</dd></div></dl></article>}
          {visibleTab==='notas'&&viewer.canViewDirectorNotes&&<article className="director-notes"><p className="eyebrow">SOLO LIDERAZGO</p><h3>Notas del director</h3><p>{selected.directorNotes||'-'}</p></article>}
          {visibleTab==='recursos'&&<div className="resource-list">{selected.resources.map(r=>r.external?<button key={r.label} className="resource" onClick={()=>setPreviewResource(r)} aria-label={`Ver ${r.label} dentro de Himnodia IBGI`}><span className={`file-kind ${r.kind==='AUDIO'?'audio':''}`}>{r.kind==='AUDIO'?'▶':'PDF'}</span><span><b>{r.label}</b><small>{r.meta}{viewer.member&&<> · <em className={`visibility-label ${r.visibility==='private'?'private':''}`}>{r.visibility==='private'?'Privado':'Público'}</em></>}</small></span><span className="resource-view">Ver</span></button>:r.kind==='PDF'&&r.url?<a key={r.label} className="resource" href={r.url} target="_blank" rel="noreferrer"><span className="file-kind">PDF</span><span><b>{r.label}</b><small>{r.meta}{viewer.member&&<> · <em className={`visibility-label ${r.visibility==='private'?'private':''}`}>{r.visibility==='private'?'Privado':'Público'}</em></>}</small></span><span className="download">↗</span></a>:<button key={r.label} className="resource" onClick={()=>r.kind==='AUDIO'&&playResource(r)}><span className={`file-kind ${r.kind==='AUDIO'?'audio':''}`}>{r.kind==='AUDIO'?(playing===r.label?'Ⅱ':'▶'):'PDF'}</span><span><b>{r.label}</b><small>{r.meta}{viewer.member&&<> · <em className={`visibility-label ${r.visibility==='private'?'private':''}`}>{r.visibility==='private'?'Privado':'Público'}</em></>}</small></span><span className="download">{r.kind==='PDF'?'↓':'···'}</span></button>)}{selected.youtubeUrl&&<a className="resource youtube-row" href={selected.youtubeUrl} target="_blank" rel="noreferrer" aria-label="Ver referencia en YouTube, abre en otra pestaña"><span className="file-kind youtube-kind">▶</span><span><b>Ver referencia en YouTube</b><small>Video de referencia · YouTube</small></span><span className="download">↗</span></a>}{!selected.resources.length&&!selected.youtubeUrl&&<p className="empty-resource">Todavía no hay recursos disponibles para tu nivel de acceso.</p>}</div>}
          <div className="detail-actions"><button className="secondary" onClick={()=>openDetailTab('letra')}>Vista de ensayo</button><button className="primary" onClick={()=>openDetailTab('recursos')}>Preparar alabanza</button></div>
        </aside>
      </div>
    </section>
    {previewResource&&<div className="drive-viewer-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setPreviewResource(null);}}><section className="drive-viewer" role="dialog" aria-modal="true" aria-labelledby="drive-viewer-title"><header><div><span>{previewResource.kind==='AUDIO'?'AUDIO · GOOGLE DRIVE':'PDF · GOOGLE DRIVE'}</span><h2 id="drive-viewer-title">{previewResource.label}</h2></div><div className="drive-viewer-header-actions">{driveDownloadUrl(previewResource.url)&&<a className="drive-download-action" href={driveDownloadUrl(previewResource.url)!} target="_blank" rel="noreferrer" aria-label={`Descargar ${previewResource.label} desde Google Drive`} title="Descargar desde Google Drive"><Download aria-hidden="true" size={18} strokeWidth={2}/></a>}<button type="button" onClick={()=>setPreviewResource(null)} aria-label="Cerrar visor">×</button></div></header><div className="drive-viewer-frame">{drivePreviewUrl(previewResource.url)?<iframe src={drivePreviewUrl(previewResource.url)!} title={`Vista previa de ${previewResource.label}`} allow="autoplay"/>:<div className="drive-viewer-fallback"><b>No pudimos generar la vista integrada.</b><p>El archivo sigue disponible de forma segura en Google Drive.</p></div>}</div><footer><span>El archivo se reproduce desde Google Drive y no se copia a Himnodia IBGI.</span><div><button type="button" className="secondary" onClick={()=>setPreviewResource(null)}>Cerrar</button>{previewResource.url&&<a className="primary" href={previewResource.url} target="_blank" rel="noreferrer">Abrir en Drive ↗</a>}</div></footer></section></div>}
    <nav className="mobile-nav" aria-label="Navegación móvil"><a className="active" href="#biblioteca"><span>⌂</span>Biblioteca</a><span className="disabled" aria-disabled="true"><span>◇</span>Colecciones</span><span className="disabled" aria-disabled="true"><span>♡</span>Favoritos</span>{viewer.isAdmin?<Link href="/admin"><span>◎</span>Admin</Link>:viewer.signedIn?<a href="/auth/logout?return_to=%2F"><span>◉</span>Salir</a>:<Link href="/login"><span>◉</span>Iniciar sesión</Link>}</nav>
  </main>;
}
