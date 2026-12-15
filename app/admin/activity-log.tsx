import { and, count, countDistinct, desc, eq, inArray, isNotNull, ne, sql, type SQL } from 'drizzle-orm';
import { getDb } from '../../db';
import { auditLog, users } from '../../db/schema';
import { auditActionsForCategory, auditCategories, describeAudit, roleLabel, type AuditCategory } from '../../lib/audit';
import { Badge, Button, EmptyState } from '../../lib/ui-core';

const PAGE_SIZE = 50;
const ranges = [
  { value: '24h', label: 'Últimas 24 horas', seconds: 24 * 60 * 60 },
  { value: '7d', label: 'Últimos 7 días', seconds: 7 * 24 * 60 * 60 },
  { value: '30d', label: 'Últimos 30 días', seconds: 30 * 24 * 60 * 60 },
  { value: 'all', label: 'Todo el historial', seconds: null },
] as const;

type RangeValue = typeof ranges[number]['value'];

export type ActivitySearchParams = {
  range?: string;
  actor?: string;
  category?: string;
  activityPage?: string;
};

type ActorOption = { id: string; firstName: string; lastName: string };

export default async function ActivityLog({ params, actors }: { params: ActivitySearchParams; actors: ActorOption[] }) {
  const range = normalizeRange(params.range);
  const category = normalizeCategory(params.category);
  const actor = actors.some(option => option.id === params.actor) ? params.actor! : 'all';
  const page = positiveInteger(params.activityPage);
  const filters = activityFilters({ range, category, actor });
  const db = getDb();
  const [rows, totalRow, todayRow, actorsRow, changesRow] = await Promise.all([
    db.select({
      id: auditLog.id,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      details: auditLog.details,
      createdAt: auditLog.createdAt,
      actorId: auditLog.actorId,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      role: users.role,
    }).from(auditLog).leftJoin(users, eq(auditLog.actorId, users.id)).where(filters.length ? and(...filters) : undefined).orderBy(desc(auditLog.createdAt), desc(auditLog.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE).all(),
    db.select({ value: count() }).from(auditLog).where(filters.length ? and(...filters) : undefined).get(),
    db.select({ value: count() }).from(auditLog).where(recent(24 * 60 * 60)).get(),
    db.select({ value: countDistinct(auditLog.actorId) }).from(auditLog).where(and(recent(7 * 24 * 60 * 60), ne(auditLog.actorId, ''))).get(),
    db.select({ value: count() }).from(auditLog).where(and(recent(7 * 24 * 60 * 60), isNotNull(auditLog.actorId), ne(auditLog.entityType, 'auth'))).get(),
  ]);

  const total = totalRow?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = currentPage === page ? rows : [];

  return <section className="activity-section">
    <div className="activity-stats" aria-label="Resumen del registro">
      <article><small>ÚLTIMAS 24 HORAS</small><strong>{todayRow?.value ?? 0}</strong><p>acciones registradas</p></article>
      <article><small>PERSONAS ACTIVAS</small><strong>{actorsRow?.value ?? 0}</strong><p>en los últimos 7 días</p></article>
      <article><small>CAMBIOS RECIENTES</small><strong>{changesRow?.value ?? 0}</strong><p>realizados por integrantes</p></article>
    </div>

    <section className="activity-card">
      <div className="activity-intro">
        <div><p className="eyebrow">TRAZABILIDAD</p><h2>Historial de acciones</h2><p>Consulta cambios relevantes sin exponer contraseñas, sesiones ni contenido privado.</p></div>
        <Badge tone="neutral" size="sm">{total} {total === 1 ? 'registro' : 'registros'}</Badge>
      </div>

      <form className="activity-filters" method="get" action="/admin">
        <input type="hidden" name="section" value="activity"/>
        <label><span>Periodo</span><select name="range" defaultValue={range}>{ranges.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        <label><span>Área</span><select name="category" defaultValue={category}>{auditCategories.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        <label><span>Persona</span><select name="actor" defaultValue={actor}><option value="all">Todas las personas</option>{actors.map(option => <option key={option.id} value={option.id}>{option.firstName} {option.lastName}</option>)}</select></label>
        <Button size="sm" type="submit">Aplicar filtros</Button>
        {(range !== '7d' || category !== 'all' || actor !== 'all') && <Button size="sm" variant="ghost" href="/admin?section=activity">Limpiar</Button>}
      </form>

      {visibleRows.length ? <div className="activity-timeline">
        {visibleRows.map(row => {
          const description = describeAudit(row.action, row.details);
          const actorName = row.firstName || row.lastName ? `${row.firstName ?? ''} ${row.lastName ?? ''}`.trim() : 'Sistema de Himnodia';
          const role = roleLabel(row.role) ?? (row.actorId ? 'Integrante' : 'Proceso automático');
          return <article className="activity-entry" key={row.id}>
            <div className={`activity-marker activity-marker-${description.category}`} aria-hidden="true"/>
            <div className="activity-entry-body">
              <div className="activity-entry-top"><div><h3>{description.title}</h3><p>{description.summary}</p></div><time dateTime={row.createdAt.toISOString()}>{formatDate(row.createdAt)}</time></div>
              <div className="activity-meta"><span>{actorName}</span><span>{role}</span><span>{categoryLabel(description.category)}</span></div>
              {description.facts.length > 0 && <details><summary>Ver detalles del cambio</summary><dl>{description.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl></details>}
            </div>
          </article>;
        })}
      </div> : <EmptyState icon="history" title="No hay actividad para estos filtros">Prueba con otro periodo, área o integrante.</EmptyState>}

      {totalPages > 1 && <nav className="activity-pagination" aria-label="Páginas del registro">
        {currentPage > 1 ? <Button size="sm" variant="outlined" icon="chevron-left" href={pageHref(params, currentPage - 1)}>Anterior</Button> : <span/>}
        <small>Página {currentPage} de {totalPages}</small>
        {currentPage < totalPages ? <Button size="sm" variant="outlined" iconEnd="chevron-right" href={pageHref(params, currentPage + 1)}>Siguiente</Button> : <span/>}
      </nav>}
    </section>
  </section>;
}

function activityFilters({ range, category, actor }: { range: RangeValue; category: AuditCategory | 'all'; actor: string }) {
  const filters: SQL[] = [];
  const rangeOption = ranges.find(option => option.value === range)!;
  if (rangeOption.seconds) filters.push(recent(rangeOption.seconds));
  if (actor !== 'all') filters.push(eq(auditLog.actorId, actor));
  if (category !== 'all') {
    const actions = auditActionsForCategory(category);
    if (actions.length) filters.push(inArray(auditLog.action, actions));
  }
  return filters;
}

function recent(seconds: number): SQL {
  return sql`${auditLog.createdAt} >= unixepoch('now') - ${seconds}`;
}

function normalizeRange(value?: string): RangeValue {
  return ranges.some(option => option.value === value) ? value as RangeValue : '7d';
}

function normalizeCategory(value?: string): AuditCategory | 'all' {
  return auditCategories.some(option => option.value === value) ? value as AuditCategory | 'all' : 'all';
}

function positiveInteger(value?: string) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function categoryLabel(category: AuditCategory) {
  return auditCategories.find(option => option.value === category)?.label ?? 'Sistema';
}

function formatDate(date: Date) {
  const now = new Date();
  const sameDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(date) === new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(now);
  return new Intl.DateTimeFormat('es-CL', sameDay ? { hour: '2-digit', minute: '2-digit', timeZone: 'America/Santiago' } : { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Santiago' }).format(date);
}

function pageHref(params: ActivitySearchParams, page: number) {
  const query = new URLSearchParams({ section: 'activity', range: normalizeRange(params.range), category: normalizeCategory(params.category), activityPage: String(page) });
  if (params.actor && params.actor !== 'all') query.set('actor', params.actor);
  return `/admin?${query.toString()}`;
}
