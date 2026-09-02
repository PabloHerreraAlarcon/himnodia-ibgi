export const ATTENDANCE_STATUSES = ['pending', 'present', 'late', 'absent', 'excused'] as const;

export type AttendanceStatus = typeof ATTENDANCE_STATUSES[number];
export type AttendanceInput = { userId: string; status: AttendanceStatus };

const statusSet = new Set<string>(ATTENDANCE_STATUSES);

export function normalizeAttendanceRecords(
  value: unknown,
  requiredUserIds: Set<string>,
  allowedUserIds: Set<string> = requiredUserIds,
): { records: AttendanceInput[] } | { error: string } {
  if (!Array.isArray(value)) return { error: 'La asistencia no tiene un formato válido.' };
  if (value.length > 200) return { error: 'La lista de asistencia supera el límite permitido.' };

  const records: AttendanceInput[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (!isRecord(item)) return { error: 'Hay una fila de asistencia no válida.' };
    const userId = typeof item.userId === 'string' ? item.userId.trim() : '';
    const status = typeof item.status === 'string' ? item.status : '';
    if (!userId || !allowedUserIds.has(userId)) return { error: 'La asistencia incluye un integrante no válido.' };
    if (!statusSet.has(status)) return { error: 'La asistencia incluye un estado no válido.' };
    if (seen.has(userId)) return { error: 'Un integrante aparece más de una vez en la asistencia.' };
    seen.add(userId);
    records.push({ userId, status: status as AttendanceStatus });
  }

  for (const userId of requiredUserIds) {
    if (!seen.has(userId)) return { error: 'La asistencia debe incluir a todo el equipo musical activo.' };
  }
  return { records };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
