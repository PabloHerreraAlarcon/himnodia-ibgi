'use client';

import { useMemo, useRef, useState } from 'react';

type Resource = { label: string; kind: 'PDF' | 'AUDIO'; meta: string };
type Song = {
  id: number;
  title: string;
  originalTitle: string;
  authors: string[];
  translator: string;
  year: number;
  key: string;
  bpm: number;
  themes: string[];
  musicians: string;
  scripture: string;
  history: string;
  lyric: string[];
  resources: Resource[];
};

const songs: Song[] = [
  { id:1,title:'Santo, Santo, Santo',originalTitle:'Holy, Holy, Holy! Lord God Almighty!',authors:['Reginald Heber'],translator:'Juan Bautista Cabrera',year:1826,key:'D',bpm:72,themes:['Santidad de Dios','Trinidad','Adoración'],musicians:'Banda completa',scripture:'Apocalipsis 4:8',history:'Reginald Heber escribió este himno para ser cantado el Domingo de Trinidad. Fue publicado de manera póstuma en 1826 y su texto recorre la adoración celestial de Apocalipsis, destacando la santidad y la naturaleza trinitaria de Dios.',lyric:['Santo, santo, santo, Señor omnipotente,','siempre el labio mío loores te dará.','Santo, santo, santo, te adoro reverente,','Dios en tres personas, bendita Trinidad.'],resources:[{label:'Partitura general',kind:'PDF',meta:'12 páginas · 2.4 MB'},{label:'Cuerdas y mandolina',kind:'PDF',meta:'Tonalidad D · 6 páginas'},{label:'Demo banda completa',kind:'AUDIO',meta:'Con click · 04:18'},{label:'Guía de voces',kind:'AUDIO',meta:'SATB · 03:52'}]},
  { id:2,title:'Castillo fuerte es nuestro Dios',originalTitle:'Ein feste Burg ist unser Gott',authors:['Martín Lutero'],translator:'Federico Fliedner',year:1529,key:'C',bpm:84,themes:['Confianza','Soberanía de Dios','Perseverancia'],musicians:'Solo banda',scripture:'Salmo 46',history:'Este himno de la Reforma desarrolla la imagen bíblica de Dios como refugio y fortaleza. Su texto y melodía se atribuyen a Martín Lutero y han acompañado a comunidades cristianas en épocas de oposición y renovación eclesial.',lyric:['Castillo fuerte es nuestro Dios,','defensa y buen escudo;'],resources:[{label:'Partitura congregacional',kind:'PDF',meta:'8 páginas · 1.8 MB'},{label:'Demo instrumental',kind:'AUDIO',meta:'Sin guía · 03:36'}]},
  { id:3,title:'Oh, criaturas del Señor',originalTitle:'All Creatures of Our God and King',authors:['Francisco de Asís','William H. Draper'],translator:'Vicente Mendoza',year:1919,key:'E♭',bpm:92,themes:['Creación','Alabanza','Providencia'],musicians:'Grupo completo',scripture:'Salmo 148',history:'William H. Draper parafraseó en 1919 el Cántico de las criaturas de Francisco de Asís. El himno convoca a toda la creación a reconocer al Creador y une la observación del mundo creado con la doxología congregacional.',lyric:['Oh, criaturas del Señor,','cantad con toda vuestra voz.'],resources:[{label:'Arreglo de cuerdas',kind:'PDF',meta:'Viola, violín y cello'},{label:'Demo mandolina',kind:'AUDIO',meta:'Pista aislada · 03:14'}]},
  { id:4,title:'En Cristo solamente',originalTitle:'In Christ Alone',authors:['Keith Getty','Stuart Townend'],translator:'Equipo AVANCE',year:2001,key:'F',bpm:68,themes:['Evangelio','Cristología','Gracia'],musicians:'Voces + piano',scripture:'Colosenses 1:15–20',history:'Escrito a comienzos del siglo XXI, este himno moderno presenta de forma narrativa la encarnación, muerte y resurrección de Cristo. Su estructura busca que la congregación confiese conjuntamente el centro del evangelio.',lyric:['En Cristo solamente está','mi fe, mi luz, mi fuerza y canción.'],resources:[{label:'Carta de acordes',kind:'PDF',meta:'Guitarra y piano'},{label:'Demo voces',kind:'AUDIO',meta:'Con guía · 04:02'}]},
];

