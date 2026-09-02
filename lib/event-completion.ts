export const SONG_OUTCOME_STATUSES = ['pending', 'performed', 'skipped'] as const;

export type SongOutcomeStatus = typeof SONG_OUTCOME_STATUSES[number];
export type SongOutcomeRecord = { eventSongId: number; status: SongOutcomeStatus };

export function normalizeSongOutcomes(value: unknown, expectedIds: Set<number>) {
  if (!Array.isArray(value) || value.length > 100) {
    return { error: 'El resultado de las alabanzas no tiene un formato válido.' } as const;
  }

  const records: SongOutcomeRecord[] = [];
  const seen = new Set<number>();
  for (const item of value) {
    if (!isRecord(item)) return { error: 'Hay una alabanza con información inválida.' } as const;
    const eventSongId = Number(item.eventSongId);
    const status = String(item.status) as SongOutcomeStatus;
    if (!Number.isInteger(eventSongId) || eventSongId <= 0 || !expectedIds.has(eventSongId)) {
      return { error: 'La selección contiene una alabanza que no pertenece a esta actividad.' } as const;
    }
    if (!SONG_OUTCOME_STATUSES.includes(status)) return { error: 'Hay un resultado de alabanza no permitido.' } as const;
    if (seen.has(eventSongId)) return { error: 'Una alabanza aparece más de una vez.' } as const;
    seen.add(eventSongId);
    records.push({ eventSongId, status });
  }
  if (seen.size !== expectedIds.size) return { error: 'Debes confirmar el resultado de todas las alabanzas del programa.' } as const;
  return { records } as const;
}

export function canCompleteEvent(attendanceStatuses: string[], songStatuses: SongOutcomeStatus[]) {
  if (attendanceStatuses.length === 0 || attendanceStatuses.some(status => status === 'pending')) {
    return { ok: false, error: 'Confirma la asistencia de todo el equipo antes de finalizar.' } as const;
  }
  if (songStatuses.length === 0 || songStatuses.some(status => status === 'pending')) {
    return { ok: false, error: 'Confirma cuáles alabanzas se interpretaron antes de finalizar.' } as const;
  }
  return { ok: true } as const;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
