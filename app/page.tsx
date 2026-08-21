'use client';

import { useMemo, useState } from 'react';

type Song = { id:number; title:string; author:string; key:string; bpm:number; theme:string; scripture:string; lyric:string[]; resources:{ label:string; kind:string; meta:string }[] };

const songs: Song[] = [
  { id:1, title:'Santo, Santo, Santo', author:'Reginald Heber · Tradicional', key:'D', bpm:72, theme:'Santidad de Dios', scripture:'Apocalipsis 4:8', lyric:['Santo, santo, santo, Señor omnipotente,','siempre el labio mío loores te dará.','Santo, santo, santo, te adoro reverente,','Dios en tres personas, bendita Trinidad.'], resources:[{label:'Partitura general',kind:'PDF',meta:'12 páginas · 2.4 MB'},{label:'Cuerdas y mandolina',kind:'PDF',meta:'Tonalidad D · 6 páginas'},{label:'Demo banda completa',kind:'AUDIO',meta:'Con click · 04:18'},{label:'Guía de voces',kind:'AUDIO',meta:'SATB · 03:52'}] },
  { id:2, title:'Castillo fuerte es nuestro Dios', author:'Martín Lutero', key:'C', bpm:84, theme:'Confianza', scripture:'Salmo 46', lyric:['Castillo fuerte es nuestro Dios,','defensa y buen escudo;'], resources:[{label:'Partitura congregacional',kind:'PDF',meta:'8 páginas · 1.8 MB'},{label:'Demo instrumental',kind:'AUDIO',meta:'Sin guía · 03:36'}] },
  { id:3, title:'Oh, criaturas del Señor', author:'Francisco de Asís · W. H. Draper', key:'E♭', bpm:92, theme:'Creación', scripture:'Salmo 148', lyric:['Oh, criaturas del Señor,','cantad con toda vuestra voz.'], resources:[{label:'Arreglo de cuerdas',kind:'PDF',meta:'Viola, violín y cello'},{label:'Demo mandolina',kind:'AUDIO',meta:'Pista aislada · 03:14'}] },
  { id:4, title:'En Cristo solamente', author:'Keith Getty · Stuart Townend', key:'F', bpm:68, theme:'Evangelio', scripture:'Colosenses 1:15–20', lyric:['En Cristo solamente está','mi fe, mi luz, mi fuerza y canción.'], resources:[{label:'Carta de acordes',kind:'PDF',meta:'Guitarra y piano'},{label:'Demo voces',kind:'AUDIO',meta:'Con guía · 04:02'}] },
];

const Icon = ({ children }: { children: React.ReactNode }) => <span className="icon" aria-hidden="true">{children}</span>;