const Icon = ({ children }: { children: React.ReactNode }) => <span className="icon" aria-hidden="true">{children}</span>;
const clamp = (value:number,min:number,max:number) => Math.min(max,Math.max(min,value));

export default function Home() {
  const [query,setQuery]=useState('');
  const [selectedId,setSelectedId]=useState(1);
  const [tab,setTab]=useState<'letra'|'historia'|'recursos'>('letra');
  const [playing,setPlaying]=useState<string|null>(null);
  const [listPercent,setListPercent]=useState(39);
  const gridRef=useRef<HTMLDivElement>(null);
  const filtered=useMemo(()=>{const q=query.toLocaleLowerCase('es');return songs.filter(s=>`${s.title} ${s.originalTitle} ${s.authors.join(' ')} ${s.themes.join(' ')} ${s.musicians}`.toLocaleLowerCase('es').includes(q));},[query]);
  const selected=songs.find(s=>s.id===selectedId)??songs[0];

  const resize=(clientX:number)=>{const rect=gridRef.current?.getBoundingClientRect();if(!rect)return;setListPercent(clamp(((clientX-rect.left)/rect.width)*100,31,58));};
  const beginResize=(event:React.PointerEvent<HTMLDivElement>)=>{event.currentTarget.setPointerCapture(event.pointerId);resize(event.clientX);};
  const filterBy=(value:string)=>{setQuery(value);document.querySelector('.library-panel')?.scrollIntoView({behavior:'smooth',block:'start'});};

  return <main className="app-shell">
    <aside className="sidebar">
      <a href="#biblioteca" className="brand" aria-label="AVANCE, inicio"><span className="brand-mark">A</span><span><b>AVANCE</b><small>Adoración congregacional</small></span></a>
      <nav className="nav" aria-label="Navegación principal"><a className="active" href="#biblioteca"><Icon>⌂</Icon> Biblioteca</a><a href="#colecciones"><Icon>◇</Icon> Colecciones</a><a href="#favoritos"><Icon>♡</Icon> Favoritos</a><span className="nav-label">ADMINISTRACIÓN</span><a href="/admin"><Icon>◎</Icon> Panel general</a><a href="/admin#usuarios"><Icon>♙</Icon> Usuarios y roles</a></nav>
      <div className="profile-card"><span className="avatar">PM</span><span><b>Pablo Martínez</b><small>Administrador</small></span><button aria-label="Opciones de cuenta">•••</button></div>
    </aside>
    <section className="workspace" id="biblioteca">
      <header className="topbar"><div><p className="eyebrow">REPERTORIO</p><h1>Biblioteca congregacional</h1></div><div className="top-actions"><button className="primary">＋ Añadir himno</button></div></header>
      <div ref={gridRef} className="content-grid resizable-grid" style={{gridTemplateColumns:`${listPercent}% 9px minmax(0,1fr)`}}>
        <section className="library-panel" aria-label="Listado de repertorio">
          <div className="library-search"><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar himno, autor, tema o músicos…" aria-label="Buscar repertorio"/><kbd>⌘ K</kbd></label></div>
          <div className="filter-row"><button className="filter active" onClick={()=>setQuery('')}>Todos <span>{songs.length}</span></button><button className="filter">Himnos</button><button className="filter">Alabanzas</button><button className="sort">Más recientes ↓</button></div>
          <div className="song-list">{filtered.map(song=><button key={song.id} className={`song-row ${selected.id===song.id?'selected':''}`} onClick={()=>setSelectedId(song.id)}><span className="song-index">{String(song.id).padStart(2,'0')}</span><span className="song-main"><b>{song.title}</b><small>{song.authors.join(' · ')}</small></span><span className="song-meta"><small>TONALIDAD</small><b>{song.key}</b></span><span className="song-meta musicians-meta"><small>MÚSICOS</small><b>{song.musicians}</b></span><span className="chevron">›</span></button>)}{filtered.length===0&&<p className="empty">No encontramos resultados para “{query}”.</p>}</div>
          <p className="result-count">{filtered.length} de {songs.length} alabanzas</p>
        </section>
        <div className="resize-handle" role="separator" aria-label="Cambiar ancho entre repertorio y canción" aria-orientation="vertical" aria-valuemin={31} aria-valuemax={58} aria-valuenow={Math.round(listPercent)} tabIndex={0} onPointerDown={beginResize} onPointerMove={e=>e.currentTarget.hasPointerCapture(e.pointerId)&&resize(e.clientX)} onDoubleClick={()=>setListPercent(39)} onKeyDown={e=>{if(e.key==='ArrowLeft')setListPercent(p=>clamp(p-2,31,58));if(e.key==='ArrowRight')setListPercent(p=>clamp(p+2,31,58));}}><span>⋮</span></div>
        <aside className="detail-panel" aria-label={`Detalle de ${selected.title}`}>
          <div className="detail-heading"><span className="hymn-mark">✦</span><div><p className="eyebrow">HIMNO</p><h2>{selected.title}</h2><p>{selected.authors.join(' · ')}</p></div><button className="more" aria-label="Más opciones">•••</button></div>
          <div className="facts"><span><small>TONALIDAD</small><b>{selected.key}</b></span><span><small>TEMPO</small><b>{selected.bpm} BPM</b></span><span><small>REFERENCIA</small><b>{selected.scripture}</b></span></div>
          <dl className="hymn-identity"><div><dt>AUTORÍA</dt><dd>{selected.authors.map(author=><button key={author} onClick={()=>filterBy(author)}>{author}</button>)}</dd></div><div><dt>AÑO</dt><dd>{selected.year}</dd></div><div><dt>TÍTULO ORIGINAL</dt><dd>{selected.originalTitle}</dd></div><div><dt>TRADUCCIÓN</dt><dd>{selected.translator}</dd></div></dl>
          <div className="theme-block"><small>TEMÁTICAS</small><div>{selected.themes.map(theme=><button key={theme} onClick={()=>filterBy(theme)}>{theme}</button>)}</div></div>
          <div className="tabs" role="tablist"><button role="tab" aria-selected={tab==='letra'} onClick={()=>setTab('letra')} className={tab==='letra'?'active':''}>Letra</button><button role="tab" aria-selected={tab==='historia'} onClick={()=>setTab('historia')} className={tab==='historia'?'active':''}>Historia</button><button role="tab" aria-selected={tab==='recursos'} onClick={()=>setTab('recursos')} className={tab==='recursos'?'active':''}>Recursos <span>{selected.resources.length}</span></button></div>
          {tab==='letra'&&<div className="lyrics"><small>ESTROFA 1</small>{selected.lyric.map(line=><p key={line}>{line}</p>)}<small>CORO</small><p>Amén, amén. La iglesia canta unida,</p><p>al Dios eterno gloria y honor.</p></div>}
          {tab==='historia'&&<article className="history"><p className="eyebrow">HISTORICIDAD DEL HIMNO</p><h3>Origen y uso congregacional</h3><p>{selected.history}</p><dl><div><dt>Texto original</dt><dd>{selected.authors.join(', ')}</dd></div><div><dt>Traducción utilizada</dt><dd>{selected.translator}</dd></div><div><dt>Primera publicación</dt><dd>{selected.year}</dd></div></dl></article>}
          {tab==='recursos'&&<div className="resource-list">{selected.resources.map(r=><button key={r.label} className="resource" onClick={()=>r.kind==='AUDIO'&&setPlaying(playing===r.label?null:r.label)}><span className={`file-kind ${r.kind==='AUDIO'?'audio':''}`}>{r.kind==='AUDIO'?(playing===r.label?'Ⅱ':'▶'):'PDF'}</span><span><b>{r.label}</b><small>{r.meta}</small></span><span className="download">{r.kind==='PDF'?'↓':'···'}</span></button>)}<a className="youtube" href="https://www.youtube.com/" target="_blank" rel="noreferrer"><span>▶</span> Ver referencia en YouTube <small>↗</small></a></div>}
          <div className="detail-actions"><button className="secondary">Vista de ensayo</button><button className="primary">Preparar alabanza</button></div>
        </aside>
      </div>
    </section>
    <nav className="mobile-nav" aria-label="Navegación móvil"><a className="active" href="#biblioteca"><span>⌂</span>Biblioteca</a><a href="#colecciones"><span>◇</span>Colecciones</a><a href="#favoritos"><span>♡</span>Favoritos</a><a href="/admin"><span>◎</span>Admin</a></nav>
  </main>;
}
