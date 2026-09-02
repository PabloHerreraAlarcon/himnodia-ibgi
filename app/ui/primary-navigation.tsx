'use client';

import { Archive, BarChart3, CalendarDays, ChevronDown, CircleAlert, FilePenLine, LayoutDashboard, Library, MessageSquareText, Trash2, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { AppLink } from './app-link';
import type { NavigationSection } from '../../lib/navigation-modules';

type PrimaryNavigationProps = {
  active: NavigationSection;
  signedIn: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  drafts?: number;
  archived?: number;
  withNotes?: number;
  requiresAttention?: number;
  trash?: number;
  onLibraryClick?: () => void;
  leadershipFilter?: 'all' | 'with_notes' | 'requires_attention';
  onLeadershipFilter?: (filter: 'with_notes' | 'requires_attention') => void;
  editorialSection?: 'overview' | 'drafts' | 'archive' | 'trash';
  statisticsActive?: boolean;
};

export function PrimaryNavigation({ active, signedIn, canEdit, isAdmin, drafts, archived, withNotes, requiresAttention, trash, onLibraryClick, leadershipFilter = 'all', onLeadershipFilter, editorialSection, statisticsActive = false }: PrimaryNavigationProps) {
  const [libraryExpanded, setLibraryExpanded] = useState(false);
  const libraryLink = active === 'library'
    ? <a className={leadershipFilter==='all'?'active':''} href="#biblioteca" onClick={onLibraryClick}><Library className="app-nav-icon" size={17}/><span className="app-nav-copy">Biblioteca</span></a>
    : <AppLink href="/"><Library className="app-nav-icon" size={17}/><span className="app-nav-copy">Biblioteca</span></AppLink>;

  return <nav className="app-primary-nav" aria-label="Navegación principal">
    <div className="app-nav-group">
      {canEdit?<div className="app-nav-parent">{libraryLink}<button type="button" className="app-nav-disclosure" aria-label={libraryExpanded?'Contraer Biblioteca':'Desplegar Biblioteca'} aria-expanded={libraryExpanded} onClick={()=>setLibraryExpanded(value=>!value)}><ChevronDown size={15}/></button></div>:libraryLink}
      {canEdit&&libraryExpanded&&<div className="app-nav-children" aria-label="Gestión de la biblioteca">
        {onLeadershipFilter?<button type="button" className={leadershipFilter==='with_notes'?'active':''} onClick={()=>onLeadershipFilter('with_notes')}><MessageSquareText className="app-nav-icon" size={15}/><span className="app-nav-copy">Con notas</span>{withNotes!==undefined&&<small>{withNotes}</small>}</button>:<AppLink href="/?leadership=with_notes"><MessageSquareText className="app-nav-icon" size={15}/><span className="app-nav-copy">Con notas</span>{withNotes!==undefined&&<small>{withNotes}</small>}</AppLink>}
        {onLeadershipFilter?<button type="button" className={leadershipFilter==='requires_attention'?'active':''} onClick={()=>onLeadershipFilter('requires_attention')}><CircleAlert className="app-nav-icon" size={15}/><span className="app-nav-copy">Requiere atención</span>{requiresAttention!==undefined&&<small>{requiresAttention}</small>}</button>:<AppLink href="/?leadership=requires_attention"><CircleAlert className="app-nav-icon" size={15}/><span className="app-nav-copy">Requiere atención</span>{requiresAttention!==undefined&&<small>{requiresAttention}</small>}</AppLink>}
        <AppLink className={editorialSection==='drafts'?'active':undefined} href="/borradores"><FilePenLine className="app-nav-icon" size={15}/><span className="app-nav-copy">Borradores</span>{drafts!==undefined&&<small>{drafts}</small>}</AppLink>
        <AppLink className={editorialSection==='archive'?'active':undefined} href="/archivo"><Archive className="app-nav-icon" size={15}/><span className="app-nav-copy">Archivo</span>{archived!==undefined&&<small>{archived}</small>}</AppLink>
        <AppLink className={editorialSection==='trash'?'active':undefined} href="/papelera"><Trash2 className="app-nav-icon" size={15}/><span className="app-nav-copy">Papelera</span>{trash!==undefined&&<small>{trash}</small>}</AppLink>
      </div>}
    </div>
    {signedIn&&<AppLink href="/repertorio" className={active==='repertoire'?'active':undefined}><CalendarDays className="app-nav-icon" size={17}/><span className="app-nav-copy">Repertorio anual</span></AppLink>}
    {canEdit&&<AppLink href="/estadisticas" className={statisticsActive?'active':undefined} aria-current={statisticsActive?'page':undefined}><BarChart3 className="app-nav-icon" size={17}/><span className="app-nav-copy">Indicadores</span></AppLink>}
    {isAdmin&&<>
      <span className="app-nav-label">ADMINISTRACIÓN</span>
      <AppLink className={active==='admin'?'active':undefined} href="/admin?section=summary"><LayoutDashboard className="app-nav-icon" size={17}/><span className="app-nav-copy">Panel general</span></AppLink>
      <AppLink href="/admin?section=users"><UsersRound className="app-nav-icon" size={17}/><span className="app-nav-copy">Usuarios y roles</span></AppLink>
    </>}
  </nav>;
}