export default function Home() {
  const [query,setQuery]=useState(''); const [selectedId,setSelectedId]=useState(1); const [tab,setTab]=useState<'letra'|'recursos'>('letra'); const [playing,setPlaying]=useState<string|null>(null);
  const filtered=useMemo(()=>{const q=query.toLocaleLowerCase('es');return songs.filter(s=>`${s.title} ${s.author} ${s.theme}`.toLocaleLowerCase('es').includes(q));},[query]);
  const selected=songs.find(s=>s.id===selectedId)??songs[0];
  return <main className="app-shell">
    <aside className="sidebar">
      <a href="#biblioteca" className="brand" aria-label="AVANCE, inicio"><span className="brand-mark">A</span><span><b>AVANCE</b><small>Adoración congregacional</small></span></a>
      <nav className="nav" aria-label="Navegación principal">
        <a className="active" href="#biblioteca"><Icon>⌂</Icon> Biblioteca</a><a href="#colecciones"><Icon>◇</Icon> Colecciones</a><a href="#favoritos"><Icon>♡</Icon> Favoritos</a>
        <span className="nav-label">ADMINISTRACIÓN</span><a href="/admin"><Icon>◎</Icon> Panel general</a><a href="/admin#usuarios"><Icon>♙</Icon> Usuarios y roles</a>
      </nav>
      <div className="profile-card"><span className="avatar">PM</span><span><b>Pablo Martínez</b><small>Administrador</small></span><button aria-label="Opciones de cuenta">•••</button></div>
    </aside>
    <section className="workspace" id="biblioteca">
      <header className="topbar"><div><p className="eyebrow">REPERTORIO</p><h1>Biblioteca congregacional</h1></div><div className="top-actions"><button className="primary">＋ Añadir himno</button></div></header>
      <div className="content-grid">
        <section className="library-panel" aria-label="Listado de repertorio"><div className="library-search"><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar himno, autor o tema…" aria-label="Buscar repertorio"/><kbd>⌘ K</kbd></label></div><div className="filter-row"><button className="filter active">Todos <span>{songs.length}</span></button><button className="filter">Himnos</button><button className="filter">Alabanzas</button><button className="sort">Más recientes ↓</button></div>
          <div className="song-list">{filtered.map(song=><button key={song.id} className={`song-row ${selected.id===song.id?'selected':''}`} onClick={()=>setSelectedId(song.id)}><span className="song-index">{String(song.id).padStart(2,'0')}</span><span className="song-main"><b>{song.title}</b><small>{song.author}</small></span><span className="song-meta"><small>TONALIDAD</small><b>{song.key}</b></span><span className="song-meta mobile-hide"><small>TEMA</small><b>{song.theme}</b></span><span className="chevron">›</span></button>)}{filtered.length===0&&<p className="empty">No encontramos resultados para “{query}”.</p>}</div><p className="result-count">{filtered.length} de {songs.length} alabanzas</p>
        </section>
        <aside className="detail-panel" aria-label={`Detalle de ${selected.title}`}>
          <div className="detail-heading"><span className="hymn-mark">✦</span><div><p className="eyebrow">HIMNO</p><h2>{selected.title}</h2><p>{selected.author}</p></div><button className="more" aria-label="Más opciones">•••</button></div>
          <div className="facts"><span><small>TONALIDAD</small><b>{selected.key}</b></span><span><small>TEMPO</small><b>{selected.bpm} BPM</b></span><span><small>REFERENCIA</small><b>{selected.scripture}</b></span></div>
          <div className="tabs" role="tablist"><button role="tab" aria-selected={tab==='letra'} onClick={()=>setTab('letra')} className={tab==='letra'?'active':''}>Letra</button><button role="tab" aria-selected={tab==='recursos'} onClick={()=>setTab('recursos')} className={tab==='recursos'?'active':''}>Recursos <span>{selected.resources.length}</span></button></div>
          {tab==='letra'?<div className="lyrics"><small>ESTROFA 1</small>{selected.lyric.map(line=><p key={line}>{line}</p>)}<small>CORO</small><p>Amén, amén. La iglesia canta unida,</p><p>al Dios eterno gloria y honor.</p></div>:<div className="resource-list">{selected.resources.map(r=><button key={r.label} className="resource" onClick={()=>r.kind==='AUDIO'&&setPlaying(playing===r.label?null:r.label)}><span className={`file-kind ${r.kind==='AUDIO'?'audio':''}`}>{r.kind==='AUDIO'?(playing===r.label?'Ⅱ':'▶'):'PDF'}</span><span><b>{r.label}</b><small>{r.meta}</small></span><span className="download">{r.kind==='PDF'?'↓':'···'}</span></button>)}<a className="youtube" href="https://www.youtube.com/" target="_blank" rel="noreferrer"><span>▶</span> Ver referencia en YouTube <small>↗</small></a></div>}
          <div className="detail-actions"><button className="secondary">Vista de ensayo</button><button className="primary">Preparar alabanza</button></div>
        </aside>
      </div>
    </section>
    <nav className="mobile-nav" aria-label="Navegación móvil"><a className="active" href="#biblioteca"><span>⌂</span>Biblioteca</a><a href="#colecciones"><span>◇</span>Colecciones</a><a href="#favoritos"><span>♡</span>Favoritos</a><a href="/admin"><span>◎</span>Admin</a></nav>
  </main>;
}
