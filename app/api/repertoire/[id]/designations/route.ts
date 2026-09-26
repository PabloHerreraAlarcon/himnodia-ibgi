import { eq, inArray, ne } from 'drizzle-orm';
import { env } from 'cloudflare:workers';
import { saveDesignations } from '../../../../../lib/save-designations';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { eventAssignments, eventSongAssignments, eventSongSettings, eventSongs, ministryEvents, users } from '../../../../../db/schema';
import {
  validateBaseAssignments,
  validateSongDesignations,
} from '../../../../../lib/designations-validation';
import { type ActiveMember } from '../../../../../lib/musical-members';
import {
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
  if (typeof body.designationRevision !== 'string' || !body.designationRevision) {
    return NextResponse.json({ error: 'La revisión de la designación no es válida.' }, { status: 422 });
  }
  if (body.seatingAssignments !== undefined && body.seatingAssignments !== null && !Array.isArray(body.seatingAssignments)) {
    return NextResponse.json({ error: 'La distribución de instrumentistas no es válida.' }, { status: 422 });
  }

  const assignmentMode = body.assignmentMode;
  // Read the token BEFORE the state used by the revision check. A competing
  // save during any subsequent read must invalidate this entire write.
  let writeState: { designation_write_token: string } | null;
  try {
    writeState = await env.DB.prepare('SELECT designation_write_token FROM ministry_events WHERE id=?')
      .bind(id).first<{ designation_write_token: string }>();
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (!message.includes('no such column') || !message.includes('designation_write_token')) throw error;
    return NextResponse.json({ error: 'El guardado seguro requiere completar la actualización de la base de datos. No se modificaron las designaciones.' }, { status: 503 });
  }
  if (!writeState) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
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
    return NextResponse.json({ error: 'Las designaciones cambiaron desde que abriste esta página. Tus selecciones siguen en pantalla. Antes de recargar, anótalas o compáralas con la actividad actual en otra pestaña; recargar descartará los cambios sin guardar.' }, { status: 409 });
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

  const saved = await saveDesignations(env.DB, {
    eventId: id, expectedToken: writeState.designation_write_token, token: crypto.randomUUID(),
    actor: access.member.id, now: Math.floor(Date.now()/1000), assignmentMode,
    expectedSongIds: currentSongIds,
    base: baseResult.assignments,
    seating: seatingResult && 'assignments' in seatingResult ? seatingResult.assignments : null,
    settings: songResult.designations.map(row => ({
      eventSongId: row.eventSongId, voiceCount: row.voiceCount, overrideInstruments: row.overrideInstruments,
    })),
    assignments: songResult.designations.flatMap(row =>
      [...row.voices,...row.instruments].map(assignment => ({eventSongId: row.eventSongId,...assignment}))),
    auditDetails: JSON.stringify({
      title: event.title, assignmentMode, baseAssignmentsCount: baseResult.assignments.length,
      songDesignationsCount: songResult.designations.length,
      seatingAssignmentsCount: seatingResult && 'assignments' in seatingResult ? seatingResult.assignments.length : undefined,
    }),
  });
  if (!saved) return NextResponse.json({ error: 'Otra sesión cambió las designaciones o el programa mientras guardabas. Tus selecciones siguen en pantalla. Antes de recargar, anótalas o compáralas con la actividad actual en otra pestaña; recargar descartará los cambios sin guardar.' }, { status: 409 });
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
