export type PlantillaInstrumentRole = 'piano' | 'drums' | 'bass' | 'electric_guitar' | 'acoustic_guitar';
export type SpecialInstrumentRole = 'generic_guitar' | 'mandolin' | 'saxophone' | 'trombone';
export type InstrumentRole = PlantillaInstrumentRole;
export type AnyMusicalCapability = PlantillaInstrumentRole | SpecialInstrumentRole | 'vocals';
export type VoiceRole = 'voice_1' | 'voice_2' | 'voice_3' | 'voice_4';

export const DEFAULT_VOICE_COUNT = 4;

export type MusicalStatus = 'active' | 'inactive' | 'historical';

export interface ActiveMember {
  id: string;
  firstName: string;
  lastName: string;
  musicalCode: string | null;
  instruments: string | null;
  role: 'admin' | 'coordinator' | 'musician' | 'leader' | 'viewer';
  status: 'active' | 'invited' | 'suspended';
  musicalStatus?: MusicalStatus;
}

export const INSTRUMENT_ROLES: { id: InstrumentRole; name: string; shortName: string }[] = [
  { id: 'piano', name: 'Piano', shortName: 'Piano' },
  { id: 'drums', name: 'Batería', shortName: 'Batería' },
  { id: 'bass', name: 'Bajo', shortName: 'Bajo' },
  { id: 'electric_guitar', name: 'Guitarra eléctrica', shortName: 'G. eléctrica' },
  { id: 'acoustic_guitar', name: 'Guitarra acústica', shortName: 'G. acústica' },
];

export const SPECIAL_INSTRUMENT_ROLES: { id: SpecialInstrumentRole; name: string }[] = [
  { id: 'generic_guitar', name: 'Guitarra genérica' },
  { id: 'mandolin', name: 'Mandolina' },
  { id: 'saxophone', name: 'Saxofón' },
  { id: 'trombone', name: 'Trombón' },
];

export const MUSICAL_CAPABILITIES: { id: AnyMusicalCapability; name: string }[] = [
  ...INSTRUMENT_ROLES,
  ...SPECIAL_INSTRUMENT_ROLES,
  { id: 'vocals', name: 'Voces' },
];

export interface VoiceRoleItem {
  id: VoiceRole;
  index: number;
  label: string;
  isLead: boolean;
}

export function getVoiceRoles(count: number): VoiceRoleItem[] {
  const safeCount = Math.max(1, Math.min(4, count));
  return Array.from({ length: safeCount }, (_, i) => {
    const num = i + 1;
    return {
      id: `voice_${num}` as VoiceRole,
      index: num,
      label: `Voz ${num}`,
      isLead: i === 0,
    };
  });
}

export function computeMusicalCode(firstName: string, lastName: string, explicitCode?: string | null): string {
  if (explicitCode && explicitCode.trim().length > 0) {
    return explicitCode.trim();
  }
  const cleanFirst = (firstName || '').trim();
  const cleanLast = (lastName || '').trim();
  if (!cleanFirst && !cleanLast) return '—';

  const firstInitial = cleanFirst.charAt(0).toUpperCase();
  const lastInitial = cleanLast.charAt(0).toUpperCase();

  return `${firstInitial}${lastInitial}` || firstInitial || '—';
}

export function isHistoricalEvent(
  eventOrDate: Date | string | number | { startsAt?: Date | string | number | null; starts_at?: Date | string | number | null } | null | undefined,
  referenceDate: Date = new Date(),
): boolean {
  if (!eventOrDate) return false;
  if (typeof eventOrDate === 'object' && !(eventOrDate instanceof Date)) {
    const raw = eventOrDate.startsAt ?? eventOrDate.starts_at;
    return isHistoricalEvent(raw, referenceDate);
  }
  const date = eventOrDate instanceof Date ? eventOrDate : new Date(typeof eventOrDate === 'number' && eventOrDate < 1e11 ? eventOrDate * 1000 : eventOrDate);
  if (isNaN(date.getTime())) return false;
  return date.getTime() < referenceDate.getTime();
}

export type EventMusicalContext = {
  isHistoricalRecord?: boolean | null;
} | boolean | null | undefined;

export function canAssignMemberToEvent(
  member: { status?: string; musicalStatus?: MusicalStatus },
  eventContext?: EventMusicalContext,
  options?: { isAssigned?: boolean },
): boolean {
  if (options?.isAssigned) return true;
  if (member.status === 'suspended') return false;

  const musicalStatus = member.musicalStatus ?? 'active';
  if (musicalStatus === 'active') return true;
  if (musicalStatus === 'historical') {
    if (typeof eventContext === 'boolean') return eventContext;
    return Boolean(eventContext?.isHistoricalRecord);
  }
  return false;
}

export function isMusicalActive(member: { musicalStatus?: MusicalStatus; status?: string }): boolean {
  return (member.musicalStatus ?? 'active') === 'active' && member.status !== 'suspended';
}

export function memberDisplayName(member: { firstName: string; lastName: string; musicalCode?: string | null; musicalStatus?: MusicalStatus }): string {
  const code = computeMusicalCode(member.firstName, member.lastName, member.musicalCode);
  const tag = member.musicalStatus === 'historical' ? ' · Histórico' : member.musicalStatus === 'inactive' ? ' · Inactivo' : '';
  return `${member.firstName} ${member.lastName} · ${code}${tag}`;
}

export function hasCapability(member: { instruments: string | null | undefined }, capability: AnyMusicalCapability): boolean {
  return parseMusicalCapabilities(member.instruments).includes(capability);
}

export function parseMusicalCapabilities(value: string | null | undefined): AnyMusicalCapability[] {
  if (!value) return [];
  const known = new Set(MUSICAL_CAPABILITIES.map(capability => capability.id));
  const normalized = value.split(',').map(item => {
    const clean = item.trim().toLowerCase();
    return clean === 'voice' || clean === 'voz' || clean === 'voces' ? 'vocals' : clean;
  });
  return [...new Set(normalized.filter((item): item is AnyMusicalCapability => known.has(item as AnyMusicalCapability)))];
}

export function isMusicalMember(member: ActiveMember): boolean {
  if (member.instruments && member.instruments.trim().length > 0) return true;
  if (member.musicalCode && member.musicalCode.trim().length > 0) return true;
  return member.role === 'musician';
}

export function getEligibleMembersForInstrument(
  members: ActiveMember[],
  instrument: InstrumentRole,
  currentAssignedId?: string,
  eventContext?: EventMusicalContext,
): ActiveMember[] {
  return members.filter(m => {
    const isAssigned = Boolean(currentAssignedId && m.id === currentAssignedId);
    if (!canAssignMemberToEvent(m, eventContext, { isAssigned })) return false;
    return isAssigned || hasCapability(m, instrument);
  });
}

export function getEligibleMembersForVoice(
  members: ActiveMember[],
  currentAssignedId?: string,
  assignedVoiceUserIdsInSong?: (string | null | undefined)[],
  eventContext?: EventMusicalContext,
): ActiveMember[] {
  const otherAssignedSet = new Set(
    (assignedVoiceUserIdsInSong || [])
      .filter((id): id is string => Boolean(id && id !== currentAssignedId))
  );

  return members.filter(m => {
    const isAssigned = Boolean(currentAssignedId && m.id === currentAssignedId);
    if (otherAssignedSet.has(m.id)) return false;
    if (!canAssignMemberToEvent(m, eventContext, { isAssigned })) return false;
    return isAssigned || hasCapability(m, 'vocals');
  });
}
