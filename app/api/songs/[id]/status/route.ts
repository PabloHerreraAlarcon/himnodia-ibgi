import { and, eq, isNull } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, songs } from '../../../../../db/schema';
import { getAccessContext } from '../../../../permissions';

type Action='publish'|'draft'|'archive'|'restore';

export async function POST(request:NextRequest,context:{params:Promise<{id:string}>}){
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)return NextResponse.json({error:'Origen no permitido.'},{status:403});
  const raw=(await context.params).id.replace(/^db-/,'');const id=Number(raw);
  if(!Number.isInteger(id)||id<=0)return NextResponse.json({error:'Himno no válido.'},{status:404});
  await ensureCatalogSchema();
  const access=await getAccessContext({request});
  if(!access.user)return NextResponse.json({error:'Debes iniciar sesión.'},{status:401});
  if(!access.canEdit)return NextResponse.json({error:'Tu rol no permite administrar himnos.'},{status:403});
  let body:{action?:Action;reason?:string};
  try{body=await request.json();}catch{return NextResponse.json({error:'No pudimos leer la acción.'},{status:400});}
  if(!body.action||!['publish','draft','archive','restore'].includes(body.action))return NextResponse.json({error:'Acción no válida.'},{status:422});
  const db=getDb();
  const hymn=await db.select().from(songs).where(and(eq(songs.id,id),isNull(songs.deletedAt))).get();
  if(!hymn)return NextResponse.json({error:'El himno no existe o está en la papelera.'},{status:404});
  const now=new Date(),actor=access.member!.id;
  let action:string,message:string;
  if(body.action==='publish'){
    if(hymn.archivedAt)return NextResponse.json({error:'Restaura el himno archivado antes de publicarlo.'},{status:409});
    if(hymn.published)return NextResponse.json({error:'El himno ya está publicado.'},{status:409});
    await db.update(songs).set({published:true,updatedAt:now,updatedBy:actor}).where(eq(songs.id,id)).run();
    action='song.published';message='Himno publicado en la biblioteca.';
  }else if(body.action==='draft'){
    if(hymn.archivedAt)return NextResponse.json({error:'Restaura el himno archivado antes de convertirlo en borrador.'},{status:409});
    if(!hymn.published)return NextResponse.json({error:'El himno ya es un borrador.'},{status:409});
    await db.update(songs).set({published:false,updatedAt:now,updatedBy:actor}).where(eq(songs.id,id)).run();
    action='song.returned_to_draft';message='El himno volvió a Borradores.';
  }else if(body.action==='archive'){
    if(hymn.archivedAt)return NextResponse.json({error:'El himno ya está archivado.'},{status:409});
    if(!hymn.published)return NextResponse.json({error:'Solo se pueden archivar himnos publicados.'},{status:409});
    const reason=clean(body.reason??'',300);
    await db.update(songs).set({published:false,archivedAt:now,archivedBy:actor,archiveReason:reason||null,updatedAt:now,updatedBy:actor}).where(eq(songs.id,id)).run();
    action='song.archived';message='Himno guardado en el archivo.';
  }else{
    if(!hymn.archivedAt)return NextResponse.json({error:'El himno no está archivado.'},{status:409});
    await db.update(songs).set({published:true,archivedAt:null,archivedBy:null,archiveReason:null,updatedAt:now,updatedBy:actor}).where(eq(songs.id,id)).run();
    action='song.archive_restored';message='Himno restaurado a la biblioteca.';
  }
  await db.insert(auditLog).values({actorId:actor,action,entityType:'song',entityId:String(id),details:JSON.stringify({title:hymn.title,reason:clean(body.reason??'',300)||undefined}),createdAt:now}).run();
  return NextResponse.json({message});
}

function clean(value:string,max:number){return value.trim().replace(/[\u0000-\u001F]/g,'').slice(0,max);}
