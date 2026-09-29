import Link from 'next/link';
import { CalendarClock, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import styles from './statistics.module.css';
import {
  type UnclosedEventItem,
  formatUnclosedEventDate,
  unclosedEventDestination,
} from '../../lib/unclosed-events';

export type { UnclosedEventItem };
export { formatUnclosedEventDate, unclosedEventDestination };

/**
 * Compact alert banner used in Resumen view
 * that alerts the user and links directly to the Actividades tab.
 */
export function UnclosedAlertBanner({ events }: { events: UnclosedEventItem[] }) {
  if (events.length === 0) return null;

  const count = events.length;
  return (
    <aside className={styles.unclosedAlertBanner} aria-label="Aviso de actividades pendientes de confirmación">
      <div className={styles.unclosedAlertContent}>
        <span className={styles.unclosedAlertIcon}>
          <CalendarClock size={16} />
        </span>
        <p>
          <strong>
            {count === 1 ? 'Hay 1 actividad pasada sin cerrar.' : `Hay ${count} actividades pasadas sin cerrar.`}
          </strong>{' '}
          Sus alabanzas no se reflejan en los indicadores hasta confirmar asistencia y repertorio.
        </p>
      </div>
      <Link href="/estadisticas?vista=events" className={styles.unclosedAlertAction}>
        <span>Ver en Actividades</span>
        <ArrowRight size={13} />
      </Link>
    </aside>
  );
}

/**
 * Full card used on the right-hand column of the Actividades tab (/estadisticas?vista=events).
 */
export function UnclosedEventsCard({ events }: { events: UnclosedEventItem[] }) {
  if (events.length === 0) {
    return (
      <section className={styles.card}>
        <header>
          <div>
            <p className="eyebrow">PENDIENTES DE CIERRE</p>
            <h2>Actividades sin cerrar</h2>
            <p className={styles.cardHeaderSub}>Todas las actividades anteriores han sido confirmadas.</p>
          </div>
          <span className={styles.unclosedAllClearBadge}>Al día</span>
        </header>
        <div className={styles.unclosedEmptyState}>
          <span className={styles.emptyStateIcon}>
            <CheckCircle2 size={24} />
          </span>
          <b>No hay actividades pendientes de cierre</b>
          <p>Todos los cultos anteriores cuentan con asistencia y alabanzas confirmadas en los indicadores.</p>
        </div>
      </section>
    );
  }

  const count = events.length;

  return (
    <section className={styles.card}>
      <header>
        <div>
          <p className="eyebrow">PENDIENTES DE CIERRE</p>
          <h2>Actividades sin cerrar</h2>
          <p className={styles.cardHeaderSub}>Ocurrieron pero aún no se confirma su asistencia y repertorio.</p>
        </div>
        <span className={styles.unclosedPendingCountBadge}>
          {count} {count === 1 ? 'pendiente' : 'pendientes'}
        </span>
      </header>
      <div className={styles.eventList}>
        {events.map(evt => {
          const destination = unclosedEventDestination(evt);
          const isPublished = evt.status === 'published';
          return (
            <Link key={evt.id} href={destination} className={styles.unclosedCardItem}>
              <span className={styles.unclosedItemIcon}>
                <Clock size={16} />
              </span>
              <div>
                <b>{evt.title}</b>
                <small>
                  {formatUnclosedEventDate(evt.startsAt)} · {evt.songCount === 0 ? 'Sin canciones' : evt.songCount === 1 ? '1 canción' : `${evt.songCount} canciones`}
                </small>
              </div>
              <div className={styles.unclosedCardActionCol}>
                <span className={isPublished ? styles.statusPillPublished : styles.statusPillDraft}>
                  {isPublished ? 'Publicado' : 'Borrador'}
                </span>
                <span className={isPublished ? styles.actionBtnConfirm : styles.actionBtnDraft}>
                  {isPublished ? 'Confirmar' : 'Completar'}
                  <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
