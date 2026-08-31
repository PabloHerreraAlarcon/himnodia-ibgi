export type NavigationSection = 'library' | 'repertoire' | 'editorial' | 'admin' | 'profile';

export type NavigationModule = {
  id: NavigationSection;
  label: string;
  href: string;
};

export type NavigationAccess = {
  signedIn: boolean;
  canEdit: boolean;
  isAdmin: boolean;
};

/**
 * Fuente única para la navegación principal en pantallas pequeñas.
 * Mantiene el máximo de cinco destinos y evita mostrar módulos sin permiso.
 */
export function navigationModulesFor(access: NavigationAccess): NavigationModule[] {
  const modules: NavigationModule[] = [
    { id: 'library', label: 'Biblioteca', href: '/' },
  ];

  if (access.signedIn) modules.push({ id: 'repertoire', label: 'Repertorio', href: '/repertorio' });
  if (access.canEdit) modules.push({ id: 'editorial', label: 'Gestión', href: '/borradores' });
  if (access.isAdmin) modules.push({ id: 'admin', label: 'Admin', href: '/admin?section=summary' });
  modules.push(access.signedIn
    ? { id: 'profile', label: 'Perfil', href: '/perfil' }
    : { id: 'profile', label: 'Ingresar', href: '/login' });

  return modules;
}
