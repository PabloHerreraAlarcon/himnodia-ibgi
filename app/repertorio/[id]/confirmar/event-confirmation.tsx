'use client';

import { type EventKind } from '../../../../lib/event-kinds';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button } from '../../../../lib/ui-core';
import { AttendancePanel, type ConfirmationView } from '../attendance-panel';
import styles from './event-confirmation.module.css';

type ConfirmationEvent = {
  id: number;
  kind: EventKind;
  title: string;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
};

export default function EventConfirmation({ event, initialView }: { event: ConfirmationEvent; initialView: ConfirmationView }) {
  const [status, setStatus] = useState(event.status);

  return <main className={styles.shell}>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Button variant="ghost" size="sm" icon="arrow-left" href={`/repertorio?date=${event.startsAt.slice(0, 10)}`}>
          Calendario
        </Button>
        <div className={styles.identity}>
          <p className="eyebrow">REGISTRO DEL CULTO</p>
          <h1>Confirmar asistencia y repertorio</h1>
          <div className={styles.eventMeta}>
            <strong>{event.title}</strong>
            <span><CalendarDays size={13}/>{formatEventDate(event)}</span>
            <Badge tone={status === 'completed' ? 'info' : status === 'published' ? 'success' : status === 'cancelled' ? 'danger' : 'neutral'} size="sm" dot>
              {status === 'completed' ? 'Realizado' : status === 'published' ? 'Publicado' : status === 'cancelled' ? 'Cancelado' : 'Borrador'}
            </Badge>
          </div>
        </div>
      </div>
    </header>

    <AttendancePanel
      eventId={event.id}
      eventStatus={status}
      initialView={initialView}
      onStatusChange={setStatus}
    />
  </main>;
}

function formatEventDate(event: ConfirmationEvent) {
  const date = new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Santiago',
  }).format(new Date(event.startsAt));
  const label = date.charAt(0).toUpperCase() + date.slice(1);
  if (event.allDay) return label;
  const time = new Intl.DateTimeFormat('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Santiago',
  }).format(new Date(event.startsAt));
  return `${label} · ${time} hrs`;
}
