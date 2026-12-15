'use client';

import { Activity, Archive, BarChart3, CalendarDays, ChevronDown, CircleAlert, FilePenLine, HardDrive, LayoutDashboard, Library, MessageSquareText, ShieldCheck, Sparkles, Trash2, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { Tooltip } from '../../lib/ui-core';
import { AppLink } from './app-link';
import type { NavigationSection } from '../../lib/navigation-modules';

type PrimaryNavigationProps = {
  active: NavigationSection;
  signedIn: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  collapsed?: boolean;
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
  adminSection?: 'summary' | 'users' | 'activity' | 'security' | 'limpiezas';
};

export function PrimaryNavigation({ active, signedIn, canEdit, isAdmin, collapsed = false, drafts, archived, withNotes, requiresAttention, trash, onLibraryClick, leadershipFilter = 'all', onLeadershipFilter, editorialSection, statisticsActive = false, adminSection }: PrimaryNavigationProps) {
  const [libraryExpanded, setLibraryExpanded] = useState(false);
  const [adminExpanded, setAdminExpanded] = useState(active === 'admin' || Boolean(adminSection));
  const libraryAnchor = active === 'library'
    ? <a className={leadershipFilter==='all'?'active':''} href="#biblioteca" onClick={onLibraryClick}><Library className="app-nav-icon" size={16}/><span className="app-nav-copy">Biblioteca</span></a>
    : <AppLink href="/"><Library className="app-nav-icon" size={16}/><span className="app-nav-copy">Biblioteca</span></AppLink>;
  const libraryLink = <Tooltip content="Biblioteca" side="right" describes={false} disabled={!collapsed}>{libraryAnchor}</Tooltip>;

  return <nav className="app-primary-nav" aria-label="Navegación principal">
    <span className="app-nav-label app-nav-label-first">REPERTORIO</span>
    <div className="app-nav-group">
      {canEdit?<div className="app-nav-parent">{libraryLink}<button type="button" className="app-nav-disclosure" aria-label={libraryExpanded?'Contraer Biblioteca':'Desplegar Biblioteca'} aria-expanded={libraryExpanded} onClick={()=>setLibraryExpanded(value=>!value)}><ChevronDown size={14}/></button></div>:libraryLink}
      {canEdit&&libraryExpanded&&<div className="app-nav-children" aria-label="Gestión de la biblioteca">
        {onLeadershipFilter?<button type="button" className={leadershipFilter==='with_notes'?'active':''} onClick={()=>onLeadershipFilter('with_notes')}><MessageSquareText className="app-nav-icon" size={14}/><span className="app-nav-copy">Con notas</span>{withNotes!==undefined&&<small>{withNotes}</small>}</button>:<AppLink href="/?leadership=with_notes"><MessageSquareText className="app-nav-icon" size={14}/><span className="app-nav-copy">Con notas</span>{withNotes!==undefined&&<small>{withNotes}</small>}</AppLink>}
        {onLeadershipFilter?<button type="button" className={leadershipFilter==='requires_attention'?'active':''} onClick={()=>onLeadershipFilter('requires_attention')}><CircleAlert className="app-nav-icon" size={14}/><span className="app-nav-copy">Requiere atención</span>{requiresAttention!==undefined&&<small>{requiresAttention}</small>}</button>:<AppLink href="/?leadership=requires_attention"><CircleAlert className="app-nav-icon" size={14}/><span className="app-nav-copy">Requiere atención</span>{requiresAttention!==undefined&&<small>{requiresAttention}</small>}</AppLink>}
        <AppLink className={editorialSection==='drafts'?'active':undefined} href="/borradores"><FilePenLine className="app-nav-icon" size={14}/><span className="app-nav-copy">Borradores</span>{drafts!==undefined&&<small>{drafts}</small>}</AppLink>
        <AppLink className={editorialSection==='archive'?'active':undefined} href="/archivo"><Archive className="app-nav-icon" size={14}/><span className="app-nav-copy">Archivo</span>{archived!==undefined&&<small>{archived}</small>}</AppLink>
        <AppLink className={editorialSection==='trash'?'active':undefined} href="/papelera"><Trash2 className="app-nav-icon" size={14}/><span className="app-nav-copy">Papelera</span>{trash!==undefined&&<small>{trash}</small>}</AppLink>
      </div>}
    </div>
    {signedIn&&<Tooltip content="Repertorio anual" side="right" describes={false} disabled={!collapsed}><AppLink href="/repertorio" className={active==='repertoire'?'active':undefined}><CalendarDays className="app-nav-icon" size={16}/><span className="app-nav-copy">Repertorio anual</span></AppLink></Tooltip>}
    {canEdit&&<Tooltip content="Indicadores" side="right" describes={false} disabled={!collapsed}><AppLink href="/estadisticas" className={statisticsActive?'active':undefined} aria-current={statisticsActive?'page':undefined}><BarChart3 className="app-nav-icon" size={16}/><span className="app-nav-copy">Indicadores</span></AppLink></Tooltip>}
    {canEdit&&!isAdmin&&<Tooltip content="Gestión del repertorio" side="right" describes={false} disabled={!collapsed}><AppLink href="/gestion" className={editorialSection==='overview'?'active':undefined}><LayoutDashboard className="app-nav-icon" size={16}/><span className="app-nav-copy">Gestión del repertorio</span></AppLink></Tooltip>}
    {isAdmin&&<div className="app-nav-group">
      <span className="app-nav-label">ADMINISTRACIÓN</span>
      <div className="app-nav-parent">
        <Tooltip content="Panel general" side="right" describes={false} disabled={!collapsed}><AppLink className={active==='admin'&&(!adminSection||adminSection==='summary')?'active':undefined} href="/admin?section=summary"><LayoutDashboard className="app-nav-icon" size={16}/><span className="app-nav-copy">Panel general</span></AppLink></Tooltip>
        <button type="button" className="app-nav-disclosure" aria-label={adminExpanded?'Contraer Panel general':'Desplegar Panel general'} aria-expanded={adminExpanded} onClick={()=>setAdminExpanded(value=>!value)}><ChevronDown size={14}/></button>
      </div>
      {adminExpanded&&<div className="app-nav-children" aria-label="Opciones de administración">
        <AppLink className={active==='admin'&&adminSection==='summary'?'active':undefined} href="/admin?section=summary"><Sparkles className="app-nav-icon" size={14}/><span className="app-nav-copy">Resumen</span></AppLink>
        <AppLink className={active==='admin'&&adminSection==='users'?'active':undefined} href="/admin?section=users"><UsersRound className="app-nav-icon" size={14}/><span className="app-nav-copy">Usuarios y roles</span></AppLink>
        <AppLink className={active==='admin'&&adminSection==='activity'?'active':undefined} href="/admin?section=activity"><Activity className="app-nav-icon" size={14}/><span className="app-nav-copy">Registro de actividad</span></AppLink>
        <AppLink className={active==='admin'&&adminSection==='security'?'active':undefined} href="/admin?section=security"><ShieldCheck className="app-nav-icon" size={14}/><span className="app-nav-copy">Seguridad</span></AppLink>
        <AppLink className={active==='admin'&&adminSection==='limpiezas'?'active':undefined} href="/admin/limpiezas"><HardDrive className="app-nav-icon" size={14}/><span className="app-nav-copy">Limpiezas pendientes</span></AppLink>
      </div>}
    </div>}
  </nav>;
}
