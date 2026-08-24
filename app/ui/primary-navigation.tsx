'use client';

import { AppLink } from './app-link';

type PrimaryNavigationProps = {
  active: 'library' | 'repertoire';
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
        ? <a className="active" href="#biblioteca" onClick={onLibraryClick}>Biblioteca</a>
        : <AppLink href="/">Biblioteca</AppLink>}
      {canEdit&&<div className="app-nav-children" aria-label="Gestión de la biblioteca">
        <AppLink href="/borradores">Borradores{drafts!==undefined&&<small>{drafts}</small>}</AppLink>
        <AppLink href="/archivo">Archivo{archived!==undefined&&<small>{archived}</small>}</AppLink>
        <AppLink href="/papelera">Papelera</AppLink>
      </div>}
    </div>
    {signedIn&&<AppLink href="/repertorio" className={active==='repertoire'?'active':undefined}>Repertorio anual</AppLink>}
    {isAdmin&&<>
      <span className="app-nav-label">ADMINISTRACIÓN</span>
      <AppLink href="/admin?section=summary">Panel general</AppLink>
      <AppLink href="/admin?section=users">Usuarios y roles</AppLink>
    </>}
  </nav>;
}
