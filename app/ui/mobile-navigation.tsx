'use client';

import { CalendarDays, LayoutDashboard, Library, UserRound, Workflow } from 'lucide-react';
import { navigationModulesFor, type NavigationSection } from '../../lib/navigation-modules';
import { AppLink } from './app-link';

type MobileNavigationProps = {
  active: NavigationSection;
  signedIn: boolean;
  canEdit: boolean;
  isAdmin: boolean;
};

const icons = {
  library: Library,
  repertoire: CalendarDays,
  editorial: Workflow,
  admin: LayoutDashboard,
  profile: UserRound,
};

export function MobileNavigation({ active, signedIn, canEdit, isAdmin }: MobileNavigationProps) {
  const modules = navigationModulesFor({ signedIn, canEdit, isAdmin });

  return <nav className="mobile-nav" aria-label="Navegación principal móvil">
    {modules.map(module => {
      const Icon = icons[module.id];
      return <AppLink
        key={module.id}
        href={module.href}
        className={active === module.id ? 'active' : undefined}
        aria-current={active === module.id ? 'page' : undefined}
      >
        <Icon size={19} strokeWidth={1.8} aria-hidden="true"/>
        <span>{module.label}</span>
      </AppLink>;
    })}
  </nav>;
}
