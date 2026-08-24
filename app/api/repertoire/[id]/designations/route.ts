import { eq, inArray } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventAssignments, eventSongAssignments, eventSongSettings, eventSongs, ministryEvents } from '../../../../../db/schema';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

export const dynamic = 'force-dynamic';

interface BaseAssignmentInput {
  role: 'piano' | 'drums' | 'bass' | 'electric_guitar' | 'acoustic_guitar';
  userId: string;
}

interface SongDesignationInput {
  eventSongId: number;
  voiceCount: number;
  overrideInstruments: boolean;
  voices?: Record<string, string>; // e.g. { voice_1: "user_id", voice_2: "user_id" }
  instruments?: Record<string, string>; // e.g. { piano: "user_id", ... }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();

  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar designaciones.' }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'No pudimos leer los datos de la designación.' }, { status: 400 });
  }

  if (!isRecord(body)) {
    return NextResponse.json({ error: 'Formato de datos no válido.' }, { status: 422 });
  }

  const assignmentMode = body.assignmentMode === 'song' ? 'song' : 'fixed';
  const baseAssignments = Array.isArray(body.baseAssignments) ? (body.baseAssignments as BaseAssignmentInput[]) : [];
  const songDesignations = Array.isArray(body.songDesignations) ? (body.songDesignations as SongDesignationInput[]) : [];

  const db = getDb();
  const event = await db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });

  // Verify event songs belong to this event
  const currentEventSongs = await db.select({ id: eventSongs.id }).from(eventSongs).where(eq(eventSongs.eventId, id)).all();
  const validEventSongIds = new Set(currentEventSongs.map(s => s.id));

  const now = new Date();

  // 1. Update event assignment mode
  await db.update(ministryEvents)
    .set({
      assignmentMode,
      updatedAt: now,
      updatedBy: access.member.id,
    })
    .where(eq(ministryEvents.id, id))
    .run();

  // 2. Update base assignments in event_assignments
  await db.delete(eventAssignments).where(eq(eventAssignments.eventId, id)).run();

  const validRoles = new Set(['piano', 'drums', 'bass', 'electric_guitar', 'acoustic_guitar', 'vocals', 'brass', 'mandolin', 'other']);
  const baseInserts = baseAssignments
    .filter(a => a && typeof a.userId === 'string' && a.userId.trim() && validRoles.has(a.role))
    .map((a, index) => ({
      eventId: id,
      userId: a.userId.trim(),
      role: a.role as 'piano' | 'drums' | 'bass' | 'electric_guitar' | 'acoustic_guitar',
      position: index,
    }));

  if (baseInserts.length > 0) {
    for (const insert of baseInserts) {
      await db.insert(eventAssignments).values(insert).onConflictDoUpdate({
        target: [eventAssignments.eventId, eventAssignments.userId, eventAssignments.role],
        set: { position: insert.position },
      }).run();
    }
  }

  // 3. Update song-level settings and assignments
  const currentSongIds = Array.from(validEventSongIds);
  if (currentSongIds.length > 0) {
    await db.delete(eventSongAssignments).where(inArray(eventSongAssignments.eventSongId, currentSongIds)).run();
  }

  const isVoiceRole = (role: string) => /^voice_([1-9]|1[0-2])$/.test(role);
  const validInstrumentRoles = new Set(['piano', 'drums', 'bass', 'electric_guitar', 'acoustic_guitar']);

  for (const designation of songDesignations) {
    if (!validEventSongIds.has(designation.eventSongId)) continue;

    const voiceCount = Math.min(12, Math.max(1, Number(designation.voiceCount) || 4));
    const overrideInstruments = Boolean(designation.overrideInstruments);

    await db.insert(eventSongSettings).values({
      eventSongId: designation.eventSongId,
      voiceCount,
      overrideInstruments,
    }).onConflictDoUpdate({
      target: [eventSongSettings.eventSongId],
      set: {
        voiceCount,
        overrideInstruments,
      },
    }).run();

    // Insert voice assignments (with duplicate prevention in the same song)
    if (designation.voices && typeof designation.voices === 'object') {
      let voicePos = 0;
      const seenUserIdsInSong = new Set<string>();

      const sortedVoiceEntries = Object.entries(designation.voices)
        .filter(([role]) => isVoiceRole(role))
        .sort(([a], [b]) => Number(a.replace('voice_', '')) - Number(b.replace('voice_', '')));

      for (const [role, userId] of sortedVoiceEntries) {
        if (typeof userId === 'string' && userId.trim()) {
          const cleanUid = userId.trim();
          const roleIndex = Number(role.replace('voice_', ''));
          if (roleIndex <= voiceCount && !seenUserIdsInSong.has(cleanUid)) {
            seenUserIdsInSong.add(cleanUid);
            await db.insert(eventSongAssignments).values({
              eventSongId: designation.eventSongId,
              role,
              userId: cleanUid,
              position: voicePos++,
            }).onConflictDoUpdate({
              target: [eventSongAssignments.eventSongId, eventSongAssignments.role],
              set: { userId: cleanUid, position: voicePos },
            }).run();
          }
        }
      }
    }

    // Insert instrument exception assignments if overrideInstruments is enabled or mode is per-song
    if (overrideInstruments || assignmentMode === 'song') {
      if (designation.instruments && typeof designation.instruments === 'object') {
        let instPos = 0;
        for (const [role, userId] of Object.entries(designation.instruments)) {
          if (validInstrumentRoles.has(role) && typeof userId === 'string' && userId.trim()) {
            await db.insert(eventSongAssignments).values({
              eventSongId: designation.eventSongId,
              role: role as 'piano' | 'drums' | 'bass' | 'electric_guitar' | 'acoustic_guitar',
              userId: userId.trim(),
              position: instPos++,
            }).onConflictDoUpdate({
              target: [eventSongAssignments.eventSongId, eventSongAssignments.role],
              set: { userId: userId.trim(), position: instPos },
            }).run();
          }
        }
      }
    }
  }

  // Audit log
  await db.insert(auditLog).values({
    actorId: access.member.id,
    action: 'ministry_event.designations_updated',
    entityType: 'ministry_event',
    entityId: String(id),
    details: JSON.stringify({
      title: event.title,
      assignmentMode,
      baseAssignmentsCount: baseInserts.length,
      songDesignationsCount: songDesignations.length,
    }),
    createdAt: now,
  }).run();

  return NextResponse.json({ message: 'Designación guardada correctamente.' });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
