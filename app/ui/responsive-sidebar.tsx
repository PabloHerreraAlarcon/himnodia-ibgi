'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Tooltip } from '../../lib/ui-core';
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
  role?: 'admin' | 'coordinator' | 'musician' | 'viewer' | null;
  returnTo: string;
  photoUrl?: string | null;
  drafts?: number;
  archived?: number;
  withNotes?: number;
  requiresAttention?: number;
  trash?: number;
  onLibraryClick?: () => void;
  leadershipFilter?: 'all' | 'with_notes' | 'requires_attention';
  onLeadershipFilter?: (filter: 'with_notes' | 'requires_attention') => void;
  editorialSection?: 'overview' | 'drafts' | 'archive' | 'trash';
  adminSection?: 'summary' | 'users' | 'activity' | 'security' | 'limpiezas';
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
  withNotes,
  requiresAttention,
  trash,
  onLibraryClick,
  leadershipFilter,
  onLeadershipFilter,
  adminSection,
  className = '',
}: ResponsiveSidebarProps) {
  const [expanded, setExpanded] = useState(true);
  const editorialSection = returnTo.startsWith('/borradores') ? 'drafts'
    : returnTo.startsWith('/archivo') ? 'archive'
    : returnTo.startsWith('/papelera') ? 'trash'
    : returnTo.startsWith('/gestion') ? 'overview'
    : undefined;

  const computedAdminSection = adminSection ?? (returnTo.startsWith('/admin/limpiezas') ? 'limpiezas'
    : returnTo.includes('section=users') ? 'users'
    : returnTo.includes('section=activity') ? 'activity'
    : returnTo.includes('section=security') ? 'security'
    : returnTo.startsWith('/admin') ? 'summary'
    : undefined);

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
        <AppLink href="/" className="responsive-sidebar-brand" aria-label="Himnodia IBGI, volver a la biblioteca" onClick={onLibraryClick}>
          <img className="responsive-sidebar-brand-mark" src="/brand/sgv.svg" alt="IBGI"/>
          <span className="responsive-sidebar-brand-copy">
            <span className="responsive-sidebar-brand-name">Himnodia</span>
            <span className="responsive-sidebar-brand-sub">IBGI · Repertorio</span>
          </span>
        </AppLink>
      </div>
      <PrimaryNavigation
        active={active}
        signedIn={signedIn}
        canEdit={canEdit}
        isAdmin={isAdmin}
        collapsed={!expanded}
        drafts={drafts}
        archived={archived}
        withNotes={withNotes}
        requiresAttention={requiresAttention}
        trash={trash}
        onLibraryClick={onLibraryClick}
        leadershipFilter={leadershipFilter}
        onLeadershipFilter={onLeadershipFilter}
        editorialSection={editorialSection}
        statisticsActive={returnTo.startsWith('/estadisticas')}
        adminSection={computedAdminSection}
      />
      <div className="responsive-sidebar-utility">
        <Tooltip content={expanded ? 'Reducir menú' : 'Expandir menú'} side="right" describes={false}>
          <button
            type="button"
            className="responsive-sidebar-toggle"
            aria-label={expanded ? 'Reducir menú lateral' : 'Expandir menú lateral'}
            aria-expanded={expanded}
            onClick={() => setExpanded(value => !value)}
          >
            {expanded ? <PanelLeftClose size={16}/> : <PanelLeftOpen size={16}/>}
          </button>
        </Tooltip>
      </div>
      <SidebarProfile signedIn={signedIn} collapsed={!expanded} displayName={displayName} role={role} returnTo={returnTo} photoUrl={photoUrl}/>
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
