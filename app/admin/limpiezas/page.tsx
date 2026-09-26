import { env } from 'cloudflare:workers';
import { redirect } from 'next/navigation';
import { AppLink as Link } from '../../ui/app-link';
import { LogOut } from 'lucide-react';
import { logoutPath, requireAuthUser } from '../../auth/server';
import { getAccessContext } from '../../permissions';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { listCleanupReview } from '../../../lib/cleanup-review';
import { ResponsiveSidebar } from '../../ui/responsive-sidebar';
import { getUserInitials } from '../../../lib/user-profile';

export const dynamic = 'force-dynamic';

function formatDate(iso: string | null) {
  if (!iso) return 'No documentada';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('es-CL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }) + ' UTC';
  } catch {
    return iso;
  }
}

export default async function CleanupPage({ searchParams }: { searchParams: Promise<{ after?: string }> }) {
  const user = await requireAuthUser('/admin/limpiezas');
  const access = await getAccessContext();
  if (!access.isAdmin) redirect('/?acceso=sin-permiso');
  await ensureCatalogSchema();
  const params = await searchParams;
  const cursor = typeof params.after === 'string' && params.after.length <= 160 ? params.after : '';
  const review = await listCleanupReview(env.DB, cursor);
  const budget = review.budget;

  return (
    <main className="app-shell admin-page-shell">
      <ResponsiveSidebar
        active="admin"
        signedIn
        canEdit={access.canEdit}
        isAdmin={access.isAdmin}
        displayName={access.identity?.displayName ?? user.displayName}
        role={access.role}
        returnTo="/admin/limpiezas"
        photoUrl="/api/profile/avatar"
        adminSection="limpiezas"
      />

      <section className="workspace admin-workspace">
        <div className="admin-main">
          <header className="admin-header">
            <div>
              <p className="eyebrow">ALMACENAMIENTO Y RETENCIÓN</p>
              <h1>Conservación y retención de archivos</h1>
              <p>Revisión administrativa de solo lectura. Consultar esta página no altera ni elimina ningún archivo.</p>
            </div>
            <div className="signed-user">
              <span>{getUserInitials(access.identity?.displayName ?? user.displayName)}</span>
              <div>
                <b>{access.identity?.displayName ?? user.displayName}</b>
                <small>Administrador</small>
              </div>
              <form method="post" action={logoutPath('/')}>
                <button type="submit" aria-label="Cerrar sesión"><LogOut size={13} strokeWidth={2}/> Cerrar sesión</button>
              </form>
            </div>
          </header>

        <nav className="admin-mobile-nav" aria-label="Secciones de administración">
          <Link className="active" href="/admin/limpiezas">Limpiezas</Link>
          <Link href="/admin?section=summary">Resumen</Link>
          <Link href="/estadisticas">Indicadores</Link>
          <Link href="/admin?section=users">Usuarios</Link>
          <Link href="/admin?section=activity">Actividad</Link>
          <Link href="/admin?section=security">Seguridad</Link>
        </nav>

        <div className="stat-grid">
          <article>
            <small>REGISTROS TOTALES</small>
            <strong>{budget.totalJobs}</strong>
            <p>En esta página</p>
          </article>
          <article>
            <small>ARCHIVOS REGISTRADOS</small>
            <strong>{budget.totalFiles}</strong>
            <p>{budget.protectedFiles} protegidos · {budget.unreferencedFiles} desvinculados</p>
          </article>
          <article>
            <small>EN RETENCIÓN (30 DÍAS)</small>
            <strong>{budget.inRetentionJobs}</strong>
            <p>Dentro del plazo de protección</p>
          </article>
          <article>
            <small>ELEGIBLES PARA REVISIÓN</small>
            <strong>{budget.reviewEligibleJobs}</strong>
            <p>{budget.unknownAgeJobs ? `+${budget.unknownAgeJobs} antigüedad previa` : 'Plazo de 30 días cumplido'}</p>
          </article>
        </div>

        <section className="admin-card">
          <div className="card-title" style={{ marginBottom: '10px' }}>
            <h2>Política de retención (30 días) y presupuesto</h2>
          </div>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '13px', lineHeight: 1.6 }}>
            Los archivos retirados se conservan protegidos durante una ventana obligatoria mínima de 30 días. Cumplir el plazo de 30 días habilita su evaluación administrativa pero <strong>nunca ejecuta borrado físico automático</strong>. Cero referencias vivas no autoriza su eliminación inmediata.
          </p>
        </section>

        {review.jobs.length === 0 ? (
          <section className="admin-card" style={{ textAlign: 'center', padding: '52px 24px' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', marginBottom: '8px', color: 'var(--ink)' }}>
              Sin registros pendientes en esta página
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '13px', maxWidth: '520px', margin: '0 auto', lineHeight: 1.55 }}>
              No hay manifiestos de conservación en la página actual. Esto no constituye un inventario completo de almacenamiento externo.
            </p>
          </section>
        ) : (
          review.jobs.map((job, index) => {
            let statusBadge = 'Antigüedad desconocida (conservación garantizada)';
            let statusBg = 'var(--olive-soft)';
            let statusColor = 'var(--olive-dark)';
            if (!job.valid) {
              statusBadge = 'Manifiesto no interpretable (no intervenir)';
              statusBg = '#faece7';
              statusColor = '#94432c';
            } else if (job.retentionStatus === 'in_retention') {
              statusBadge = `En retención obligatoria (restan ${job.daysRemaining ?? 'varios'} días para revisión)`;
              statusBg = '#eef3eb';
              statusColor = '#3f5634';
            } else if (job.retentionStatus === 'review_eligible') {
              statusBadge = 'Elegible para revisión (+30 días cumplidos sin borrado automático)';
              statusBg = '#edf1e8';
              statusColor = '#2d4722';
            }

            return (
              <section className="admin-card" key={job.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <p className="eyebrow" style={{ margin: 0 }}>REGISTRO {index + 1}</p>
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '999px', background: statusBg, color: statusColor }}>
                    {statusBadge}
                  </span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', margin: '0 0 6px', color: 'var(--ink)' }}>{job.origin}</h2>
                <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--muted)' }}>
                  {job.valid
                    ? `${job.files} archivos registrados · ${job.protectedFiles} protegidos por referencias vivas o avatares.`
                    : 'No se puede interpretar este registro. Debe conservarse sin modificación.'}
                </p>
                <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.6, borderTop: '1px solid var(--line)', paddingTop: '10px' }}>
                  <div><strong>Fecha de retiro:</strong> {formatDate(job.retiredAt)}</div>
                  <div><strong>Fecha mínima de revisión (+30 días):</strong> {formatDate(job.minReviewDate)}</div>
                </div>
                <details style={{ marginTop: '10px' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '11.5px', color: 'var(--olive-dark)', fontWeight: 600 }}>Identificador del registro</summary>
                  <p style={{ overflowWrap: 'anywhere', fontFamily: 'monospace', fontSize: '11px', color: 'var(--muted)', margin: '6px 0 0' }}>{job.id}</p>
                </details>
              </section>
            );
          })
        )}

        <nav aria-label="Páginas de limpiezas" style={{ marginTop: '20px', display: 'flex', gap: '12px', alignItems: 'center', fontSize: '12.5px' }}>
          <Link href="/admin/limpiezas" style={{ color: 'var(--olive-dark)', fontWeight: 650, textDecoration: 'none' }}>Primera página</Link>
          {review.nextCursor && (
            <>
              <span style={{ color: 'var(--line)' }}>·</span>
              <Link href={`/admin/limpiezas?after=${encodeURIComponent(review.nextCursor)}`} style={{ color: 'var(--olive-dark)', fontWeight: 650, textDecoration: 'none' }}>Siguientes registros →</Link>
            </>
          )}
        </nav>
      </div>
    </section>
  </main>
);
}

