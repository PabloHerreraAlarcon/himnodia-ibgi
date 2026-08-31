'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PrimaryNavigation } from './primary-navigation';
import { SidebarProfile } from './sidebar-profile';
import { AppLink } from './app-link';
import { MobileNavigation } from './mobile-navigation';
import type { NavigationSection } from '../../lib/navigation-modules';

type ResponsiveSidebarProps = {
  active: NavigationSection;
  signedIn: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  displayName?: string | null;
  role?: 'admin' | 'coordinator' | 'musician' | null;
  returnTo: string;
  photoUrl?: string | null;
  drafts?: number;
  archived?: number;
  onLibraryClick?: () => void;
  className?: string;
};

const desktopSidebarQuery = '(min-width: 1281px)';

export function ResponsiveSidebar({
  active,
  signedIn,
  canEdit,
  isAdmin,
  displayName,
  role,
  returnTo,
  photoUrl,
  drafts,
  archived,
  onLibraryClick,
  className = '',
}: ResponsiveSidebarProps) {
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    const media = window.matchMedia(desktopSidebarQuery);
    const syncDefault = () => setExpanded(media.matches);
    syncDefault();
    media.addEventListener('change', syncDefault);
    return () => media.removeEventListener('change', syncDefault);
  }, []);

  useEffect(() => {
    if (!expanded || window.matchMedia(desktopSidebarQuery).matches) return;
    const closeWithEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', closeWithEscape);
    return () => window.removeEventListener('keydown', closeWithEscape);
  }, [expanded]);

  return <>
    <aside className={`sidebar responsive-sidebar ${expanded ? 'is-expanded' : 'is-collapsed'} ${className}`.trim()}>
      <div className="responsive-sidebar-header">
        <AppLink href="/" className="responsive-sidebar-brand" aria-label="IBGI, volver a la biblioteca" onClick={onLibraryClick}>
          <img className="responsive-sidebar-brand-full" src="/brand/ibgi.svg" alt="IBGI"/>
          <img className="responsive-sidebar-brand-mark" src="/brand/sgv.svg" alt="" aria-hidden="true"/>
        </AppLink>
        <button
          type="button"
          className="responsive-sidebar-toggle"
          aria-label={expanded ? 'Reducir menú lateral' : 'Expandir menú lateral'}
          aria-expanded={expanded}
          onClick={() => setExpanded(value => !value)}
        >
          {expanded ? <PanelLeftClose size={18}/> : <PanelLeftOpen size={18}/>}
        </button>
      </div>
      <PrimaryNavigation
        active={active}
        signedIn={signedIn}
        canEdit={canEdit}
        isAdmin={isAdmin}
        drafts={drafts}
        archived={archived}
        onLibraryClick={onLibraryClick}
      />
      <SidebarProfile signedIn={signedIn} displayName={displayName} role={role} returnTo={returnTo} photoUrl={photoUrl}/>
    </aside>
    <button
      type="button"
      className={`responsive-sidebar-backdrop${expanded ? ' is-visible' : ''}`}
      aria-label="Cerrar menú lateral"
      tabIndex={expanded ? 0 : -1}
      onClick={() => setExpanded(false)}
    />
    <MobileNavigation active={active} signedIn={signedIn} canEdit={canEdit} isAdmin={isAdmin}/>
  </>;
}
