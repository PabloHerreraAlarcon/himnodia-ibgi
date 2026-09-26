import { env } from 'cloudflare:workers';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { contributors, resources, songContributors, songResearchSources, songs, songThemes, themes } from '../../../../db/schema';
import { requireAuthUser } from '../../../auth/server';
import { getAccessContext } from '../../../permissions';
import HymnForm, { type EditableHymn } from '../../nuevo/hymn-form';

export const dynamic='force-dynamic';

export default async function EditHymnPage({params}:{params:Promise<{id:string}>}){
  const user=await requireAuthUser('/');const access=await getAccessContext();if(!access.canEdit)redirect('/?acceso=sin-permiso');
  const raw=(await params).id.replace(/^db-/,'');const id=Number(raw);if(!Number.isInteger(id)||id<=0)notFound();
  await ensureCatalogSchema();
  let revision: string;
  try {
    const state=await env.DB.prepare('SELECT edit_token FROM songs WHERE id=?').bind(id).first<{edit_token:string}>();
    if (!state) notFound();
    revision=state.edit_token;
  } catch (error) {
    if (!String(error).includes('no such column: edit_token')) throw error;
    return <main><h1>Edición temporalmente no disponible</h1><p>Falta activar la protección de edición. Contacta al administrador; el himno se conserva.</p></main>;
  }
  const db=getDb();const hymn=await db.select().from(songs).where(and(eq(songs.id,id),isNull(songs.deletedAt))).get();if(!hymn)notFound();
  const [people,hymnThemes,hymnResources,researchSources]=await Promise.all([
    db.select({name:contributors.name,role:songContributors.role,position:songContributors.position}).from(songContributors).innerJoin(contributors,eq(songContributors.contributorId,contributors.id)).where(eq(songContributors.songId,id)).orderBy(asc(songContributors.position)).all(),
    db.select({name:themes.name}).from(songThemes).innerJoin(themes,eq(songThemes.themeId,themes.id)).where(eq(songThemes.songId,id)).orderBy(asc(themes.name)).all(),
    db.select().from(resources).where(eq(resources.songId,id)).orderBy(asc(resources.id)).all(),
    db.select().from(songResearchSources).where(eq(songResearchSources.songId,id)).orderBy(asc(songResearchSources.id)).all(),
  ]);
  const authors=people.filter(person=>person.role==='author').map(person=>person.name);const translator=people.find(person=>person.role==='translator')?.name??hymn.translator??'';
  const initialSong:EditableHymn={revision,id:`db-${id}`,state:hymn.archivedAt?'archived':hymn.published?'active':'draft',title:hymn.title,originalTitle:hymn.originalTitle??'',authors:authors.length?authors:split(hymn.author),translator,year:hymn.yearLabel??String(hymn.yearWritten??''),category:(hymn.category==='exaltation'?'exaltation':hymn.category==='worship'||hymn.category==='praise'?'worship':'hymn'),instrumentation:hymn.instrumentation??'',musicalKey:hymn.musicalKey??'',timeSignature:hymn.timeSignature??'',bpm:hymn.bpm,scripture:splitScripture(hymn.scripture??''),themes:hymnThemes.length?hymnThemes.map(theme=>theme.name):split(hymn.theme??''),lyrics:hymn.lyrics,history:hymn.history??'',researchSources:researchSources.map(source=>({title:source.title,publisher:source.publisher??'',url:source.url,supports:source.supports,notes:source.notes??''})),directorNotes:hymn.directorNotes??'',requiresAttention:Boolean(hymn.requiresAttention),youtubeUrl:hymn.youtubeUrl??'',resources:hymnResources.filter(resource=>resource.kind!=='video').map(resource=>({id:resource.id,label:resource.label,kind:resource.kind==='audio'?'audio':resource.kind==='chords'?'chords':'score',visibility:resource.visibility==='public'?'public':'private',source:resource.externalUrl?'drive':'upload'}))};
  return <HymnForm userName={access.identity?.displayName ?? user.displayName} initialSong={initialSong}/>;
}
function split(value:string){return value.split(',').map(item=>item.trim()).filter(Boolean);}
function splitScripture(value:string){return value.split(/[;\n]+/).map(item=>item.trim()).filter(Boolean);}
