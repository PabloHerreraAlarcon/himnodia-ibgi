'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';

type Resource = { label: string; kind: 'PDF' | 'AUDIO'; meta: string; visibility?: 'public' | 'private'; url?: string | null; external?: boolean };
type Viewer = { signedIn: boolean; member: boolean; role: 'admin' | 'coordinator' | 'musician' | null; displayName: string | null; canEdit: boolean; isAdmin: boolean };
type Song = {
  id: string;
  title: string;
  originalTitle: string;
  authors: string[];
  translator: string;
  year: number | null;
  key: string;
  keyName: string;
  bpm: number | null;
  themes: string[];
  musicians: string;
  scripture: string;
  history: string;
  directorNotes?: string;
  lyric: string[];
  category?: 'hymn' | 'worship' | 'exaltation';
  youtubeUrl?: string | null;
  resources: Resource[];
};

const seedSongs: Song[] = [
  { id:'seed-1',title:'Santo, Santo, Santo',originalTitle:'Holy, Holy, Holy! Lord God Almighty!',authors:['Reginald Heber'],translator:'Juan Bautista Cabrera',year:1826,key:'D',keyName:'RE',bpm:72,themes:['Santidad de Dios','Trinidad','Adoración'],musicians:'Músicos',scripture:'Apocalipsis 4:8',history:'Reginald Heber escribió este himno para ser cantado el Domingo de Trinidad. Fue publicado de manera póstuma en 1826 y su texto recorre la adoración celestial de Apocalipsis, destacando la santidad y la naturaleza trinitaria de Dios.',lyric:['ESTROFA 1','Santo, santo, santo, Señor omnipotente,','siempre el labio mío loores te dará.','Santo, santo, santo, te adoro reverente,','Dios en tres personas, bendita Trinidad.','CORO','Amén, amén. La iglesia canta unida,','al Dios eterno gloria y honor.'],category:'hymn',youtubeUrl:'https://www.youtube.com/',resources:[{label:'Partitura general',kind:'PDF',meta:'12 páginas · 2.4 MB'},{label:'Cuerdas y mandolina',kind:'PDF',meta:'Tonalidad D · 6 páginas'},{label:'Demo banda completa',kind:'AUDIO',meta:'Con click · 04:18'},{label:'Guía de voces',kind:'AUDIO',meta:'SATB · 03:52'}]},
  { id:'seed-2',title:'Castillo fuerte es nuestro Dios',originalTitle:'Ein feste Burg ist unser Gott',authors:['Martín Lutero'],translator:'Federico Fliedner',year:1529,key:'C',keyName:'DO',bpm:84,themes:['Confianza','Soberanía de Dios','Perseverancia'],musicians:'Instrumentistas',scripture:'Salmo 46',history:'Este himno de la Reforma desarrolla la imagen bíblica de Dios como refugio y fortaleza. Su texto y melodía se atribuyen a Martín Lutero y han acompañado a comunidades cristianas en épocas de oposición y renovación eclesial.',lyric:['ESTROFA 1','Castillo fuerte es nuestro Dios,','defensa y buen escudo;'],category:'hymn',resources:[{label:'Partitura congregacional',kind:'PDF',meta:'8 páginas · 1.8 MB'},{label:'Demo instrumental',kind:'AUDIO',meta:'Sin guía · 03:36'}]},
  { id:'seed-3',title:'Oh, criaturas del Señor',originalTitle:'All Creatures of Our God and King',authors:['Francisco de Asís','William H. Draper'],translator:'Vicente Mendoza',year:1919,key:'E♭',keyName:'MI BEMOL',bpm:92,themes:['Creación','Alabanza','Providencia'],musicians:'Músicos',scripture:'Salmo 148',history:'William H. Draper parafraseó en 1919 el Cántico de las criaturas de Francisco de Asís. El himno convoca a toda la creación a reconocer al Creador y une la observación del mundo creado con la doxología congregacional.',lyric:['ESTROFA 1','Oh, criaturas del Señor,','cantad con toda vuestra voz.'],category:'hymn',resources:[{label:'Arreglo de cuerdas',kind:'PDF',meta:'Viola, violín y cello'},{label:'Demo mandolina',kind:'AUDIO',meta:'Pista aislada · 03:14'}]},
  { id:'seed-4',title:'En Cristo solamente',originalTitle:'In Christ Alone',authors:['Keith Getty','Stuart Townend'],translator:'Equipo Himnodia IBGI',year:2001,key:'F',keyName:'FA',bpm:68,themes:['Evangelio','Cristología','Gracia'],musicians:'Voces + piano',scripture:'Colosenses 1:15–20',history:'Escrito a comienzos del siglo XXI, este himno moderno presenta de forma narrativa la encarnación, muerte y resurrección de Cristo. Su estructura busca que la congregación confiese conjuntamente el centro del evangelio.',lyric:['ESTROFA 1','En Cristo solamente está','mi fe, mi luz, mi fuerza y canción.'],category:'worship',resources:[{label:'Carta de acordes',kind:'PDF',meta:'Guitarra y piano'},{label:'Demo voces',kind:'AUDIO',meta:'Con guía · 04:02'}]},
];

