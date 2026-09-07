export const EVENT_KINDS = ['service', 'conference', 'rehearsal', 'special'] as const;
export type EventKind = typeof EVENT_KINDS[number];
export type RepertoireEventKind = Exclude<EventKind, 'rehearsal'>;
export const REPERTOIRE_EVENT_KINDS = ['service', 'conference', 'special'] as const;

export function eventKindLabel(kind: EventKind): string {
  return { service: 'Culto', conference: 'Conferencia', rehearsal: 'Ensayo', special: 'Actividad especial' }[kind];
}
