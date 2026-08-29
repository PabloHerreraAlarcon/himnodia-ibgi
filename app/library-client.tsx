'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AppLink as Link } from './ui/app-link';
import { Download, ExternalLink, Eye, FileMusic, Globe2, Guitar, Headphones, Info, LockKeyhole, Pause, Play } from 'lucide-react';
import type { CatalogPayload, CatalogResource as Resource, CatalogSong as Song, CatalogViewer as Viewer } from '../lib/catalog';
import { participationOptions } from '../lib/participation';
import { musicalKeyOptions } from '../lib/musical-keys';
import { jsonString, readJsonRecord } from '../lib/http-json';
import { ConfirmationDialog } from './ui/confirmation-dialog';
import { PrimaryNavigation } from './ui/primary-navigation';
import { SidebarProfile } from './ui/sidebar-profile';
import { catalogTitleCollator } from '../lib/catalog-order';

const emptySong: Song = {id:'',title:'No hay himnos en la biblioteca',originalTitle:'',authors:[],translator:'',year:null,key:'',keyName:'',timeSignature:'',bpm:null,themes:[],musicians:'',scripture:'',history:'',lyric:[],category:'hymn',resources:[]};
const mobilePageSize = 15;
const desktopPageSize = 20;
const detailCacheSize = 24;
const titleCollator = catalogTitleCollator;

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
const youtubeEmbedUrl = (value?: string | null) => {
  if (!value) return null;
  try {
    const url=new URL(value);
    const id=url.hostname==='youtu.be'?url.pathname.slice(1):url.pathname.startsWith('/shorts/')?url.pathname.split('/')[2]:url.searchParams.get('v');
    return id&&/^[A-Za-z0-9_-]{6,}$/.test(id)?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`:null;
  } catch { return null; }
};

export default function LibraryClient({initialPayload,initialSelectedId}:{initialPayload:CatalogPayload;initialSelectedId?:string}) {
  const [songs,setSongs]=useState<Song[]>(initialPayload.songs);
  const [catalogLoading,setCatalogLoading]=useState(initialPayload.songs.length<initialPayload.totalSongs);
  const [selectedId,setSelectedId]=useState<string>(initialSelectedId||initialPayload.songs[0]?.id||'');
  const [selectedDetail,setSelectedDetail]=useState<Song|undefined>(()=>initialPayload.songs.find(song=>song.id===(initialSelectedId||initialPayload.songs[0]?.id)&&song.detailLoaded));
  const [detailLoadingId,setDetailLoadingId]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const [categoryFilter,setCategoryFilter]=useState<'all'|'hymn'|'worship'|'exaltation'>('all');
  const [sortMode,setSortMode]=useState<'alphabetical'|'recent'>('alphabetical');
  const [keyFilter,setKeyFilter]=useState<string>('all');
  const [participationFilter,setParticipationFilter]=useState<string>('');
  const [themeFilter,setThemeFilter]=useState<string>('all');
  const [leadershipFilter,setLeadershipFilter]=useState<'all'|'with_notes'|'requires_attention'|'both'>('all');
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [mobilePage,setMobilePage]=useState(0);
  const [desktopPage,setDesktopPage]=useState(0);
  const [tab,setTab]=useState<'letra'|'historia'|'notas'|'recursos'>('letra');
  const [songMenuOpen,setSongMenuOpen]=useState(false);
  const [actionBusy,setActionBusy]=useState(false);
  const [actionError,setActionError]=useState('');
  const [undoArchive,setUndoArchive]=useState<Song|null>(null);
  const [playing,setPlaying]=useState<string|null>(null);
  const [previewResource,setPreviewResource]=useState<Resource|null>(null);
  const [youtubePreviewOpen,setYoutubePreviewOpen]=useState(false);
  const [pendingAction,setPendingAction]=useState<'archive'|'trash'|null>(null);
  const [trashPhrase,setTrashPhrase]=useState('');
  const [archiveReason,setArchiveReason]=useState('Ya no forma parte del repertorio activo');
  const audioRef=useRef<HTMLAudioElement|null>(null);
  const filterPopoverRef=useRef<HTMLDivElement|null>(null);
  const searchRef=useRef<HTMLInputElement|null>(null);
  const dialogRef=useRef<HTMLElement|null>(null);
  const detailPanelRef=useRef<HTMLElement|null>(null);
  const detailCacheRef=useRef<Map<string,Song>>(new Map(initialPayload.songs.filter(song=>song.detailLoaded).map(song=>[song.id,song])));
  const detailRequestRef=useRef<{id:string;controller:AbortController}|null>(null);

  const viewer:Viewer=initialPayload.viewer;

  useEffect(()=>{
    if(initialPayload.songs.length>=initialPayload.totalSongs)return;
    const controller=new AbortController();
    fetch('/api/songs?view=summary',{headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal})
      .then(async response=>{
        if(!response.ok)throw new Error('No pudimos completar la carga de la biblioteca.');
        return response.json() as Promise<CatalogPayload>;
      })
      .then(payload=>{
        if(!Array.isArray(payload.songs))throw new Error('La respuesta de la biblioteca no es válida.');
        setSongs(payload.songs);
      })
      .catch(reason=>{
        if(reason instanceof DOMException&&reason.name==='AbortError')return;
        setActionError(reason instanceof Error?reason.message:'No pudimos completar la carga de la biblioteca.');
      })
      .finally(()=>setCatalogLoading(false));
    return()=>controller.abort();
  },[initialPayload.songs.length,initialPayload.totalSongs]);

  useEffect(()=>()=>detailRequestRef.current?.controller.abort(),[]);

  const activeAdvancedCount =
    (keyFilter !== 'all' ? 1 : 0) +
    (viewer.member && participationFilter !== '' ? 1 : 0) +
    (themeFilter !== 'all' ? 1 : 0) +
    (viewer.canViewDirectorNotes && leadershipFilter !== 'all' ? 1 : 0) +
    (sortMode !== 'alphabetical' ? 1 : 0);

  const filtered=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return songs.filter(song=>{
      const matchesCategory=categoryFilter==='all'||song.category===categoryFilter;
      const matchesKey=keyFilter==='all'?true:keyFilter==='missing'?!song.key:song.key===keyFilter;
      const matchesParticipation=!viewer.member||!participationFilter
        ? true
        : song.musicians===participationFilter;
      const matchesTheme=themeFilter==='all'||song.themes.includes(themeFilter);
      const matchesLeadership=!viewer.canViewDirectorNotes||leadershipFilter==='all'
        ? true
        : leadershipFilter==='with_notes'
        ? Boolean(song.directorNotes)
        : leadershipFilter==='requires_attention'
        ? Boolean(song.requiresAttention)
        : leadershipFilter==='both'
        ? Boolean(song.directorNotes)&&Boolean(song.requiresAttention)
        : true;
      const matchesSearch=!q||song.title.toLowerCase().includes(q)||song.originalTitle.toLowerCase().includes(q)||song.authors.some(a=>a.toLowerCase().includes(q))||song.translator.toLowerCase().includes(q)||song.themes.some(t=>t.toLowerCase().includes(q))||(viewer.member&&song.musicians.toLowerCase().includes(q));

      return matchesCategory&&matchesKey&&matchesParticipation&&matchesTheme&&matchesLeadership&&matchesSearch;
    }).sort((a,b)=>{
      if(sortMode==='alphabetical')return titleCollator.compare(a.title,b.title);
      if(sortMode==='recent'){
        const aNum=parseInt(a.id.replace(/^db-/,''),10)||0;
        const bNum=parseInt(b.id.replace(/^db-/,''),10)||0;
        return bNum-aNum;
      }
      return 0;
    });
  },[songs,query,categoryFilter,keyFilter,participationFilter,themeFilter,leadershipFilter,sortMode,viewer.member,viewer.canViewDirectorNotes]);

  const availableKeyOptions=useMemo(()=>{
    const usedKeys=new Set(songs.map(song=>song.key).filter(Boolean));
    return musicalKeyOptions.filter(([value])=>usedKeys.has(value));
  },[songs]);

  const availableThemes=useMemo(()=>{
    const fromCatalogs=initialPayload.catalogs?.themes??[];
    const fromSongs=songs.flatMap(s=>s.themes);
    const unique=Array.from(new Set([...fromCatalogs,...fromSongs].filter(Boolean)));
    return unique.sort((a,b)=>titleCollator.compare(a,b));
  },[initialPayload.catalogs,songs]);

  const mobilePageCount=Math.max(1,Math.ceil(filtered.length/mobilePageSize));
  const desktopPageCount=Math.max(1,Math.ceil(filtered.length/desktopPageSize));
  const safeMobilePage=Math.min(mobilePage,mobilePageCount-1);
  const safeDesktopPage=Math.min(desktopPage,desktopPageCount-1);
  const mobileStart=safeMobilePage*mobilePageSize;
  const mobileEnd=mobileStart+mobilePageSize;
  const desktopStart=safeDesktopPage*desktopPageSize;
  const desktopEnd=Math.min(desktopStart+desktopPageSize,filtered.length);
  const selectedSummary=songs.find(s=>s.id===selectedId)??songs[0]??emptySong;
  const selected=selectedDetail?.id===selectedId?selectedDetail:selectedSummary;
  const detailLoading=detailLoadingId===selectedId;
  const visibleTab=tab==='notas'&&(!viewer.canViewDirectorNotes||(!selected.directorNotes&&!selected.requiresAttention))?'letra':tab;

  const resetPagination=()=>{setMobilePage(0);setDesktopPage(0);};
  const clearAdvancedFilters=()=>{
    setKeyFilter('all');
    setParticipationFilter('');
    setThemeFilter('all');
    setLeadershipFilter('all');
    setSortMode('alphabetical');
    resetPagination();
  };
  const resetLibrary=()=>{
    setQuery('');
    setCategoryFilter('all');
    clearAdvancedFilters();
    setFiltersOpen(false);
  };
  const filterBy=(value:string)=>{setQuery(value);resetPagination();document.querySelector('.library-panel')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const rememberDetail=(detail:Song)=>{
    const cache=detailCacheRef.current;
    cache.delete(detail.id);
    cache.set(detail.id,detail);
    while(cache.size>detailCacheSize){
      const oldest=cache.keys().next().value as string|undefined;
      if(!oldest)break;
      cache.delete(oldest);
    }
  };
  const selectSong=(id:string)=>{
    setSelectedId(id);
    setSongMenuOpen(false);
    setActionError('');
    const target=songs.find(song=>song.id===id);
    const cached=detailCacheRef.current.get(id);
    if(cached){
      rememberDetail(cached);
      setSelectedDetail(cached);
      setDetailLoadingId(null);
      detailRequestRef.current?.controller.abort();
      detailRequestRef.current=null;
    }else if(target&&!target.detailLoaded){
      detailRequestRef.current?.controller.abort();
      const controller=new AbortController();
      detailRequestRef.current={id,controller};
      setSelectedDetail(undefined);
      setDetailLoadingId(id);
      fetch(`/api/songs?detail=${encodeURIComponent(id)}`,{headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal})
        .then(async response=>{
          if(!response.ok)throw new Error('No pudimos cargar la ficha completa del himno.');
          return response.json() as Promise<CatalogPayload>;
        })
        .then(payload=>{
          const detail=payload.songs[0];
          if(!detail)throw new Error('El himno ya no está disponible.');
          rememberDetail(detail);
          if(detailRequestRef.current?.id===detail.id)setSelectedDetail(detail);
        })
        .catch(reason=>{
          if(reason instanceof DOMException&&reason.name==='AbortError')return;
          if(detailRequestRef.current?.id===id)setActionError(reason instanceof Error?reason.message:'No pudimos cargar la ficha completa del himno.');
        })
        .finally(()=>{
          if(detailRequestRef.current?.id===id){
            detailRequestRef.current=null;
            setDetailLoadingId(null);
          }
        });
    }else{
      setSelectedDetail(target);
      setDetailLoadingId(null);
    }
    window.requestAnimationFrame(()=>{
      const detailPanel=detailPanelRef.current;
      if(!detailPanel)return;
      const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(window.matchMedia('(max-width: 820px)').matches){
        detailPanel.scrollTo({top:0,behavior:'auto'});
        detailPanel.scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'start'});
        return;
      }
      detailPanel.scrollTo({top:0,behavior:reducedMotion?'auto':'smooth'});
    });
  };
  const goToMobilePage=(page:number)=>{setMobilePage(Math.max(0,Math.min(page,mobilePageCount-1)));document.querySelector('.song-list')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const goToDesktopPage=(page:number)=>{setDesktopPage(Math.max(0,Math.min(page,desktopPageCount-1)));document.querySelector('.song-list')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const playResource=(resource:Resource)=>{if(playing===resource.label){audioRef.current?.pause();setPlaying(null);return;}audioRef.current?.pause();setActionError('');if(resource.url){const audio=new Audio(resource.url);audioRef.current=audio;audio.onended=()=>setPlaying(null);audio.onerror=()=>{setPlaying(null);setActionError('No pudimos reproducir este audio. Puedes intentar abrir el recurso directamente.');};audio.play().then(()=>setPlaying(resource.label)).catch(()=>{setPlaying(null);setActionError('El navegador no permitió iniciar el audio. Inténtalo nuevamente desde el botón Reproducir.');});}else setActionError('Este audio no tiene un archivo disponible.');};
  const requestTrash=()=>{setSongMenuOpen(false);setActionError('');setTrashPhrase('');setPendingAction('trash');};
  const requestArchive=()=>{setSongMenuOpen(false);setActionError('');setArchiveReason('Ya no forma parte del repertorio activo');setPendingAction('archive');};
  const trashSelected=async()=>{if(!selected?.id.startsWith('db-')||trashPhrase!=='BORRAR')return;setActionBusy(true);setActionError('');try{const response=await fetch(`/api/songs/${encodeURIComponent(selected.id)}/trash`,{method:'POST',headers:{Accept:'application/json','X-Confirm-Delete':trashPhrase}});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos enviar el himno a la papelera.');const remaining=songs.filter(song=>song.id!==selected.id);setSongs(remaining);if(remaining[0])selectSong(remaining[0].id);else setSelectedId('');setPendingAction(null);setTrashPhrase('');}catch(reason){setPendingAction(null);setTrashPhrase('');setActionError(reason instanceof Error?reason.message:'No pudimos completar la acción.');}finally{setActionBusy(false);}};
  const archiveSelected=async()=>{if(!selected?.id.startsWith('db-'))return;const archivedSong=selected;setActionBusy(true);setActionError('');try{const response=await fetch(`/api/songs/${encodeURIComponent(selected.id)}/status`,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({action:'archive',reason:archiveReason.trim()})});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos archivar el himno.');const remaining=songs.filter(song=>song.id!==selected.id);setSongs(remaining);if(remaining[0])selectSong(remaining[0].id);else setSelectedId('');setPendingAction(null);setUndoArchive(archivedSong);}catch(reason){setPendingAction(null);setActionError(reason instanceof Error?reason.message:'No pudimos completar la acción.');}finally{setActionBusy(false);}};
  const undoArchiveSelected=async()=>{if(!undoArchive)return;setActionBusy(true);setActionError('');try{const response=await fetch(`/api/songs/${encodeURIComponent(undoArchive.id)}/status`,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({action:'restore'})});const data=await readJsonRecord(response);if(!response.ok)throw new Error(jsonString(data.error)||'No pudimos deshacer el archivo.');rememberDetail(undoArchive);setSongs(current=>[...current,undoArchive].sort((a,b)=>titleCollator.compare(a.title,b.title)));selectSong(undoArchive.id);setUndoArchive(null);}catch(reason){setActionError(reason instanceof Error?reason.message:'No pudimos deshacer la acción.');}finally{setActionBusy(false);}};

  useEffect(()=>{
    if(!filtersOpen)return;
    const handleOutside=(event:MouseEvent)=>{
      if(filterPopoverRef.current&&!filterPopoverRef.current.contains(event.target as Node)){
        setFiltersOpen(false);
      }
    };
    const handleEscape=(event:KeyboardEvent)=>{
      if(event.key==='Escape')setFiltersOpen(false);
    };
    document.addEventListener('mousedown',handleOutside);
    window.addEventListener('keydown',handleEscape);
    return()=>{
      document.removeEventListener('mousedown',handleOutside);
      window.removeEventListener('keydown',handleEscape);
    };
  },[filtersOpen]);

  useEffect(()=>{const shortcut=(event:KeyboardEvent)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();searchRef.current?.focus();}};window.addEventListener('keydown',shortcut);return()=>window.removeEventListener('keydown',shortcut);},[]);

  useEffect(()=>{if(!previewResource&&!youtubePreviewOpen)return;const previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;const dialog=dialogRef.current;window.requestAnimationFrame(()=>dialog?.querySelector<HTMLElement>('[data-dialog-close]')?.focus());const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setPreviewResource(null);setYoutubePreviewOpen(false);return;}if(event.key==='Tab'&&dialog){const focusable=[...dialog.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])')];if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}};document.body.style.overflow='hidden';window.addEventListener('keydown',close);return()=>{document.body.style.overflow='';window.removeEventListener('keydown',close);previousFocus?.focus();};},[previewResource,youtubePreviewOpen]);

  return <main className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand church-brand" aria-label="IBGI, volver al inicio" onClick={resetLibrary}><img src="/brand/ibgi.svg" alt="IBGI" /></Link>
      <PrimaryNavigation active="library" signedIn={viewer.signedIn} canEdit={viewer.canEdit} isAdmin={viewer.isAdmin} drafts={initialPayload.workflow.drafts} archived={initialPayload.workflow.archived} onLibraryClick={resetLibrary}/>
      <SidebarProfile signedIn={viewer.signedIn} displayName={viewer.displayName} role={viewer.role} returnTo="/"/>
    </aside>
    <section className="workspace" id="biblioteca">
      {undoArchive&&<div className="action-toast" role="status"><span>“{undoArchive.title}” fue archivado.</span><button disabled={actionBusy} onClick={undoArchiveSelected}>Deshacer</button><button aria-label="Cerrar mensaje" onClick={()=>setUndoArchive(null)}>×</button></div>}
      <header className="topbar"><div><p className="eyebrow">REPERTORIO</p><h1>Himnodia IBGI</h1></div><div className="top-actions">{viewer.canEdit?<Link className="primary add-hymn-link" href="/hymnos/nuevo">＋ Añadir himno</Link>:!viewer.signedIn?<Link className="secondary add-hymn-link" href="/login">Iniciar sesión</Link>:null}</div></header>
      <div className="content-grid fixed-grid">
        <section className="library-panel" aria-label="Listado de repertorio">
          <div className="library-search"><label className="search"><span>⌕</span><input ref={searchRef} value={query} onChange={e=>{setQuery(e.target.value);resetPagination();}} placeholder={viewer.member?'Buscar himno, autor, tema o músicos…':'Buscar himno, autor o tema…'} aria-label="Buscar repertorio"/><kbd>⌘ K</kbd></label></div>
          <div className="filter-row">
            <button className={`filter ${categoryFilter==='all'?'active':''}`} onClick={()=>{setCategoryFilter('all');setQuery('');resetPagination();}}>Todos</button>
            <button className={`filter ${categoryFilter==='hymn'?'active':''}`} onClick={()=>{setCategoryFilter('hymn');resetPagination();}}>Himnos</button>
            <button className={`filter ${categoryFilter==='worship'?'active':''}`} onClick={()=>{setCategoryFilter('worship');resetPagination();}}>Adoración</button>
            <button className={`filter ${categoryFilter==='exaltation'?'active':''}`} onClick={()=>{setCategoryFilter('exaltation');resetPagination();}}>Exaltación</button>
            <div className="advanced-filters-wrap" ref={filterPopoverRef}>
              <button
                type="button"
                className={`filter more-filters-btn ${activeAdvancedCount>0?'has-active':''} ${filtersOpen?'open':''}`}
                onClick={()=>setFiltersOpen(prev=>!prev)}
                aria-expanded={filtersOpen}
                aria-haspopup="dialog"
                aria-controls="advanced-filters-popover"
              >
                <span>＋ Más filtros</span>
                {activeAdvancedCount>0&&<span className="filters-count-badge">· {activeAdvancedCount}</span>}
              </button>
              {filtersOpen&&(
                <div id="advanced-filters-popover" className="filters-popover" role="dialog" aria-label="Filtros avanzados">
                  <div className="popover-header">
                    <strong>Filtros avanzados</strong>
                    <button type="button" className="popover-close" onClick={()=>setFiltersOpen(false)} aria-label="Cerrar filtros">×</button>
                  </div>
                  <div className="popover-body">
                    <label className="popover-field">
                      <span>Tonalidad</span>
                      <select value={keyFilter} onChange={e=>{setKeyFilter(e.target.value);resetPagination();}}>
                        <option value="all">Todas las tonalidades</option>
                        {availableKeyOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}
                        <option value="missing">Sin tonalidad</option>
                      </select>
                    </label>

                    {viewer.member&&(
                      <label className="popover-field">
                        <span>Participación</span>
                        <select value={participationFilter} onChange={e=>{setParticipationFilter(e.target.value);resetPagination();}}>
                          <option value="">Sin especificar</option>
                          {participationOptions.map(option=><option key={option} value={option}>{option}</option>)}
                        </select>
                      </label>
                    )}

                    <label className="popover-field">
                      <span>Temática</span>
                      <select value={themeFilter} onChange={e=>{setThemeFilter(e.target.value);resetPagination();}}>
                        <option value="all">Todas las temáticas</option>
                        {availableThemes.map(theme=><option key={theme} value={theme}>{theme}</option>)}
                      </select>
                    </label>

                    {viewer.canViewDirectorNotes&&(
                      <label className="popover-field">
                        <span>Estado de liderazgo</span>
                        <select value={leadershipFilter} onChange={e=>{setLeadershipFilter(e.target.value as typeof leadershipFilter);resetPagination();}}>
                          <option value="all">Todos los estados</option>
                          <option value="with_notes">Con notas</option>
                          <option value="requires_attention">Requiere atención</option>
                          <option value="both">Notas y atención</option>
                        </select>
                      </label>
                    )}

                    <label className="popover-field">
                      <span>Ordenar por</span>
                      <select value={sortMode} onChange={e=>{setSortMode(e.target.value as typeof sortMode);resetPagination();}}>
                        <option value="alphabetical">Orden alfabético</option>
                        <option value="recent">Más recientes</option>
                      </select>
                    </label>
                  </div>
                  <div className="popover-footer">
                    <button
                      type="button"
                      className="popover-reset-btn"
                      disabled={activeAdvancedCount===0}
                      onClick={clearAdvancedFilters}
                    >
                      Limpiar filtros
                    </button>
                    <button
                      type="button"
                      className="popover-apply-btn"
                      onClick={()=>setFiltersOpen(false)}
                    >
                      Listo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="library-results-count">
            <span>{catalogLoading&&query===''&&categoryFilter==='all'&&activeAdvancedCount===0?initialPayload.totalSongs:filtered.length} {(catalogLoading?initialPayload.totalSongs:filtered.length)===1?'resultado':'resultados'}</span>
          </div>
          <div className="song-list">{filtered.map((song,index)=><button key={song.id} className={`song-row ${viewer.member?'':'public-song-row'} ${selected.id===song.id?'selected':''} ${index>=mobileStart&&index<mobileEnd?'mobile-page-visible':''} ${index>=desktopStart&&index<desktopEnd?'desktop-page-visible':''}`} onClick={()=>selectSong(song.id)}><span className="song-index">{String(index+1).padStart(2,'0')}</span><span className="song-main"><b>{song.title}{viewer.canViewDirectorNotes&&(song.requiresAttention?<span className="status-dot dot-attention" role="img" title="Requiere atención del liderazgo" aria-label="Requiere atención del liderazgo"/>:Boolean(song.directorNotes)?<span className="status-dot dot-note" role="img" title="Tiene nota del liderazgo" aria-label="Tiene nota del liderazgo"/>:null)}</b><small>{song.authors.join(' · ')||'-'}</small></span>{viewer.member&&<span className="song-meta musicians-meta"><small>PARTICIPACIÓN</small><b>{song.musicians||'-'}</b></span>}<span className="chevron">›</span></button>)}{filtered.length===0&&<p className="empty">No encontramos resultados para “{query}”.</p>}</div>
          {filtered.length>desktopPageSize&&<nav className="desktop-song-pagination" aria-label="Páginas del repertorio"><button type="button" disabled={safeDesktopPage===0} onClick={()=>goToDesktopPage(safeDesktopPage-1)}>← Anterior</button><span>Página {safeDesktopPage+1} de {desktopPageCount}</span><button type="button" disabled={safeDesktopPage===desktopPageCount-1} onClick={()=>goToDesktopPage(safeDesktopPage+1)}>Siguiente →</button></nav>}
          {filtered.length>mobilePageSize&&<nav className="mobile-song-pagination" aria-label="Páginas del repertorio"><button type="button" disabled={safeMobilePage===0} onClick={()=>goToMobilePage(safeMobilePage-1)}>← Anterior</button><span>Página {safeMobilePage+1} de {mobilePageCount}</span><button type="button" disabled={safeMobilePage===mobilePageCount-1} onClick={()=>goToMobilePage(safeMobilePage+1)}>Siguiente →</button></nav>}
          <p className="result-count desktop-result-count">{filtered.length?`Mostrando ${desktopStart+1}–${desktopEnd} de ${filtered.length}`:'0 resultados'}</p>
          <p className="result-count mobile-result-count">{filtered.length?`Mostrando ${mobileStart+1}–${mobileEnd} de ${filtered.length}`:'0 resultados'}</p>
        </section>
        <aside ref={detailPanelRef} className={`detail-panel ${detailLoading?'detail-is-loading':''}`} aria-label={`Detalle de ${selected.title}`} aria-busy={detailLoading}>
          {actionError&&<div className="inline-action-error" role="alert">{actionError}</div>}
          {detailLoading&&<div className="detail-loading-status" role="status"><span aria-hidden="true"/>Cargando ficha…</div>}
          <div className="detail-heading"><img className="hymn-logo" src="/brand/sgv.svg" alt="SGV"/><div><p className="eyebrow">{selected.category==='worship'?'ADORACIÓN':selected.category==='exaltation'?'EXALTACIÓN':'HIMNO'} {viewer.canEdit&&<span className="state-badge state-active">Publicado</span>}</p><h2>{selected.title}</h2><p>{selected.authors.join(' · ')||'-'}</p></div>{viewer.canEdit&&selected.id.startsWith('db-')&&<div className="song-menu-wrap"><button className="more" aria-label="Opciones del himno" aria-expanded={songMenuOpen} onClick={()=>setSongMenuOpen(value=>!value)}>•••</button>{songMenuOpen&&<div className="song-menu" role="menu"><Link role="menuitem" href={`/hymnos/${encodeURIComponent(selected.id)}/editar`}>Editar himno</Link><button role="menuitem" disabled={actionBusy} onClick={requestArchive}>Archivar himno</button><button role="menuitem" className="trash-option" disabled={actionBusy} onClick={requestTrash}>Mover a papelera</button></div>}</div>}</div>
          <div className="facts"><span><small>TONALIDAD</small><b>{selected.key?`${selected.key} (${selected.keyName})`:'-'}</b></span><span><small>COMPÁS</small><b>{selected.timeSignature||'-'}</b></span><span><small>TEMPO</small><b>{selected.bpm?`${selected.bpm} BPM`:'-'}</b></span><span><small>AÑO</small><b>{selected.year??'-'}</b></span></div>
          <dl className="hymn-identity"><div><dt>AUTORÍA</dt><dd>{selected.authors.length?selected.authors.map(author=><button key={author} onClick={()=>filterBy(author)}>{author}</button>):'-'}</dd></div><div><dt>TÍTULO ORIGINAL</dt><dd>{selected.originalTitle||'-'}</dd></div><div><dt>TRADUCCIÓN</dt><dd>{selected.translator?<button onClick={()=>filterBy(selected.translator)}>{selected.translator}</button>:'-'}</dd></div><div><dt>REFERENCIAS BÍBLICAS</dt><dd className="scripture-list">{selected.scripture?splitScriptures(selected.scripture).map(reference=><span key={reference}>{reference}</span>):'-'}</dd></div></dl>
          <div className="theme-block"><small>TEMÁTICAS</small><div>{selected.themes.length?selected.themes.map(theme=><button key={theme} onClick={()=>filterBy(theme)}>{theme}</button>):<em>-</em>}</div></div>
          <div className="tabs" role="tablist"><button role="tab" aria-selected={visibleTab==='letra'} onClick={()=>setTab('letra')} className={visibleTab==='letra'?'active':''}>Letra</button><button role="tab" aria-selected={visibleTab==='historia'} onClick={()=>setTab('historia')} className={visibleTab==='historia'?'active':''}>Sobre el himno</button>{viewer.canViewDirectorNotes&&(selected.directorNotes||selected.requiresAttention)&&<button role="tab" aria-selected={visibleTab==='notas'} onClick={()=>setTab('notas')} className={visibleTab==='notas'?'active':''}>Notas {selected.requiresAttention?<span className="tab-status-dot dot-attention" role="img" title="Requiere atención del liderazgo" aria-label="Requiere atención del liderazgo"/>:Boolean(selected.directorNotes)?<span className="tab-status-dot dot-note" role="img" title="Tiene nota del liderazgo" aria-label="Tiene nota del liderazgo"/>:null}<span className="tab-privacy">Privado</span></button>}<button role="tab" aria-selected={visibleTab==='recursos'} onClick={()=>setTab('recursos')} className={visibleTab==='recursos'?'active':''}>Recursos <span className="tab-count">{selected.resources.length+(selected.youtubeUrl?1:0)}</span></button></div>
          {visibleTab==='letra'&&<div className="lyrics">{selected.lyric.length?selected.lyric.map((line,index)=>structureLabel.test(line.trim())?<small className="section-label" key={`${line}-${index}`}>{line}</small>:<p key={`${line}-${index}`}>{line}</p>):<p className="pending-copy">-</p>}</div>}
          {visibleTab==='historia'&&<article className="history"><p className="eyebrow">SOBRE EL HIMNO</p><h3>Información y contexto</h3><p>{selected.history||'-'}</p>{selected.history&&<aside className="history-documentation-note"><span className="history-documentation-icon" aria-hidden="true"><Info size={16} strokeWidth={1.8}/></span><p><b>Nota documental.</b> Esta reseña reúne información histórica disponible. Algunos datos pueden variar entre fuentes, ediciones y traducciones, por lo que permanece abierta a precisiones y correcciones.</p></aside>}<dl><div><dt>Texto original</dt><dd>{selected.authors.join(', ')||'-'}</dd></div><div><dt>Traducción utilizada</dt><dd>{selected.translator||'-'}</dd></div><div><dt>Primera publicación</dt><dd>{selected.year??'-'}</dd></div></dl>{Boolean(selected.researchSources?.length)&&<section className="research-sources"><div className="research-sources-heading"><div><p className="eyebrow">FUENTES DOCUMENTALES</p><h4>Referencias consultadas</h4></div></div>{selected.researchSources!.map(source=><a href={source.url} target="_blank" rel="noreferrer" key={source.url}><span className="research-source-icon" aria-hidden="true"><ExternalLink size={16}/></span><span className="research-source-copy"><b>{source.title}</b><span>{source.publisher||'Fuente documental'}{source.supports?` · Respalda: ${source.supports}`:''}</span>{viewer.canEdit&&source.notes&&<small>{source.notes}</small>}</span></a>)}</section>}</article>}
          {visibleTab==='notas'&&viewer.canViewDirectorNotes&&<article className="director-notes"><p className="eyebrow">SOLO LIDERAZGO</p><h3>Notas del liderazgo</h3>{selected.requiresAttention&&<div className="attention-banner" role="status"><span className="status-dot dot-attention" aria-hidden="true"/> <span>Esta canción está marcada como <strong>Requiere atención del liderazgo</strong>.</span></div>}<p>{selected.directorNotes||(selected.requiresAttention?'No hay notas de texto adicionales, pero la canción está marcada como pendiente de atención.':'-')}</p></article>}
          {visibleTab==='recursos'&&<section className="resources-workspace"><header><div><p className="eyebrow">MATERIAL DISPONIBLE</p><h3>Partituras, cifrados y audio</h3></div><span>{selected.resources.length+(selected.youtubeUrl?1:0)} {selected.resources.length+(selected.youtubeUrl?1:0)===1?'recurso':'recursos'}</span></header><div className="resource-list">{selected.resources.map(r=>r.external?<button key={`${r.label}-${r.url}`} className={`resource resource-card kind-${r.kind.toLowerCase()}`} onClick={()=>setPreviewResource(r)} aria-label={`Abrir ${r.label} en el visor`}><ResourceIcon resource={r}/><ResourceCopy resource={r} member={viewer.member}/><span className="resource-action"><Eye size={15}/><small>Abrir</small></span></button>:r.kind!=='AUDIO'&&r.url?<a key={`${r.label}-${r.url}`} className={`resource resource-card kind-${r.kind.toLowerCase()}`} href={r.url} target="_blank" rel="noreferrer"><ResourceIcon resource={r}/><ResourceCopy resource={r} member={viewer.member}/><span className="resource-action"><ExternalLink size={15}/><small>Abrir</small></span></a>:<button key={`${r.label}-${r.url}`} className={`resource resource-card kind-${r.kind.toLowerCase()}`} onClick={()=>r.kind==='AUDIO'&&playResource(r)}><ResourceIcon resource={r} playing={playing===r.label}/><ResourceCopy resource={r} member={viewer.member}/><span className="resource-action">{r.kind==='AUDIO'?(playing===r.label?<Pause size={15}/>:<Play size={15} fill="currentColor"/>):<Download size={15}/>}<small>{r.kind==='AUDIO'?(playing===r.label?'Pausar':'Escuchar'):'Descargar'}</small></span></button>)}{selected.youtubeUrl&&<button className="resource resource-card youtube-row" onClick={()=>setYoutubePreviewOpen(true)} aria-label="Reproducir video de referencia en el visor"><span className="resource-icon youtube-kind"><Play size={21} fill="currentColor"/></span><span className="resource-copy"><b>Video de referencia</b><small>YouTube · Reproducción integrada</small></span><span className="resource-action"><Play size={15} fill="currentColor"/><small>Ver</small></span></button>}{!selected.resources.length&&!selected.youtubeUrl&&<div className="empty-resource"><span><FileMusic size={22}/></span><b>Sin recursos disponibles</b><p>Todavía no hay material accesible para este himno.</p></div>}</div></section>}
        </aside>
      </div>
    </section>
    {previewResource&&<div className="drive-viewer-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setPreviewResource(null);}}><section ref={dialogRef} className="drive-viewer" role="dialog" aria-modal="true" aria-labelledby="drive-viewer-title"><header><div><span>{previewResource.kind==='AUDIO'?'AUDIO · GOOGLE DRIVE':'PDF · GOOGLE DRIVE'}</span><h2 id="drive-viewer-title">{previewResource.label}</h2></div><div className="drive-viewer-header-actions">{driveDownloadUrl(previewResource.url)&&<a className="drive-download-action" href={driveDownloadUrl(previewResource.url)!} target="_blank" rel="noreferrer" aria-label={`Descargar ${previewResource.label} desde Google Drive`} title="Descargar desde Google Drive"><Download aria-hidden="true" size={18} strokeWidth={2}/></a>}<button data-dialog-close type="button" onClick={()=>setPreviewResource(null)} aria-label="Cerrar visor">×</button></div></header><div className="drive-viewer-frame">{drivePreviewUrl(previewResource.url)?<iframe src={drivePreviewUrl(previewResource.url)!} title={`Vista previa de ${previewResource.label}`} allow="autoplay"/>:<div className="drive-viewer-fallback"><b>No pudimos generar la vista integrada.</b><p>El archivo sigue disponible de forma segura en Google Drive.</p></div>}</div><footer><span>El archivo se reproduce desde Google Drive y no se copia a Himnodia IBGI.</span><div><button type="button" className="secondary" onClick={()=>setPreviewResource(null)}>Cerrar</button>{previewResource.url&&<a className="primary" href={previewResource.url} target="_blank" rel="noreferrer">Abrir en Drive ↗</a>}</div></footer></section></div>}
    {youtubePreviewOpen&&selected.youtubeUrl&&<div className="drive-viewer-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setYoutubePreviewOpen(false);}}><section ref={dialogRef} className="drive-viewer youtube-viewer" role="dialog" aria-modal="true" aria-labelledby="youtube-viewer-title"><header><div><span>VIDEO · YOUTUBE</span><h2 id="youtube-viewer-title">{selected.title}</h2></div><div className="drive-viewer-header-actions"><button data-dialog-close type="button" onClick={()=>setYoutubePreviewOpen(false)} aria-label="Cerrar video">×</button></div></header><div className="drive-viewer-frame">{youtubeEmbedUrl(selected.youtubeUrl)?<iframe src={youtubeEmbedUrl(selected.youtubeUrl)!} title={`Video de referencia de ${selected.title}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>:<div className="drive-viewer-fallback"><b>No pudimos generar la reproducción integrada.</b><p>El video sigue disponible directamente en YouTube.</p></div>}</div><footer><span>El video se reproduce desde YouTube sin abandonar la ficha del himno.</span><div><button type="button" className="secondary" onClick={()=>setYoutubePreviewOpen(false)}>Cerrar</button><a className="primary" href={selected.youtubeUrl} target="_blank" rel="noreferrer">Abrir en YouTube ↗</a></div></footer></section></div>}
    <ConfirmationDialog open={pendingAction!==null} title={pendingAction==='archive'?`Archivar “${selected.title}”`:`Mover “${selected.title}” a la papelera`} description={pendingAction==='archive'?'El himno dejará de aparecer en la biblioteca pública, pero podrás restaurarlo desde el Archivo.':'El himno dejará de aparecer en la biblioteca. Podrás restaurarlo posteriormente desde la Papelera.'} confirmLabel={pendingAction==='archive'?'Archivar himno':'Mover a papelera'} tone={pendingAction==='trash'?'danger':'default'} busy={actionBusy} confirmDisabled={pendingAction==='trash'&&trashPhrase!=='BORRAR'} onCancel={()=>{setPendingAction(null);setTrashPhrase('');}} onConfirm={()=>pendingAction==='archive'?void archiveSelected():void trashSelected()}>{pendingAction==='archive'?<label className="confirm-field"><span>Motivo opcional</span><textarea value={archiveReason} maxLength={500} rows={3} onChange={event=>setArchiveReason(event.target.value)} placeholder="Explica brevemente por qué se archiva…"/></label>:pendingAction==='trash'?<label className="confirm-field"><span>Escribe BORRAR para confirmar</span><input value={trashPhrase} autoComplete="off" spellCheck={false} onChange={event=>setTrashPhrase(event.target.value)} placeholder="BORRAR"/></label>:null}</ConfirmationDialog>
    <nav className="mobile-nav" aria-label="Navegación móvil"><a className="active" href="#biblioteca"><span>⌂</span>Biblioteca</a>{viewer.signedIn&&<Link href="/repertorio"><span>◫</span>Repertorio</Link>}{viewer.canEdit&&<Link href="/borradores"><span>✎</span>Borradores</Link>}{viewer.isAdmin?<Link href="/admin"><span>◎</span>Admin</Link>:viewer.signedIn?<a href="/auth/logout?return_to=%2F"><span>◉</span>Salir</a>:<Link href="/login"><span>◉</span>Iniciar sesión</Link>}</nav>
  </main>;
}

function splitScriptures(value:string){return value.split(/[;\n]+/).map(reference=>reference.trim()).filter(Boolean);}

function ResourceIcon({resource,playing=false}:{resource:Resource;playing?:boolean}){
  return <span className={`resource-icon ${resource.kind.toLowerCase()}`} aria-hidden="true">{resource.kind==='AUDIO'?(playing?<Pause size={20}/>:<Headphones size={20}/>):resource.kind==='CHORDS'?<Guitar size={20}/>:<FileMusic size={20}/>}</span>;
}

function ResourceCopy({resource,member}:{resource:Resource;member:boolean}){
  return <span className="resource-copy"><b>{resource.label}</b><small>{resource.meta}</small>{member&&<span className={`resource-access ${resource.visibility==='private'?'private':''}`}>{resource.visibility==='private'?<LockKeyhole size={11}/>:<Globe2 size={11}/>} {resource.visibility==='private'?'Acceso interno':'Acceso público'}</span>}</span>;
}
