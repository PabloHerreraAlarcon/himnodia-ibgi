import { asc, eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents } from '../../../../../db/schema';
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
  if (!startsAt||(endsAt&&endsAt<=startsAt)) return NextResponse.json({ error:'Selecciona una fecha y un horario válidos.' }, { status:422 });

  const db=getDb();
  const [source,sections,songs]=await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id,sourceId)).get(),
    db.select().from(eventSections).where(eq(eventSections.eventId,sourceId)).orderBy(asc(eventSections.position),asc(eventSections.id)).all(),
    db.select().from(eventSongs).where(eq(eventSongs.eventId,sourceId)).orderBy(asc(eventSongs.position),asc(eventSongs.id)).all(),
  ]);
  if (!source) return NextResponse.json({ error:'La actividad original no existe.' }, { status:404 });
  const now=new Date();
  const copy=await db.insert(ministryEvents).values({
    kind:source.kind,title:source.title,startsAt,endsAt,allDay:source.allDay,location:source.location,status:'draft',notes:source.notes,inviteAll:source.inviteAll,createdBy:access.member.id,createdAt:now,
  }).returning({id:ministryEvents.id}).get();
  const inserts=[
    ...sections.map(section=>db.insert(eventSections).values({eventId:copy.id,kind:section.kind,title:section.title,startsAt:null,position:section.position})),
    ...songs.map(song=>db.insert(eventSongs).values({eventId:copy.id,sectionId:null,songId:song.songId,targetEventId:null,notes:song.notes,position:song.position})),
  ];
  if (inserts.length) await db.batch(inserts as [typeof inserts[number],...Array<typeof inserts[number]>]);
  await db.insert(auditLog).values({actorId:access.member.id,action:'ministry_event.duplicated',entityType:'ministry_event',entityId:String(copy.id),details:JSON.stringify({sourceId,title:source.title,startsAt:startsAt.toISOString()}),createdAt:now}).run();
  return NextResponse.json({id:copy.id,message:'Actividad duplicada como borrador.'},{status:201});
}

function parseId(value:string){const id=Number(value);return Number.isInteger(id)&&id>0?id:null;}
function parseDate(value:unknown){if(typeof value!=='string'||value.length>40)return null;const date=new Date(value);return Number.isNaN(date.getTime())?null:date;}
function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
