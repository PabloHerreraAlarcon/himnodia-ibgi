import { and, asc, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { songs } from '../../../db/schema';
import { getAccessContext } from '../../permissions';

export const dynamic='force-dynamic';

export async function GET(request:NextRequest){
  await ensureCatalogSchema();
  const access=await getAccessContext({request});
  if(!access.user)return NextResponse.json({error:'Debes iniciar sesión.'},{status:401});
  if(!access.canEdit)return NextResponse.json({error:'Tu rol no permite administrar el repertorio.'},{status:403});
  const state=request.nextUrl.searchParams.get('state');
  if(state!=='draft'&&state!=='archived')return NextResponse.json({error:'Estado no válido.'},{status:422});
  const condition=state==='draft'
    ?and(eq(songs.published,false),isNull(songs.archivedAt),isNull(songs.deletedAt))
    :and(isNotNull(songs.archivedAt),isNull(songs.deletedAt));
  const rows=await getDb().select({id:songs.id,title:songs.title,author:songs.author,musicalKey:songs.musicalKey,timeSignature:songs.timeSignature,hasLyrics:sql<number>`CASE WHEN length(trim(coalesce(${songs.lyrics}, ''))) > 0 THEN 1 ELSE 0 END`,resourceCount:sql<number>`(SELECT count(*) FROM resources WHERE resources.song_id = ${songs.id})`,createdAt:songs.createdAt,updatedAt:songs.updatedAt,archivedAt:songs.archivedAt,archiveReason:songs.archiveReason})
    .from(songs).where(condition).orderBy(asc(songs.title),asc(songs.id)).all();
  return NextResponse.json({songs:rows.map(row=>({id:`db-${row.id}`,title:row.title,authors:row.author.split(',').map(item=>item.trim()).filter(Boolean),musicalKey:row.musicalKey??'',timeSignature:row.timeSignature??'',hasLyrics:Boolean(row.hasLyrics),resourceCount:Number(row.resourceCount??0),createdAt:row.createdAt?.toISOString()??null,updatedAt:row.updatedAt?.toISOString()??null,archivedAt:row.archivedAt?.toISOString()??null,archiveReason:row.archiveReason??''}))},{headers:{'Cache-Control':'no-store'}});
}
