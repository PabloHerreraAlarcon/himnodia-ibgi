import type { DesignationProgramItem } from '../../../lib/designations-canvas';
import type { SeatingAssignment } from '../../../lib/instrumentalist-seating';
import { DEFAULT_VOICE_COUNT, type ActiveMember } from '../../../lib/musical-members';
import { musicalKeyName } from '../../../lib/musical-keys';

export type EventDetail = {
  id: number;
  kind: 'service' | 'conference' | 'rehearsal';
  title: string;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  location: string;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  assignmentMode?: 'fixed' | 'song';
};

export type Section = { id: number; kind: string; title: string; startsAt: string | null; position: number };

export type EventSong = {
  id: number;
  sectionId: number | null;
  songId: number;
  title: string;
  authors: string[];
  instrumentation: string;
  musicalKey: string;
  notes: string;
  position: number;
  voiceCount?: number;
  overrideInstruments?: boolean;
  voices?: Record<string, string>;
  instruments?: Record<string, string>;
};

export type AvailableSong = {
  id: number;
  title: string;
  authors: string[];
  musicalKey: string;
  lastEventAt: string | null;
  lastEventKind: 'service' | 'conference' | null;
};

export type PlannerPayload = {
  canEdit: boolean;
  event: EventDetail;
  designationRevision: string;
  baseAssignments?: Record<string, string>;
  seatingAssignments?: SeatingAssignment[];
  sections: Section[];
  songs: EventSong[];
  activeMembers?: ActiveMember[];
  availableSongs: AvailableSong[];
};

export type ProgramItem =
  | { type: 'section'; position: number; id: number; value: Section }
  | { type: 'song'; position: number; id: number; value: EventSong };

export type PlannerTab = 'program' | 'designations' | 'seating' | 'share';
export type ShareTemplate = 'himnodia' | 'traditional';

export const sectionTypePresets = [
  ['welcome', 'Bienvenida y oración'],
  ['prayer', 'Oración'],
  ['locution', 'Locución'],
  ['scripture', 'Lectura bíblica'],
  ['sermon', 'Sermón'],
  ['offering', 'Ofrenda'],
  ['closing', 'Oración pastoral y cierre'],
  ['session', 'Sesión'],
  ['custom', 'Sección personalizada'],
] as const;

export function kindLabel(value: EventDetail['kind']) {
  return value === 'service' ? 'Culto' : value === 'conference' ? 'Conferencia' : 'Ensayo';
}

export function statusLabel(value: EventDetail['status']) {
  return value === 'draft' ? 'Borrador' : value === 'published' ? 'Publicado' : value === 'cancelled' ? 'Cancelado' : 'Realizado';
}

export function formatDate(value: string) {
  const date = new Date(value);
  const text = new Intl.DateTimeFormat('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(date).replace(',', '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDayMonth(value: string) {
  return new Intl.DateTimeFormat('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(new Date(value)).replace(',', '');
}

export function formatRange(event: EventDetail) {
  if (event.allDay) return 'Todo el día';
  const time = (value: string) => new Intl.DateTimeFormat('es-CL', {
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(value));
  return event.endsAt ? `${time(event.startsAt)}–${time(event.endsAt)} hrs` : `${time(event.startsAt)} hrs`;
}

export function formatMusicalKey(value: string) {
  const latin = musicalKeyName(value);
  return latin === value ? value : `${value}/${latin}`;
}

export function formatHistoryDate(value: string) {
  return new Intl.DateTimeFormat('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(value)).replace(',', '');
}

export function programItemKey(item: ProgramItem) {
  return `${item.type}:${item.id}`;
}

export function eventDateKey(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function shareDate(value: string) {
  const date = new Date(value);
  const days = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function shareSongLabel(song: EventSong) {
  return `${song.title}${song.musicalKey ? ` (${formatMusicalKey(song.musicalKey)})` : ''}`;
}

export function buildDesignationItems(programItems: ProgramItem[], data: PlannerPayload): DesignationProgramItem[] {
  const baseAssignments = data.baseAssignments || {};
  const assignmentMode = data.event.assignmentMode || 'fixed';
  return programItems.map(item => {
    if (item.type === 'section') return { type: 'section', id: item.id, title: item.value.title };
    const song = item.value;
    const usesSongInstruments = assignmentMode === 'song' || Boolean(song.overrideInstruments);
    return {
      type: 'song', id: song.id, title: song.title, musicalKey: song.musicalKey,
      songData: {
        id: song.id, songId: song.songId, title: song.title, musicalKey: song.musicalKey,
        voiceCount: song.voiceCount ?? DEFAULT_VOICE_COUNT,
        overrideInstruments: usesSongInstruments,
        voices: song.voices || {},
        instruments: usesSongInstruments ? { ...baseAssignments, ...(song.instruments || {}) } : {},
      },
    };
  });
}
