import { asc, eq, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { appMeta, auditLog, eventSections, eventSongs, ministryEvents } from '../../../../../db/schema';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

export async function POST(request:NextRequest, context:{params:Promise<{id:string}>}) {
  if (!sameOrigin(request)) return NextResponse.json({ error:'Origen no permitido.' }, { status:403 });
  const sourceId=parseId((await context.params).id);
  if (!sourceId) return NextResponse.json({ error:'Actividad no válida.' }, { status:404 });
  await ensureCatalogSchema();
  const access=await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error:'Debes iniciar sesión.' }, { status:401 });
  if (!access.canEdit||!access.member) return NextResponse.json({ error:'Tu rol no permite duplicar actividades.' }, { status:403 });
  let body:unknown;
  try { body=await request.json(); } catch { return NextResponse.json({ error:'No pudimos leer la nueva fecha.' }, { status:400 }); }
  if (!isRecord(body)) return NextResponse.json({ error:'La nueva fecha no es válida.' }, { status:422 });
  const startsAt=parseDate(body.startsAt),endsAt=body.endsAt?parseDate(body.endsAt):null;
  if(body.endsAt!=null&&body.endsAt!==''&&!endsAt) return NextResponse.json({error:'La fecha y hora de término no son válidas.'},{status:422});
  if (!startsAt||(endsAt&&endsAt<=startsAt)) return NextResponse.json({ error:'Selecciona una fecha y un horario válidos.' }, { status:422 });

  const db=getDb();
  const [source,sections,songs]=await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id,sourceId)).get(),
    db.select().from(eventSections).where(eq(eventSections.eventId,sourceId)).orderBy(asc(eventSections.position),asc(eventSections.id)).all(),
    db.select().from(eventSongs).where(eq(eventSongs.eventId,sourceId)).orderBy(asc(eventSongs.position),asc(eventSongs.id)).all(),
  ]);
  if (!source) return NextResponse.json({ error:'La actividad original no existe.' }, { status:404 });
  const now=new Date();
  // Capture the new ID before child inserts change last_insert_rowid().
  // This marker is created and removed within the same atomic D1 batch.
  const copyKey='event_duplicate_v1:'+crypto.randomUUID();
  const copyId=sql<number>`(SELECT CAST(value AS INTEGER) FROM app_meta WHERE key=${copyKey})`;
  const [copies]=await db.batch([
    db.insert(ministryEvents).values({
    kind:source.kind,title:source.title,startsAt,endsAt,allDay:source.allDay,location:source.location,status:'draft',notes:source.notes,inviteAll:source.inviteAll,createdBy:access.member.id,createdAt:now,
    }).returning({id:ministryEvents.id}),
    db.insert(appMeta).values({key:copyKey,value:sql`CAST(last_insert_rowid() AS TEXT)`}),
    ...sections.map(section=>db.insert(eventSections).values({eventId:copyId,kind:section.kind,title:section.title,startsAt:null,position:section.position})),
    ...songs.map(song=>db.insert(eventSongs).values({eventId:copyId,sectionId:null,songId:song.songId,targetEventId:null,notes:song.notes,position:song.position})),
    db.insert(auditLog).values({actorId:access.member.id,action:'ministry_event.duplicated',entityType:'ministry_event',entityId:sql`CAST(${copyId} AS TEXT)`,details:JSON.stringify({sourceId,title:source.title,startsAt:startsAt.toISOString()}),createdAt:now}),
    db.delete(appMeta).where(eq(appMeta.key,copyKey)),
  ]);
  const copy=copies[0];
  return NextResponse.json({id:copy.id,message:'Actividad duplicada como borrador.'},{status:201});
}

function parseId(value:string){const id=Number(value);return Number.isInteger(id)&&id>0?id:null;}
function parseDate(value:unknown){if(typeof value!=='string'||value.length>40)return null;const date=new Date(value);return Number.isNaN(date.getTime())?null:date;}
function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
