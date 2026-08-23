import { desc, isNotNull } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { songs } from '../../../db/schema';
import { getAccessContext } from '../../permissions';

export const dynamic='force-dynamic';
export async function GET(request: NextRequest){await ensureCatalogSchema();const access=await getAccessContext({ request });if(!access.user)return NextResponse.json({error:'Debes iniciar sesión.'},{status:401});if(!access.canEdit)return NextResponse.json({error:'Tu rol no permite ver la papelera.'},{status:403});const rows=await getDb().select({id:songs.id,title:songs.title,author:songs.author,deletedAt:songs.deletedAt}).from(songs).where(isNotNull(songs.deletedAt)).orderBy(desc(songs.deletedAt)).all();return NextResponse.json({songs:rows.map(song=>({id:`db-${song.id}`,title:song.title,authors:song.author.split(',').map(value=>value.trim()).filter(Boolean),deletedAt:song.deletedAt?.toISOString()??null})),canDeletePermanently:access.isAdmin},{headers:{'Cache-Control':'no-store'}});}
