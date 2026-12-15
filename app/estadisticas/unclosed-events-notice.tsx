import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { Alert, Badge, Button, EmptyState } from '../../lib/ui-core';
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
    <Alert
      className="stats-alert-banner"
      tone="warning"
      title={count === 1 ? 'Hay 1 actividad pasada sin cerrar.' : `Hay ${count} actividades pasadas sin cerrar.`}
      actions={
        <Button size="sm" variant="outlined" iconEnd="arrow-right" href="/estadisticas?vista=events">
          Ver en Actividades
        </Button>
      }
    >
      Sus alabanzas no se reflejan en los indicadores hasta confirmar asistencia y repertorio.
    </Alert>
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
          <Badge tone="success" size="sm" dot>Al día</Badge>
        </header>
        <EmptyState icon="check-circle" title="No hay actividades pendientes de cierre">
          Todos los cultos anteriores cuentan con asistencia y alabanzas confirmadas en los indicadores.
        </EmptyState>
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
        <Badge tone="warning" size="sm" dot>
          {count} {count === 1 ? 'pendiente' : 'pendientes'}
        </Badge>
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
                <Badge tone={isPublished ? 'success' : 'neutral'} size="sm" dot>
                  {isPublished ? 'Publicado' : 'Borrador'}
                </Badge>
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
