import { eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents } from '../../../../../db/schema';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

type OrderedItem = { type:'section'|'song'; id:number };

export async function PATCH(request:NextRequest, context:{params:Promise<{id:string}>}) {
  if (!sameOrigin(request)) return NextResponse.json({ error:'Origen no permitido.' }, { status:403 });
  const eventId=parseId((await context.params).id);
  if (!eventId) return NextResponse.json({ error:'Actividad no válida.' }, { status:404 });
  await ensureCatalogSchema();
  const access=await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error:'Debes iniciar sesión.' }, { status:401 });
  if (!access.canEdit||!access.member) return NextResponse.json({ error:'Tu rol no permite ordenar actividades.' }, { status:403 });

  let body:unknown;
  try { body=await request.json(); } catch { return NextResponse.json({ error:'No pudimos leer el nuevo orden.' }, { status:400 }); }
  if (!isRecord(body)||!Array.isArray(body.items)||body.items.length>100) return NextResponse.json({ error:'El orden no es válido.' }, { status:422 });
  const items:OrderedItem[]=[];
  for (const value of body.items) {
    if (!isRecord(value)||!['section','song'].includes(String(value.type))) return NextResponse.json({ error:'El orden contiene un elemento no válido.' }, { status:422 });
    const id=Number(value.id);
    if (!Number.isInteger(id)||id<=0) return NextResponse.json({ error:'El orden contiene un elemento no válido.' }, { status:422 });
    items.push({ type:value.type as OrderedItem['type'], id });
  }

  const db=getDb();
  const [event,sections,songs]=await Promise.all([
    db.select({id:ministryEvents.id}).from(ministryEvents).where(eq(ministryEvents.id,eventId)).get(),
    db.select({id:eventSections.id}).from(eventSections).where(eq(eventSections.eventId,eventId)).all(),
    db.select({id:eventSongs.id}).from(eventSongs).where(eq(eventSongs.eventId,eventId)).all(),
  ]);
  if (!event) return NextResponse.json({ error:'La actividad no existe.' }, { status:404 });
  const expected=new Set([...sections.map(item=>`section:${item.id}`),...songs.map(item=>`song:${item.id}`)]);
  const received=new Set(items.map(item=>`${item.type}:${item.id}`));
  if (items.length!==expected.size||received.size!==expected.size||[...received].some(key=>!expected.has(key))) {
    return NextResponse.json({ error:'El programa cambió mientras lo ordenabas. Recarga la actividad e inténtalo nuevamente.' }, { status:409 });
  }
  if (items.length) {
    const statements=items.map((item,position)=>item.type==='section'
      ?db.update(eventSections).set({position}).where(eq(eventSections.id,item.id))
      :db.update(eventSongs).set({position}).where(eq(eventSongs.id,item.id)));
    await db.batch(statements as [typeof statements[number], ...Array<typeof statements[number]>]);
  }
  await db.insert(auditLog).values({
    actorId:access.member.id,
    action:'ministry_event.program_reordered',
    entityType:'ministry_event',
    entityId:String(eventId),
    details:JSON.stringify({items:items.map(item=>`${item.type}:${item.id}`)}),
    createdAt:new Date(),
  }).run();
  return NextResponse.json({ message:'Orden actualizado.' });
}

function parseId(value:string){const id=Number(value);return Number.isInteger(id)&&id>0?id:null;}
function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
