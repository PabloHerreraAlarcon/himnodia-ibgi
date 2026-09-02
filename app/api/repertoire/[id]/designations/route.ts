import { and, eq, inArray, ne } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { auditLog, eventAssignments, eventSongAssignments, eventSongSettings, eventSongs, ministryEvents, users } from '../../../../../db/schema';
import {
  DESIGNATION_INSTRUMENT_ROLES,
  validateBaseAssignments,
  validateSongDesignations,
} from '../../../../../lib/designations-validation';
import { type ActiveMember } from '../../../../../lib/musical-members';
import {
  SEATING_EVENT_ROLES,
  validateSeatingAssignments,
} from '../../../../../lib/instrumentalist-seating';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';
import { designationRevision } from '../../../../../lib/designation-revision';

export const dynamic = 'force-dynamic';

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar designaciones.' }, { status: 403 });

  const body = await safeJson(request);
  if (!body) return NextResponse.json({ error: 'Formato de datos no válido.' }, { status: 422 });
  if (body.assignmentMode !== 'fixed' && body.assignmentMode !== 'song') {
    return NextResponse.json({ error: 'El modo de asignación no es válido.' }, { status: 422 });
  }
  if (!Array.isArray(body.baseAssignments) || !Array.isArray(body.songDesignations)) {
    return NextResponse.json({ error: 'La designación está incompleta.' }, { status: 422 });
  }

  const assignmentMode = body.assignmentMode;
  const db = getDb();
  const [event, currentEventSongs, currentEventAssignments, activeUserRows] = await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get(),
    db.select({ id: eventSongs.id }).from(eventSongs).where(eq(eventSongs.eventId, id)).all(),
    db.select().from(eventAssignments).where(eq(eventAssignments.eventId, id)).all(),
    db.select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      musicalCode: users.musicalCode,
      instruments: users.instruments,
      role: users.role,
      status: users.status,
      musicalStatus: users.musicalStatus,
    }).from(users).where(ne(users.status, 'suspended')).all(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });

  const currentSongIds = currentEventSongs.map(song => song.id);
  const [currentSongAssignments, currentSongSettings] = currentSongIds.length > 0
    ? await Promise.all([
      db.select().from(eventSongAssignments).where(inArray(eventSongAssignments.eventSongId, currentSongIds)).all(),
      db.select().from(eventSongSettings).where(inArray(eventSongSettings.eventSongId, currentSongIds)).all(),
    ])
    : [[], []];
  const currentRevision = designationRevision({
    assignmentMode: event.assignmentMode || 'fixed',
    eventAssignments: currentEventAssignments,
    songAssignments: currentSongAssignments,
    songSettings: currentSongSettings,
  });
  if (body.designationRevision !== currentRevision) {
    return NextResponse.json({ error: 'Las designaciones cambiaron desde que abriste esta página. Recarga para conservar la versión más reciente.' }, { status: 409 });
  }

  const activeMembers = new Map(activeUserRows.map(member => [member.id, member as ActiveMember]));
  const eventContext = { isHistoricalRecord: event.isHistoricalRecord };
  const baseResult = validateBaseAssignments(body.baseAssignments, activeMembers, eventContext);
  if ('error' in baseResult) return NextResponse.json({ error: baseResult.error }, { status: 422 });

  const validEventSongIds = new Set(currentEventSongs.map(song => song.id));
  const songResult = validateSongDesignations(body.songDesignations, validEventSongIds, activeMembers, assignmentMode, eventContext);
  if ('error' in songResult) return NextResponse.json({ error: songResult.error }, { status: 422 });
  const seatingResult = Array.isArray(body.seatingAssignments)
    ? validateSeatingAssignments(body.seatingAssignments, activeMembers, eventContext)
    : null;
  if (seatingResult && 'error' in seatingResult) {
    return NextResponse.json({ error: seatingResult.error }, { status: 422 });
  }

  const now = new Date();
  const operations: BatchItem<'sqlite'>[] = [
    db.update(ministryEvents).set({ assignmentMode, updatedAt: now, updatedBy: access.member.id }).where(eq(ministryEvents.id, id)),
    db.delete(eventAssignments).where(and(eq(eventAssignments.eventId, id), inArray(eventAssignments.role, DESIGNATION_INSTRUMENT_ROLES))),
  ];

  if (baseResult.assignments.length > 0) {
    operations.push(db.insert(eventAssignments).values(
      baseResult.assignments.map(assignment => ({ eventId: id, ...assignment })),
    ));
  }

  if (seatingResult && 'assignments' in seatingResult) {
    operations.push(
      db.delete(eventAssignments).where(and(eq(eventAssignments.eventId, id), inArray(eventAssignments.role, SEATING_EVENT_ROLES))),
    );
    if (seatingResult.assignments.length > 0) {
      operations.push(db.insert(eventAssignments).values(
        seatingResult.assignments.map(assignment => ({ eventId: id, ...assignment })),
      ));
    }
  }

  if (currentSongIds.length > 0) {
    operations.push(db.delete(eventSongAssignments).where(inArray(eventSongAssignments.eventSongId, currentSongIds)));
    operations.push(db.delete(eventSongSettings).where(inArray(eventSongSettings.eventSongId, currentSongIds)));
  }

  const settingsToInsert: (typeof eventSongSettings.$inferInsert)[] = [];
  const assignmentsToInsert: (typeof eventSongAssignments.$inferInsert)[] = [];
  for (const designation of songResult.designations) {
    settingsToInsert.push({
      eventSongId: designation.eventSongId,
      voiceCount: designation.voiceCount,
      overrideInstruments: designation.overrideInstruments,
    });
    for (const voice of designation.voices) {
      assignmentsToInsert.push({ eventSongId: designation.eventSongId, ...voice });
    }
    for (const instrument of designation.instruments) {
      assignmentsToInsert.push({ eventSongId: designation.eventSongId, ...instrument });
    }
  }
  for (const chunk of chunkValues(settingsToInsert, 25)) {
    operations.push(db.insert(eventSongSettings).values(chunk));
  }
  for (const chunk of chunkValues(assignmentsToInsert, 20)) {
    operations.push(db.insert(eventSongAssignments).values(chunk));
  }

  operations.push(db.insert(auditLog).values({
    actorId: access.member.id,
    action: 'ministry_event.designations_updated',
    entityType: 'ministry_event',
    entityId: String(id),
    details: JSON.stringify({
      title: event.title,
      assignmentMode,
      baseAssignmentsCount: baseResult.assignments.length,
      songDesignationsCount: songResult.designations.length,
      seatingAssignmentsCount: seatingResult && 'assignments' in seatingResult ? seatingResult.assignments.length : undefined,
    }),
    createdAt: now,
  }));

  await db.batch(operations as [typeof operations[number], ...typeof operations[number][]]);
  return NextResponse.json({ message: 'Designación guardada correctamente.' });
}

async function safeJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function chunkValues<T>(values: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < values.length; index += size) chunks.push(values.slice(index, index + size));
  return chunks;
}
