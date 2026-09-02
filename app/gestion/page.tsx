import { Archive, BarChart3, ChevronRight, CircleAlert, FilePenLine, MessageSquareText, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';
import { getEditorialCounts } from '../../lib/editorial-counts';
import styles from './management.module.css';

export const dynamic = 'force-dynamic';

const destinations = [
  { href: '/?leadership=with_notes', title: 'Con notas', description: 'Revisa los himnos que tienen observaciones del liderazgo.', icon: MessageSquareText, count: 'withNotes' },
  { href: '/?leadership=requires_attention', title: 'Requiere atención', description: 'Encuentra rápidamente los himnos marcados como pendientes.', icon: CircleAlert, count: 'requiresAttention' },
  { href: '/borradores', title: 'Borradores', description: 'Continúa las fichas que todavía no están publicadas.', icon: FilePenLine, count: 'drafts' },
  { href: '/archivo', title: 'Archivo', description: 'Consulta o restaura los himnos conservados.', icon: Archive, count: 'archived' },
  { href: '/papelera', title: 'Papelera', description: 'Administra los himnos retirados antes de eliminarlos.', icon: Trash2, count: 'trash' },
] as const;

export default async function ManagementPage() {
  const access = await getAccessContext();
  if (!access.user) redirect('/login?next=%2Fgestion');
  if (!access.canEdit) redirect('/?acceso=sin-permiso');
  const counts = await getEditorialCounts(access);

  return <main className="app-shell">
    <ResponsiveSidebar active="editorial" signedIn canEdit isAdmin={access.isAdmin} displayName={access.user.displayName} role={access.role} returnTo="/gestion" photoUrl="/api/profile/avatar" drafts={counts.drafts} archived={counts.archived} withNotes={counts.withNotes} requiresAttention={counts.requiresAttention} trash={counts.trash}/>
    <section className={`workspace ${styles.page}`}>
      <header className={styles.header}><p className="eyebrow">BIBLIOTECA</p><h1>Gestión del repertorio</h1><p>Todo el trabajo editorial, reunido en un solo lugar.</p></header>
      <div className={styles.content}>
        <div className={styles.intro}><p className="eyebrow">HERRAMIENTAS</p><h2>¿Qué necesitas revisar?</h2><p>Selecciona una sección para continuar. Estas opciones solo están disponibles para coordinación y administración.</p></div>
        <nav className={styles.grid} aria-label="Herramientas de gestión">
          {destinations.map(destination => { const Icon = destination.icon; return <Link key={destination.href} href={destination.href} className={styles.card}>
            <span className={styles.icon}><Icon size={20} strokeWidth={1.7}/></span>
            <span className={styles.copy}><span className={styles.title}><b>{destination.title}</b><strong>{counts[destination.count]}</strong></span><small>{destination.description}</small></span>
            <ChevronRight className={styles.chevron} size={18}/>
          </Link>; })}
          <Link href="/estadisticas" className={styles.card}>
            <span className={styles.icon}><BarChart3 size={20} strokeWidth={1.7}/></span>
            <span className={styles.copy}><span className={styles.title}><b>Indicadores</b></span><small>Consulta asistencia, participación y uso real de las alabanzas.</small></span>
            <ChevronRight className={styles.chevron} size={18}/>
          </Link>
        </nav>
      </div>
    </section>
  </main>;
}
