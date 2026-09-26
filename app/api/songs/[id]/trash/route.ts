import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, songs } from '../../../../../db/schema';
import { getAccessContext } from '../../../../permissions';
import { sameOrigin } from '../../../../auth/server';

export async function POST(request:Request,context:{params:Promise<{id:string}>}){
  return changeTrashState(request,context,true);
}
export async function DELETE(request:Request,context:{params:Promise<{id:string}>}){
  return changeTrashState(request,context,false);
}
async function changeTrashState(request:Request,context:{params:Promise<{id:string}>},trash:boolean){
  if(!sameOrigin(request))return NextResponse.json({error:'Origen no permitido.'},{status:403});
  if(trash&&request.headers.get('x-confirm-delete')!=='BORRAR')return NextResponse.json({error:'Escribe BORRAR para confirmar el envío a la papelera.'},{status:422});
  const raw=(await context.params).id.replace(/^db-/,'');const id=Number(raw);if(!Number.isInteger(id)||id<=0)return NextResponse.json({error:'Himno no válido.'},{status:404});
  await ensureCatalogSchema();const access=await getAccessContext({ request: request as NextRequest });if(!access.user)return NextResponse.json({error:'Debes iniciar sesión.'},{status:401});if(!access.canEdit)return NextResponse.json({error:'Tu rol no permite administrar himnos.'},{status:403});
  const db=getDb();const hymn=await db.select({title:songs.title}).from(songs).where(and(eq(songs.id,id),trash?isNull(songs.deletedAt):isNotNull(songs.deletedAt))).get();if(!hymn)return NextResponse.json({error:trash?'El himno no existe o ya está en la papelera.':'El himno no está en la papelera.'},{status:404});
  const now=new Date();await db.update(songs).set(trash?{deletedAt:now,deletedBy:access.member!.id}:{deletedAt:null,deletedBy:null,updatedAt:now,updatedBy:access.member!.id}).where(eq(songs.id,id)).run();
  await db.insert(auditLog).values({actorId:access.member!.id,action:trash?'song.trashed':'song.restored',entityType:'song',entityId:String(id),details:JSON.stringify({title:hymn.title}),createdAt:now}).run();
  return NextResponse.json({message:trash?'Himno enviado a la papelera.':'Himno restaurado.'});
}
