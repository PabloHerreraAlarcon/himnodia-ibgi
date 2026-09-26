import { canAssignMemberToEvent, hasCapability, type ActiveMember, type EventMusicalContext, type InstrumentRole } from './musical-members.ts';

export const DESIGNATION_INSTRUMENT_ROLES: InstrumentRole[] = [
  'piano',
  'drums',
  'bass',
  'electric_guitar',
  'acoustic_guitar',
];

const instrumentRoleSet = new Set<string>(DESIGNATION_INSTRUMENT_ROLES);

export type ValidatedSongDesignation = {
  eventSongId: number;
  voiceCount: number;
  overrideInstruments: boolean;
  voices: { role: `voice_${1 | 2 | 3 | 4}`; userId: string; position: number }[];
  instruments: { role: InstrumentRole; userId: string; position: number }[];
};

export function validateBaseAssignments(
  values: unknown[],
  members: Map<string, ActiveMember>,
  eventContext?: EventMusicalContext,
) {
  const assignments: { userId: string; role: InstrumentRole; position: number }[] = [];
  const seenRoles = new Set<string>();
  const seenMembers = new Set<string>();
  for (const value of values) {
    if (!isRecord(value) || !instrumentRoleSet.has(String(value.role))) {
      return { error: 'Hay un instrumento base no válido.' } as const;
    }
    const role = value.role as InstrumentRole;
    if (typeof value.userId !== 'string') return { error: 'La asignación base está incompleta o no es válida.' } as const;
    const userId = cleanUserId(value.userId);
    if (!userId) continue;
    if (seenRoles.has(role)) return { error: `El puesto ${role} está repetido.` } as const;
    if (seenMembers.has(userId)) return { error: 'Una persona no puede ocupar dos instrumentos al mismo tiempo.' } as const;
    const member = members.get(userId);
    if (!member || !canAssignMemberToEvent(member, eventContext, { isAssigned: true }) || !hasCapability(member, role)) {
      return { error: 'Uno de los integrantes no tiene la capacidad musical requerida o no está disponible para esta actividad.' } as const;
    }
    seenRoles.add(role);
    seenMembers.add(userId);
    assignments.push({ userId, role, position: assignments.length });
  }
  return { assignments } as const;
}

export function validateSongDesignations(
  values: unknown[],
  eventSongIds: Set<number>,
  members: Map<string, ActiveMember>,
  assignmentMode: 'fixed' | 'song',
  eventContext?: EventMusicalContext,
) {
  const designations: ValidatedSongDesignation[] = [];
  const seenSongs = new Set<number>();
  for (const value of values) {
    if (!isRecord(value) || !Number.isInteger(value.eventSongId) || !eventSongIds.has(Number(value.eventSongId))) {
      return { error: 'Una de las alabanzas no pertenece a esta actividad.' } as const;
    }
    const eventSongId = Number(value.eventSongId);
    if (seenSongs.has(eventSongId)) return { error: 'Una alabanza aparece más de una vez.' } as const;
    const voiceCount = Number(value.voiceCount);
    if (!Number.isInteger(voiceCount) || voiceCount < 1 || voiceCount > 4) {
      return { error: 'Cada alabanza debe tener entre 1 y 4 voces.' } as const;
    }
    if (typeof value.overrideInstruments !== 'boolean' || !isRecord(value.voices) || !isRecord(value.instruments)) {
      return { error: 'La designación está incompleta: incluye voces, instrumentos y su modo explícitamente.' } as const;
    }
    if (Object.entries(value.voices).some(([role, userId]) => !/^voice_[1-4]$/.test(role) || typeof userId !== 'string')
        || Object.entries(value.instruments).some(([role, userId]) => !instrumentRoleSet.has(role) || typeof userId !== 'string')) {
      return { error: 'Los puestos o integrantes de la designación no son válidos.' } as const;
    }
    const overrideInstruments = value.overrideInstruments;
    const voicesValue = value.voices;
    const voices: ValidatedSongDesignation['voices'] = [];
    const seenVoiceUsers = new Set<string>();
    for (let index = 1; index <= voiceCount; index += 1) {
      const role = `voice_${index}` as ValidatedSongDesignation['voices'][number]['role'];
      const userId = cleanUserId(voicesValue[role]);
      if (!userId) continue;
      const member = members.get(userId);
      if (!member || !canAssignMemberToEvent(member, eventContext, { isAssigned: true }) || !hasCapability(member, 'vocals')) {
        return { error: 'Una voz seleccionada no está habilitada para cantar o no está disponible para esta actividad.' } as const;
      }
      if (seenVoiceUsers.has(userId)) return { error: 'Una persona no puede ocupar dos voces en la misma alabanza.' } as const;
      seenVoiceUsers.add(userId);
      voices.push({ role, userId, position: voices.length });
    }

    const instruments: ValidatedSongDesignation['instruments'] = [];
    const seenInstrumentUsers = new Set<string>();
    if (overrideInstruments || assignmentMode === 'song') {
      const instrumentsValue = value.instruments;
      for (const role of DESIGNATION_INSTRUMENT_ROLES) {
        const userId = cleanUserId(instrumentsValue[role]);
        if (!userId) continue;
        if (seenInstrumentUsers.has(userId)) return { error: 'Una persona no puede ocupar dos instrumentos en la misma alabanza.' } as const;
        const member = members.get(userId);
        if (!member || !canAssignMemberToEvent(member, eventContext, { isAssigned: true }) || !hasCapability(member, role)) {
          return { error: 'Un instrumentista seleccionado no tiene la capacidad requerida o no está disponible para esta actividad.' } as const;
        }
        seenInstrumentUsers.add(userId);
        instruments.push({ role, userId, position: instruments.length });
      }
    }

    seenSongs.add(eventSongId);
    designations.push({ eventSongId, voiceCount, overrideInstruments, voices, instruments });
  }
  if (seenSongs.size !== eventSongIds.size) {
    return { error: 'Faltan alabanzas en la designación. Recarga la página antes de guardar.' } as const;
  }
  return { designations } as const;
}

function cleanUserId(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 160) : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