const Icon = ({ children }: { children: React.ReactNode }) => <span className="icon" aria-hidden="true">{children}</span>;
const structureLabel = /^(?:VERSO|ESTROFA|CORO|PUENTE|PRE[- ]?CORO|INTRO|INTERLUDIO|FINAL|CODA)(?:\s+\d+)?(?:\s*\([^)]*\))?$/i;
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

export default function Home() {
  const [songs,setSongs]=useState<Song[]>(seedSongs);
  const [query,setQuery]=useState('');
  const [categoryFilter,setCategoryFilter]=useState<'all'|'hymn'|'worship'|'exaltation'>('all');
  const [selectedId,setSelectedId]=useState('seed-1');
  const [tab,setTab]=useState<'letra'|'historia'|'notas'|'recursos'>('letra');
  const [viewer,setViewer]=useState<Viewer>({signedIn:false,member:false,role:null,displayName:null,canEdit:false,isAdmin:false});
  const [playing,setPlaying]=useState<string|null>(null);
  const [previewResource,setPreviewResource]=useState<Resource|null>(null);
  const audioRef=useRef<HTMLAudioElement|null>(null);
  useEffect(()=>{let active=true;fetch('/api/songs',{headers:{Accept:'application/json'}}).then(response=>response.ok?response.json():Promise.reject()).then(payload=>{const data=payload as {songs?:Song[];viewer?:Viewer};if(!active||!Array.isArray(data.songs))return;const remote=data.songs;setSongs([...seedSongs,...remote]);if(data.viewer)setViewer(data.viewer);const requested=new URLSearchParams(window.location.search).get('song');if(requested&&remote.some(song=>song.id===requested)){setSelectedId(requested);setTab('letra');}}).catch(()=>{});return()=>{active=false;audioRef.current?.pause();};},[]);
  const filtered=useMemo(()=>{const q=query.toLocaleLowerCase('es');return songs.filter(s=>(categoryFilter==='all'||s.category===categoryFilter)&&`${s.title} ${s.originalTitle} ${s.authors.join(' ')} ${s.themes.join(' ')} ${s.musicians}`.toLocaleLowerCase('es').includes(q));},[categoryFilter,query,songs]);
  const selected=songs.find(s=>s.id===selectedId)??songs[0];
  useEffect(()=>{if(tab==='notas'&&(!viewer.member||!selected.directorNotes))setTab('letra');},[selected.directorNotes,tab,viewer.member]);

  const filterBy=(value:string)=>{setQuery(value);document.querySelector('.library-panel')?.scrollIntoView({behavior:'smooth',block:'start'});};
  const playResource=(resource:Resource)=>{if(playing===resource.label){audioRef.current?.pause();setPlaying(null);return;}audioRef.current?.pause();if(resource.url){const audio=new Audio(resource.url);audioRef.current=audio;audio.onended=()=>setPlaying(null);audio.play().then(()=>setPlaying(resource.label)).catch(()=>setPlaying(null));}else setPlaying(resource.label);};
  useEffect(()=>{if(!previewResource)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setPreviewResource(null);};document.body.style.overflow='hidden';window.addEventListener('keydown',close);return()=>{document.body.style.overflow='';window.removeEventListener('keydown',close);};},[previewResource]);

  return <main className="app-shell">
    <aside className="sidebar">
      <a href="#biblioteca" className="brand church-brand" aria-label="IBGI, inicio"><img src="/brand/ibgi.svg" alt="IBGI" /></a>
      <nav className="nav" aria-label="Navegación principal"><a className="active" href="#biblioteca"><Icon>⌂</Icon> Biblioteca</a><a href="#colecciones"><Icon>◇</Icon> Colecciones</a><a href="#favoritos"><Icon>♡</Icon> Favoritos</a>{viewer.isAdmin&&<><span className="nav-label">ADMINISTRACIÓN</span><a href="/admin?section=summary"><Icon>◎</Icon> Panel general</a><a href="/admin?section=users"><Icon>♙</Icon> Usuarios y roles</a></>}</nav>
      {viewer.signedIn?<div className="profile-card"><span className="avatar">{(viewer.displayName??'IB').slice(0,2).toUpperCase()}</span><span><b>{viewer.displayName}</b><small>{viewer.role==='admin'?'Administrador':viewer.role==='coordinator'?'Coordinador':viewer.role==='musician'?'Equipo de alabanza':'Acceso público'}</small></span><a className="profile-signout" href="/signout-with-chatgpt?return_to=%2F">Salir</a></div>:<div className="profile-card public-profile"><span className="avatar">IB</span><span><b>Visita pública</b><small>Biblioteca congregacional</small></span><a className="profile-signin" href="/signin-with-chatgpt?return_to=%2F">Ingresar</a></div>}
    </aside>
    <section className="workspace" id="biblioteca">
      <header className="topbar"><div><p className="eyebrow">REPERTORIO</p><h1>Himnodia IBGI</h1></div><div className="top-actions">{viewer.canEdit?<a className="primary add-hymn-link" href="/hymnos/nuevo">＋ Añadir himno</a>:!viewer.signedIn?<a className="secondary add-hymn-link" href="/signin-with-chatgpt?return_to=%2F">Ingresar al equipo</a>:null}</div></header>
      <div className="content-grid fixed-grid">
        <section className="library-panel" aria-label="Listado de repertorio">
          <div className="library-search"><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar himno, autor, tema o músicos…" aria-label="Buscar repertorio"/><kbd>⌘ K</kbd></label></div>
          <div className="filter-row"><button className={`filter ${categoryFilter==='all'?'active':''}`} onClick={()=>{setCategoryFilter('all');setQuery('');}}>Todos <span>{songs.length}</span></button><button className={`filter ${categoryFilter==='hymn'?'active':''}`} onClick={()=>setCategoryFilter('hymn')}>Himnos</button><button className={`filter ${categoryFilter==='worship'?'active':''}`} onClick={()=>setCategoryFilter('worship')}>Adoración</button><button className={`filter ${categoryFilter==='exaltation'?'active':''}`} onClick={()=>setCategoryFilter('exaltation')}>Exaltación</button><button className="sort">Más recientes ↓</button></div>
          <div className="song-list">{filtered.map((song,index)=><button key={song.id} className={`song-row ${selected.id===song.id?'selected':''}`} onClick={()=>setSelectedId(song.id)}><span className="song-index">{String(index+1).padStart(2,'0')}</span><span className="song-main"><b>{song.title}</b><small>{song.authors.join(' · ')||'-'}</small></span><span className="song-meta musicians-meta"><small>PARTICIPACIÓN</small><b>{song.musicians||'-'}</b></span><span className="chevron">›</span></button>)}{filtered.length===0&&<p className="empty">No encontramos resultados para “{query}”.</p>}</div>
          <p className="result-count">{filtered.length} de {songs.length} registros</p>
        </section>
        <aside className="detail-panel" aria-label={`Detalle de ${selected.title}`}>
          <div className="detail-heading"><img className="hymn-logo" src="/brand/sgv.svg" alt="SGV"/><div><p className="eyebrow">{selected.category==='worship'?'ADORACIÓN':selected.category==='exaltation'?'EXALTACIÓN':'HIMNO'}</p><h2>{selected.title}</h2><p>{selected.authors.join(' · ')||'-'}</p></div><button className="more" aria-label="Más opciones">•••</button></div>
          <div className="facts"><span><small>TONALIDAD</small><b>{selected.key?`${selected.key} (${selected.keyName})`:'-'}</b></span><span><small>TEMPO</small><b>{selected.bpm?`${selected.bpm} BPM`:'-'}</b></span><span><small>REFERENCIA</small><b>{selected.scripture||'-'}</b></span></div>
          <dl className="hymn-identity"><div><dt>AUTORÍA</dt><dd>{selected.authors.length?selected.authors.map(author=><button key={author} onClick={()=>filterBy(author)}>{author}</button>):'-'}</dd></div><div><dt>AÑO</dt><dd>{selected.year??'-'}</dd></div><div><dt>TÍTULO ORIGINAL</dt><dd>{selected.originalTitle||'-'}</dd></div><div><dt>TRADUCCIÓN</dt><dd>{selected.translator||'-'}</dd></div></dl>
          <div className="theme-block"><small>TEMÁTICAS</small><div>{selected.themes.length?selected.themes.map(theme=><button key={theme} onClick={()=>filterBy(theme)}>{theme}</button>):<em>-</em>}</div></div>
          <div className="tabs" role="tablist"><button role="tab" aria-selected={tab==='letra'} onClick={()=>setTab('letra')} className={tab==='letra'?'active':''}>Letra</button><button role="tab" aria-selected={tab==='historia'} onClick={()=>setTab('historia')} className={tab==='historia'?'active':''}>Historia</button>{viewer.member&&selected.directorNotes&&<button role="tab" aria-selected={tab==='notas'} onClick={()=>setTab('notas')} className={tab==='notas'?'active':''}>Notas <span>Privado</span></button>}<button role="tab" aria-selected={tab==='recursos'} onClick={()=>setTab('recursos')} className={tab==='recursos'?'active':''}>Recursos <span>{selected.resources.length+(selected.youtubeUrl?1:0)}</span></button></div>
          {tab==='letra'&&<div className="lyrics">{selected.lyric.length?selected.lyric.map((line,index)=>structureLabel.test(line.trim())?<small className="section-label" key={`${line}-${index}`}>{line}</small>:<p key={`${line}-${index}`}>{line}</p>):<p className="pending-copy">-</p>}</div>}
          {tab==='historia'&&<article className="history"><p className="eyebrow">HISTORICIDAD DEL HIMNO</p><h3>Origen y uso congregacional</h3><p>{selected.history||'-'}</p><dl><div><dt>Texto original</dt><dd>{selected.authors.join(', ')||'-'}</dd></div><div><dt>Traducción utilizada</dt><dd>{selected.translator||'-'}</dd></div><div><dt>Primera publicación</dt><dd>{selected.year??'-'}</dd></div></dl></article>}
          {tab==='notas'&&viewer.member&&<article className="director-notes"><p className="eyebrow">SOLO EQUIPO DE ALABANZA</p><h3>Notas del director</h3><p>{selected.directorNotes||'-'}</p></article>}
          {tab==='recursos'&&<div className="resource-list">{selected.resources.map(r=>r.external?<button key={r.label} className="resource" onClick={()=>setPreviewResource(r)} aria-label={`Ver ${r.label} dentro de Himnodia IBGI`}><span className={`file-kind ${r.kind==='AUDIO'?'audio':''}`}>{r.kind==='AUDIO'?'▶':'PDF'}</span><span><b>{r.label}</b><small>{r.meta}{viewer.member&&<> · <em className={`visibility-label ${r.visibility==='private'?'private':''}`}>{r.visibility==='private'?'Privado':'Público'}</em></>}</small></span><span className="resource-view">Ver</span></button>:r.kind==='PDF'&&r.url?<a key={r.label} className="resource" href={r.url} target="_blank" rel="noreferrer"><span className="file-kind">PDF</span><span><b>{r.label}</b><small>{r.meta}{viewer.member&&<> · <em className={`visibility-label ${r.visibility==='private'?'private':''}`}>{r.visibility==='private'?'Privado':'Público'}</em></>}</small></span><span className="download">↗</span></a>:<button key={r.label} className="resource" onClick={()=>r.kind==='AUDIO'&&playResource(r)}><span className={`file-kind ${r.kind==='AUDIO'?'audio':''}`}>{r.kind==='AUDIO'?(playing===r.label?'Ⅱ':'▶'):'PDF'}</span><span><b>{r.label}</b><small>{r.meta}{viewer.member&&<> · <em className={`visibility-label ${r.visibility==='private'?'private':''}`}>{r.visibility==='private'?'Privado':'Público'}</em></>}</small></span><span className="download">{r.kind==='PDF'?'↓':'···'}</span></button>)}{selected.youtubeUrl&&<a className="resource youtube-row" href={selected.youtubeUrl} target="_blank" rel="noreferrer" aria-label="Ver referencia en YouTube, abre en otra pestaña"><span className="file-kind youtube-kind">▶</span><span><b>Ver referencia en YouTube</b><small>Video de referencia · YouTube</small></span><span className="download">↗</span></a>}{!selected.resources.length&&!selected.youtubeUrl&&<p className="empty-resource">Todavía no hay recursos disponibles para tu nivel de acceso.</p>}</div>}
          <div className="detail-actions"><button className="secondary">Vista de ensayo</button><button className="primary">Preparar alabanza</button></div>
        </aside>
      </div>
    </section>
    {previewResource&&<div className="drive-viewer-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setPreviewResource(null);}}><section className="drive-viewer" role="dialog" aria-modal="true" aria-labelledby="drive-viewer-title"><header><div><span>{previewResource.kind==='AUDIO'?'AUDIO · GOOGLE DRIVE':'PDF · GOOGLE DRIVE'}</span><h2 id="drive-viewer-title">{previewResource.label}</h2></div><div className="drive-viewer-header-actions">{driveDownloadUrl(previewResource.url)&&<a className="drive-download-action" href={driveDownloadUrl(previewResource.url)!} target="_blank" rel="noreferrer" aria-label={`Descargar ${previewResource.label} desde Google Drive`} title="Descargar desde Google Drive"><Download aria-hidden="true" size={18} strokeWidth={2}/></a>}<button type="button" onClick={()=>setPreviewResource(null)} aria-label="Cerrar visor">×</button></div></header><div className="drive-viewer-frame">{drivePreviewUrl(previewResource.url)?<iframe src={drivePreviewUrl(previewResource.url)!} title={`Vista previa de ${previewResource.label}`} allow="autoplay"/>:<div className="drive-viewer-fallback"><b>No pudimos generar la vista integrada.</b><p>El archivo sigue disponible de forma segura en Google Drive.</p></div>}</div><footer><span>El archivo se reproduce desde Google Drive y no se copia a Himnodia IBGI.</span><div><button type="button" className="secondary" onClick={()=>setPreviewResource(null)}>Cerrar</button>{previewResource.url&&<a className="primary" href={previewResource.url} target="_blank" rel="noreferrer">Abrir en Drive ↗</a>}</div></footer></section></div>}
    <nav className="mobile-nav" aria-label="Navegación móvil"><a className="active" href="#biblioteca"><span>⌂</span>Biblioteca</a><a href="#colecciones"><span>◇</span>Colecciones</a><a href="#favoritos"><span>♡</span>Favoritos</a>{viewer.isAdmin?<a href="/admin"><span>◎</span>Admin</a>:viewer.signedIn?<a href="/signout-with-chatgpt?return_to=%2F"><span>◉</span>Salir</a>:<a href="/signin-with-chatgpt?return_to=%2F"><span>◉</span>Ingresar</a>}</nav>
  </main>;
}
