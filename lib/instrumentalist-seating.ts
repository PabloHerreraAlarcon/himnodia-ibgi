import {
  canAssignMemberToEvent,
  hasCapability,
  type ActiveMember,
  type AnyMusicalCapability,
  type EventMusicalContext,
} from './musical-members.ts';

export const SEATING_GROUPS = [
  { id: 'brass', label: 'Bronces', eventRole: 'brass', defaultSeats: 2, stageOrder: 1, rosterOrder: 3, capabilities: ['saxophone', 'trombone'], shareFill: { himnodia: '#dceff0', traditional: '#d8f0f2' } },
  // `other` is the existing generic event role reserved here for the guitar ensemble.
  { id: 'guitar', label: 'Guitarras', eventRole: 'other', defaultSeats: 4, stageOrder: 2, rosterOrder: 2, capabilities: ['generic_guitar'], shareFill: { himnodia: '#dce6f5', traditional: '#b9d2f7' } },
  { id: 'mandolin', label: 'Mandolinas', eventRole: 'mandolin', defaultSeats: 5, stageOrder: 3, rosterOrder: 1, capabilities: ['mandolin'], shareFill: { himnodia: '#f4dfdf', traditional: '#f6d3d3' } },
] as const satisfies readonly {
  id: string;
  label: string;
  eventRole: string;
  defaultSeats: number;
  stageOrder: number;
  rosterOrder: number;
  capabilities: readonly AnyMusicalCapability[];
  shareFill: { himnodia: string; traditional: string };
}[];

export const SEATING_STAGE_GROUPS = [...SEATING_GROUPS].sort((left, right) => left.stageOrder - right.stageOrder);
export const SEATING_ROSTER_GROUPS = [...SEATING_GROUPS].sort((left, right) => left.rosterOrder - right.rosterOrder);

export type SeatingGroup = typeof SEATING_GROUPS[number]['id'];
export type SeatingEventRole = typeof SEATING_GROUPS[number]['eventRole'];

export type SeatingAssignment = {
  userId: string;
  group: SeatingGroup;
  position: number;
};

export type SeatingSeatCounts = Record<SeatingGroup, number>;

export const SEATING_EVENT_ROLES = SEATING_GROUPS.map(group => group.eventRole) as SeatingEventRole[];

export const DEFAULT_SEATING_COUNTS = Object.fromEntries(
  SEATING_GROUPS.map(group => [group.id, group.defaultSeats]),
) as SeatingSeatCounts;

export function seatingLimitsFromMembers(
  members: Iterable<ActiveMember>,
  eventContext?: EventMusicalContext,
  options?: { isAssignedIds?: Set<string> },
): SeatingSeatCounts {
  const limits = Object.fromEntries(SEATING_GROUPS.map(group => [group.id, 0])) as SeatingSeatCounts;
  const includeAll = typeof eventContext === 'boolean' ? eventContext : false;
  const contextParam = typeof eventContext === 'boolean' ? undefined : eventContext;
  for (const member of members) {
    const isAssigned = Boolean(options?.isAssignedIds && options.isAssignedIds.has(member.id));
    if (!includeAll && !canAssignMemberToEvent(member, contextParam, { isAssigned })) {
      continue;
    }
    for (const group of memberSeatingGroups(member)) limits[group] += 1;
  }
  return limits;
}

export function seatingCountsFromAssignments(
  assignments: SeatingAssignment[],
  limits?: SeatingSeatCounts,
): SeatingSeatCounts {
  return Object.fromEntries(SEATING_GROUPS.map(group => {
    const positions = assignments
      .filter(item => item.group === group.id && item.position >= 0)
      .map(item => item.position);
    const count = Math.max(group.defaultSeats, positions.length > 0 ? Math.max(...positions) + 1 : 0);
    return [group.id, limits ? Math.min(count, limits[group.id]) : count];
  })) as SeatingSeatCounts;
}

export function clampSeatingCounts(
  counts: SeatingSeatCounts,
  limits: SeatingSeatCounts,
  assignments: SeatingAssignment[] = [],
): SeatingSeatCounts {
  return Object.fromEntries(SEATING_GROUPS.map(group => {
    const highestOccupiedPosition = assignments
      .filter(item => item.group === group.id && item.position >= 0)
      .reduce((highest, item) => Math.max(highest, item.position), -1);
    const minimum = limits[group.id] > 0 ? Math.max(1, highestOccupiedPosition + 1) : 0;
    return [group.id, Math.min(limits[group.id], Math.max(minimum, counts[group.id]))];
  })) as SeatingSeatCounts;
}

export function seatingRoleFromGroup(group: SeatingGroup): SeatingEventRole {
  return SEATING_GROUPS.find(item => item.id === group)!.eventRole;
}

export function seatingGroupFromRole(role: string): SeatingGroup | null {
  return SEATING_GROUPS.find(item => item.eventRole === role)?.id ?? null;
}

export function memberSeatingGroups(member: ActiveMember): SeatingGroup[] {
  return SEATING_GROUPS
    .filter(group => group.capabilities.some(capability => hasCapability(member, capability)))
    .map(group => group.id);
}

export function memberCanSeatInGroup(member: ActiveMember, group: SeatingGroup): boolean {
  return memberSeatingGroups(member).includes(group);
}

export function validateSeatingAssignments(
  values: unknown[],
  members: Map<string, ActiveMember>,
  eventContext?: EventMusicalContext,
) {
  const assignments: { userId: string; role: SeatingEventRole; position: number }[] = [];
  const seenMembers = new Set<string>();
  const seenPositions = new Set<string>();
  const limits = seatingLimitsFromMembers(members.values(), eventContext ?? true);

  for (const value of values) {
    if (!isRecord(value) || !SEATING_GROUPS.some(item => item.id === value.group)) {
      return { error: 'Hay un grupo de instrumentistas no válido.' } as const;
    }
    const group = value.group as SeatingGroup;
    const userId = typeof value.userId === 'string' ? value.userId.trim().slice(0, 160) : '';
    const position = Number(value.position);
    if (!userId || !Number.isInteger(position) || position < 0 || position > 99) {
      return { error: 'Hay una ubicación de instrumentista no válida.' } as const;
    }
    if (position >= limits[group]) {
      return { error: 'Un puesto supera la cantidad de integrantes disponibles para ese grupo.' } as const;
    }
    if (seenMembers.has(userId)) {
      return { error: 'Un instrumentista no puede ocupar dos lugares en la distribución.' } as const;
    }
    const member = members.get(userId);
    if (!member || !canAssignMemberToEvent(member, eventContext, { isAssigned: true }) || !memberCanSeatInGroup(member, group)) {
      return { error: 'Un instrumentista no pertenece al grupo seleccionado.' } as const;
    }
    const positionKey = `${group}:${position}`;
    if (position >= 0 && seenPositions.has(positionKey)) {
      return { error: 'Dos instrumentistas no pueden ocupar el mismo puesto.' } as const;
    }
    seenMembers.add(userId);
    if (position >= 0) seenPositions.add(positionKey);
    assignments.push({ userId, role: seatingRoleFromGroup(group), position });
  }

  return { assignments } as const;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
