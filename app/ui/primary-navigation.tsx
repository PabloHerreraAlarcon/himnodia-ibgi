'use client';

import { Archive, CalendarDays, FilePenLine, LayoutDashboard, Library, Trash2, UsersRound } from 'lucide-react';
import { AppLink } from './app-link';
import type { NavigationSection } from '../../lib/navigation-modules';

type PrimaryNavigationProps = {
  active: NavigationSection;
  signedIn: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  drafts?: number;
  archived?: number;
  onLibraryClick?: () => void;
};

export function PrimaryNavigation({ active, signedIn, canEdit, isAdmin, drafts, archived, onLibraryClick }: PrimaryNavigationProps) {
  return <nav className="app-primary-nav" aria-label="Navegación principal">
    <div className="app-nav-group">
      {active === 'library'
        ? <a className="active" href="#biblioteca" onClick={onLibraryClick}><Library className="app-nav-icon" size={17}/><span className="app-nav-copy">Biblioteca</span></a>
        : <AppLink href="/"><Library className="app-nav-icon" size={17}/><span className="app-nav-copy">Biblioteca</span></AppLink>}
      {canEdit&&<div className="app-nav-children" aria-label="Gestión de la biblioteca">
        <AppLink className={active==='editorial'? 'active':undefined} href="/borradores"><FilePenLine className="app-nav-icon" size={15}/><span className="app-nav-copy">Borradores</span>{drafts!==undefined&&<small>{drafts}</small>}</AppLink>
        <AppLink href="/archivo"><Archive className="app-nav-icon" size={15}/><span className="app-nav-copy">Archivo</span>{archived!==undefined&&<small>{archived}</small>}</AppLink>
        <AppLink href="/papelera"><Trash2 className="app-nav-icon" size={15}/><span className="app-nav-copy">Papelera</span></AppLink>
      </div>}
    </div>
    {signedIn&&<AppLink href="/repertorio" className={active==='repertoire'?'active':undefined}><CalendarDays className="app-nav-icon" size={17}/><span className="app-nav-copy">Repertorio anual</span></AppLink>}
    {isAdmin&&<>
      <span className="app-nav-label">ADMINISTRACIÓN</span>
      <AppLink className={active==='admin'?'active':undefined} href="/admin?section=summary"><LayoutDashboard className="app-nav-icon" size={17}/><span className="app-nav-copy">Panel general</span></AppLink>
      <AppLink href="/admin?section=users"><UsersRound className="app-nav-icon" size={17}/><span className="app-nav-copy">Usuarios y roles</span></AppLink>
    </>}
  </nav>;
}
