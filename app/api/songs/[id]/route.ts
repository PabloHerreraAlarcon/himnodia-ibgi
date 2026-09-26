import { queueFileRetention, finalizeEmptyCleanupJob } from '../../../../lib/file-cleanup';
import { env } from 'cloudflare:workers';
import { and, eq, isNull, ne, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { contributors, resources, songResearchSources, songs, themes } from '../../../../db/schema';
import { songWriteGuard } from '../../../../lib/song-write-guard';
import { deleteSongRecoverably } from '../../../../lib/song-deletion';
import { getAccessContext } from '../../../permissions';
import { musicalKeyValues } from '../../../../lib/musical-keys';
import { participationOptions } from '../../../../lib/catalog';
import { MAX_TIME_SIGNATURE_LENGTH, timeSignatureValues } from '../../../../lib/time-signatures';
import { sameOrigin } from '../../../auth/server';
import { fileMatchesDeclaredType } from '../../../../lib/upload-validation';
import { mutationAllowed } from '../../../../lib/mutation-rate-limit';
import { buildSongAuditChanges, researchSourcesFingerprint } from '../../../../lib/song-audit';

export const dynamic = 'force-dynamic';

type Visibility = 'public' | 'private';
type Kind = 'score' | 'chords' | 'audio';
type ExistingResourceInput = { id: number; label: string; kind: Kind; visibility: Visibility };
type NewResourceInput = { label: string; kind: Kind; visibility: Visibility; url: string };
type ResearchSourceInput = { title:string;publisher:string;url:string;supports:string;notes:string };
const kinds = new Set<Kind>(['score','chords','audio']);
const visibilities = new Set<Visibility>(['public','private']);
const categories = new Set(['hymn','worship','exaltation']);
const participation = new Set<string>(participationOptions);
const audioTypes = new Set(['audio/mpeg','audio/mp4','audio/x-m4a','audio/wav','audio/ogg']);

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error:'Origen de solicitud no permitido.' },{ status:403 });
  const id = await numericId(context);
  if (!id) return NextResponse.json({ error:'Himno no válido.' },{ status:404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error:'Debes iniciar sesión.' },{ status:401 });
  if (!access.canEdit) return NextResponse.json({ error:'Tu rol no permite editar himnos.' },{ status:403 });
  if (!(await mutationAllowed(access.member!.id, 'songs:update'))) return NextResponse.json({ error:'Has realizado demasiados intentos. Espera un minuto antes de volver a guardar.' },{ status:429 });
  const db = getDb();
  let editToken: string;
  try {
    const state = await env.DB.prepare('SELECT edit_token FROM songs WHERE id=?').bind(id).first<{ edit_token: string }>();
    if (!state) return NextResponse.json({error:'El himno no existe.'},{status:404});
    editToken = state.edit_token;
  } catch (error) {
    if (!String(error).includes('no such column: edit_token')) throw error;
    return NextResponse.json({error:'Falta activar la protección de edición. Contacta al administrador.'},{status:503});
  }
  const current = await db.select().from(songs).where(and(eq(songs.id,id),isNull(songs.deletedAt))).get();
  if (!current) return NextResponse.json({ error:'El himno no existe o está en la papelera.' },{ status:404 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error:'No pudimos leer el formulario.' },{ status:400 }); }
  const revision=form.get('revision');
  if (typeof revision !== 'string') return NextResponse.json({error:'Recarga el editor antes de guardar.'},{status:428});
  if (revision !== editToken) return NextResponse.json({error:'El himno cambió en otra sesión. Tus cambios siguen en pantalla; compáralos con la ficha actual antes de recargar.'},{status:409});
  const title=field(form,'title',160), originalTitle=field(form,'originalTitle',180), translator=field(form,'translator',160);
  const authors=uniqueList(field(form,'authors',500)), themeNames=uniqueList(field(form,'themes',500));
  const year=yearField(form), bpm=numberField(form,'bpm',30,260);
  const requestedCategory=field(form,'category',20), category=(categories.has(requestedCategory)?requestedCategory:'hymn') as 'hymn'|'worship'|'exaltation';
  const instrumentation=field(form,'instrumentation',40), musicalKey=field(form,'musicalKey',12), timeSignature=field(form,'timeSignature',MAX_TIME_SIGNATURE_LENGTH), scripture=field(form,'scripture',800);
  const publicationIntent=field(form,'publicationIntent',12);
  const lyrics=field(form,'lyrics',20000), history=field(form,'history',12000), directorNotes=field(form,'directorNotes',8000);
  const requiresAttention=form.get('requiresAttention')==='on'||form.get('requiresAttention')==='true'?1:0;
  const rawYoutube=field(form,'youtubeUrl',500), youtubeUrl=safeYouTube(rawYoutube);
  if (!title) return NextResponse.json({ error:'Escribe el nombre del himno.' },{ status:422 });
  if (year==='invalid'||bpm==='invalid') return NextResponse.json({ error:'Revisa el año o periodo y el tempo. Usa un año válido o “Siglo XX”.' },{ status:422 });
  if (instrumentation&&!participation.has(instrumentation)) return NextResponse.json({ error:'La participación no es válida.' },{ status:422 });
  if (musicalKey&&!musicalKeyValues.has(musicalKey)) return NextResponse.json({ error:'La tonalidad seleccionada no es válida.' },{ status:422 });
  if (timeSignature&&!timeSignatureValues.has(timeSignature)) return NextResponse.json({ error:'El compás seleccionado no es válido.' },{ status:422 });
  if (!['preserve','draft','publish'].includes(publicationIntent)) return NextResponse.json({ error:'La acción de guardado no es válida.' },{ status:422 });
  if (rawYoutube&&!youtubeUrl) return NextResponse.json({ error:'La referencia debe ser un enlace válido de YouTube.' },{ status:422 });
  const researchSources=sourceFields(form);if(researchSources==='invalid')return NextResponse.json({error:'Revisa los enlaces de las fuentes documentales.'},{status:422});
  const duplicate=await db.select({id:songs.id}).from(songs).where(and(ne(songs.id,id),isNull(songs.deletedAt),sql`lower(trim(${songs.title})) = ${title.toLowerCase()}`)).get();
  if (duplicate) return NextResponse.json({ error:'Ya existe otro himno con este nombre.' },{ status:409 });

  const [existingRows,existingSourceRows]=await Promise.all([
    // Videos are legacy resources not exposed by this editor. Their absence
    // from the form must never be interpreted as a request to delete them.
    db.select().from(resources).where(and(eq(resources.songId,id),ne(resources.kind,'video'))).all(),
    db.select().from(songResearchSources).where(eq(songResearchSources.songId,id)).all(),
  ]);
  let requestedExisting: ExistingResourceInput[]=[];
  try { requestedExisting=JSON.parse(String(form.get('existingResources')??'[]')); } catch { return NextResponse.json({ error:'Los recursos existentes no son válidos.' },{ status:422 }); }
  if (!Array.isArray(requestedExisting)) return NextResponse.json({ error:'Los recursos existentes no son válidos.' },{ status:422 });
  const ownedIds=new Set(existingRows.map(resource=>resource.id));
  const retained=new Map<number,ExistingResourceInput>();
  for (const item of requestedExisting) {
    const resourceId=Number(item?.id), label=clean(String(item?.label??''),120), kind=String(item?.kind??'') as Kind, visibility=String(item?.visibility??'') as Visibility;
    if (!Number.isInteger(resourceId)||!ownedIds.has(resourceId)||!label||!kinds.has(kind)||!visibilities.has(visibility)||retained.has(resourceId)) return NextResponse.json({ error:'Revisa los recursos existentes.' },{ status:422 });
    retained.set(resourceId,{id:resourceId,label,kind,visibility});
  }

  const files=form.getAll('files').filter((item):item is File=>item instanceof File&&item.size>0);
  let uploadMeta: Omit<ExistingResourceInput,'id'>[]=[];
  let requestedDrive: NewResourceInput[]=[];
  try { uploadMeta=JSON.parse(String(form.get('resourceMeta')??'[]')); requestedDrive=JSON.parse(String(form.get('driveResources')??'[]')); } catch { return NextResponse.json({ error:'Los recursos nuevos no son válidos.' },{ status:422 }); }
  if (!Array.isArray(uploadMeta)||files.length!==uploadMeta.length||files.length>8||!Array.isArray(requestedDrive)||requestedDrive.length>24) return NextResponse.json({ error:'Revisa la cantidad de recursos nuevos.' },{ status:422 });
  for (let index=0;index<files.length;index++) {
    const file=files[index], meta=uploadMeta[index];
    if (!validMeta(meta)) return NextResponse.json({ error:'Revisa el nombre, tipo y visibilidad de cada archivo.' },{ status:422 });
    const audio=meta.kind==='audio';
    if ((audio?(!audioTypes.has(file.type)||file.size>50*1024*1024):(file.type!=='application/pdf'||file.size>15*1024*1024))||!(await fileMatchesDeclaredType(file))) return NextResponse.json({ error:`El archivo “${file.name}” no tiene un formato o tamaño permitido.` },{ status:422 });
  }
  const driveResources: NewResourceInput[]=[]; const driveIds=new Set<string>();
  for (const item of requestedDrive) {
    if (!validMeta(item)) return NextResponse.json({ error:'Revisa los enlaces de Google Drive.' },{ status:422 });
    const drive=safeDrive(String(item?.url??''));
    if (!drive||driveIds.has(drive.id)) return NextResponse.json({ error:'Hay un enlace de Google Drive inválido o repetido.' },{ status:422 });
    driveIds.add(drive.id); driveResources.push({label:clean(item.label,120),kind:item.kind,visibility:item.visibility,url:drive.url});
  }

  const auditChanges=buildSongAuditChanges({
    title:current.title,originalTitle:current.originalTitle,year:current.yearWritten??current.yearLabel,authors:current.author,translator:current.translator,category:current.category,themes:current.theme??'',history:current.history??'',directorNotes:current.directorNotes??'',requiresAttention:Boolean(current.requiresAttention),instrumentation:current.instrumentation??'',scripture:current.scripture??'',musicalKey:current.musicalKey??'',timeSignature:current.timeSignature??'',bpm:current.bpm,lyrics:current.lyrics,youtubeUrl:current.youtubeUrl,researchSources:researchSourcesFingerprint(existingSourceRows),
  },{
    title,originalTitle:originalTitle||null,year:year.yearWritten??year.yearLabel,authors:authors.join(', '),translator:translator||null,category,themes:themeNames.join(', '),history,directorNotes,requiresAttention:Boolean(requiresAttention),instrumentation,scripture,musicalKey,timeSignature,bpm,lyrics,youtubeUrl,researchSources:researchSourcesFingerprint(researchSources),
  });
  const removedResources=existingRows.filter(resource=>!retained.has(resource.id)).length;
  const updatedResources=[...retained.values()].filter(resource=>{
    const previous=existingRows.find(row=>row.id===resource.id);
    return previous&&(previous.label!==resource.label||previous.kind!==resource.kind||previous.visibility!==resource.visibility);
  }).length;
  const addedResources=files.length+driveResources.length;

  const cleanupKey=`resource_cleanup_v1:${crypto.randomUUID()}`;
  const removedKeys=existingRows.filter(resource=>!retained.has(resource.id)&&resource.objectKey).map(resource=>resource.objectKey!);
  const uploaded: Array<{objectKey:string;mimeType:string;label:string;kind:Kind;visibility:Visibility}>=[];
  try {
    for (let index=0;index<files.length;index++) {
      const file=files[index],meta=uploadMeta[index],objectKey=`hymns/${id}/${crypto.randomUUID()}`;
      await env.FILES.put(objectKey,file.stream(),{httpMetadata:{contentType:file.type},customMetadata:{originalName:file.name}});
      uploaded.push({objectKey,mimeType:file.type,label:clean(meta.label,120),kind:meta.kind,visibility:meta.visibility});
    }
    const authorIds=await contributorIds(authors);
    const translatorId=translator?(await contributorIds([translator]))[0]:null;
    const themeIds=await resolvedThemeIds(themeNames);
    const now=Math.floor(Date.now()/1000), actor=access.member!.id;
    const writeToken=crypto.randomUUID();
    const guarded=songWriteGuard(env.DB,id,writeToken);
    const statements=[
      env.DB.prepare(`UPDATE songs SET edit_token=?, title=?, original_title=?, year_written=?, year_label=?, author=?, translator=?, category=?, theme=?, history=?, director_notes=?, requires_attention=?, instrumentation=?, scripture=?, musical_key=?, time_signature=?, bpm=?, lyrics=?, youtube_url=?, published=CASE WHEN ?='publish' THEN 1 WHEN ?='draft' THEN 0 ELSE published END, updated_by=?, updated_at=? WHERE id=? AND deleted_at IS NULL AND edit_token=?`).bind(writeToken,title,originalTitle||null,year.yearWritten,year.yearLabel,authors.join(', '),translator||null,category,themeNames.join(', '),history,directorNotes,requiresAttention,instrumentation,scripture,musicalKey,timeSignature,bpm,lyrics,youtubeUrl,publicationIntent,publicationIntent,actor,now,id,editToken),
      guarded.prepare('INSERT INTO app_meta(key,value) SELECT ?,? WHERE /* song-write */').bind(cleanupKey,JSON.stringify(removedKeys)),
      guarded.prepare('DELETE FROM song_contributors WHERE song_id=? AND /* song-write */').bind(id),
      guarded.prepare('DELETE FROM song_themes WHERE song_id=? AND /* song-write */').bind(id),
      guarded.prepare('DELETE FROM song_research_sources WHERE song_id=? AND /* song-write */').bind(id),
      ...authorIds.map((contributorId,index)=>guarded.prepare("INSERT OR IGNORE INTO song_contributors (song_id, contributor_id, role, position) SELECT ?, ?, 'author', ? WHERE /* song-write */").bind(id,contributorId,index)),
      ...(translatorId?[guarded.prepare("INSERT OR IGNORE INTO song_contributors (song_id, contributor_id, role, position) SELECT ?, ?, 'translator', 0 WHERE /* song-write */").bind(id,translatorId)]:[]),
      ...themeIds.map(themeId=>guarded.prepare('INSERT OR IGNORE INTO song_themes (song_id, theme_id) SELECT ?, ? WHERE /* song-write */').bind(id,themeId)),
      ...researchSources.map(source=>guarded.prepare('INSERT INTO song_research_sources (song_id, title, publisher, url, supports, notes, accessed_at, created_at) SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE /* song-write */').bind(id,source.title,source.publisher||null,source.url,source.supports,source.notes||null,now,now)),
      ...[...retained.values()].map(resource=>guarded.prepare('UPDATE resources SET label=?, kind=?, visibility=? WHERE id=? AND song_id=? AND /* song-write */').bind(resource.label,resource.kind,resource.visibility,resource.id,id)),
      ...existingRows.filter(resource=>!retained.has(resource.id)).map(resource=>guarded.prepare('DELETE FROM resources WHERE id=? AND song_id=? AND /* song-write */').bind(resource.id,id)),
      ...uploaded.map(resource=>guarded.prepare('INSERT INTO resources (song_id, kind, label, visibility, object_key, mime_type, created_at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE /* song-write */').bind(id,resource.kind,resource.label,resource.visibility,resource.objectKey,resource.mimeType,now)),
      ...driveResources.map(resource=>guarded.prepare('INSERT INTO resources (song_id, kind, label, visibility, external_url, mime_type, created_at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE /* song-write */').bind(id,resource.kind,resource.label,resource.visibility,resource.url,resource.kind==='audio'?'audio/mpeg':'application/pdf',now)),
      guarded.prepare("INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at) SELECT ?, ?, 'song', ?, ?, ? WHERE /* song-write */").bind(actor,publicationIntent==='publish'&&!current.published?'song.published':'song.updated',String(id),JSON.stringify({title,publicationIntent,changes:auditChanges,resources:{added:addedResources,updated:updatedResources,removed:removedResources},newUploads:uploaded.length,newDriveResources:driveResources.length,sources:researchSources.length}),now),
    ];
    const results=await env.DB.batch(statements);
    if (results[0].meta.changes !== 1) {
      await queueFileRetention(env.DB,uploaded.map(resource=>resource.objectKey)).catch(error=>console.error('Could not queue upload cleanup',error));
      return NextResponse.json({error:'El himno cambió mientras guardabas. Tus cambios siguen en pantalla; no se reemplazó la ficha ni sus recursos.'},{status:409});
    }
  } catch (error) {
    await queueFileRetention(env.DB,uploaded.map(resource=>resource.objectKey)).catch(error=>console.error('Could not queue upload cleanup',error));
    console.error('Failed to update hymn',error);
    return NextResponse.json({ error:'No pudimos guardar los cambios. El himno anterior se conserva.' },{ status:500 });
  }
  const cleanupComplete=await finalizeEmptyCleanupJob(env.DB,cleanupKey).catch(()=>false);
  const state=current.archivedAt?'archived':publicationIntent==='draft'?'draft':publicationIntent==='publish'?'active':current.published?'active':'draft';
  return NextResponse.json({id:`db-${id}`,state,cleanupPending:!cleanupComplete,message:cleanupComplete?'Cambios guardados correctamente.':'Cambios guardados. Hay una limpieza de archivos pendiente de revisión.'});

  async function contributorIds(names:string[]) { const ids:number[]=[]; for (const name of names) { await db.insert(contributors).values({name}).onConflictDoNothing({target:contributors.name}).run(); const row=await db.select({id:contributors.id}).from(contributors).where(sql`lower(trim(${contributors.name})) = ${name.toLowerCase()}`).get(); if(!row)throw new Error('Contributor missing'); ids.push(row.id); } return ids; }
  async function resolvedThemeIds(names:string[]) { const ids:number[]=[]; for (const name of names) { const slug=slugify(name); await db.insert(themes).values({name,slug}).onConflictDoNothing({target:themes.slug}).run(); const row=await db.select({id:themes.id}).from(themes).where(eq(themes.slug,slug)).get(); if(!row)throw new Error('Theme missing'); ids.push(row.id); } return ids; }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error:'Origen de solicitud no permitido.' },{ status:403 });
  if(request.headers.get('x-confirm-delete')!=='BORRAR')return NextResponse.json({error:'Escribe BORRAR para confirmar la eliminación definitiva.'},{status:422});
  const id=await numericId(context); if(!id)return NextResponse.json({error:'Himno no válido.'},{status:404});
  await ensureCatalogSchema(); const access=await getAccessContext({ request });
  if(!access.user)return NextResponse.json({error:'Debes iniciar sesión.'},{status:401});
  if(!access.isAdmin)return NextResponse.json({error:'Solo un administrador puede eliminar definitivamente.'},{status:403});
  const result = await deleteSongRecoverably(env.DB, id, access.member!.id);
  if (result.status === 'conflict') return NextResponse.json({error:'El himno debe estar en la papelera y no formar parte de ningún repertorio. Sus archivos se conservan.'},{status:409});
  if (result.status === 'pending') return NextResponse.json({message:'La ficha del himno fue eliminada. Sus archivos se conservan temporalmente y su eliminación física queda pendiente de revisión.'},{status:202});
  return NextResponse.json({message:'Himno eliminado definitivamente.'});
}

async function numericId(context:{params:Promise<{id:string}>}){const raw=(await context.params).id.replace(/^db-/,'');const id=Number(raw);return Number.isInteger(id)&&id>0?id:null;}
function clean(value:string,max:number){return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,max);}
function field(form:FormData,name:string,max:number){return clean(String(form.get(name)??''),max);}
function numberField(form:FormData,name:string,min:number,max:number):number|null|'invalid'{const raw=String(form.get(name)??'').trim();if(!raw)return null;const value=Number(raw);return Number.isInteger(value)&&value>=min&&value<=max?value:'invalid';}
function yearField(form:FormData):{yearWritten:number|null;yearLabel:string|null}|'invalid'{const raw=clean(String(form.get('year')??''),12);if(!raw)return{yearWritten:null,yearLabel:null};if(normalize(raw)==='siglo xx')return{yearWritten:null,yearLabel:'Siglo XX'};const value=Number(raw);return Number.isInteger(value)&&value>=500&&value<=new Date().getFullYear()+1?{yearWritten:value,yearLabel:null}:'invalid';}
function uniqueList(value:string){const seen=new Set<string>();return value.split(/[,;\n]/).map(item=>clean(item,120)).filter(item=>{const key=item.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(!key||seen.has(key))return false;seen.add(key);return true;}).slice(0,12);}
function validMeta(value:{label?:string;kind?:Kind;visibility?:Visibility}){return Boolean(clean(String(value?.label??''),120)&&kinds.has(value?.kind as Kind)&&visibilities.has(value?.visibility as Visibility));}
function safeYouTube(value:string){if(!value)return null;try{const url=new URL(value);return url.protocol==='https:'&&['youtube.com','www.youtube.com','youtu.be'].includes(url.hostname)?url.toString():null;}catch{return null;}}
function safeDrive(value:string){try{const url=new URL(value);if(url.protocol!=='https:'||url.hostname!=='drive.google.com')return null;const id=url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})(?:\/|$)/)?.[1]??url.searchParams.get('id');return id&&/^[A-Za-z0-9_-]{10,}$/.test(id)?{id,url:`https://drive.google.com/file/d/${id}/view`}:null;}catch{return null;}}
function slugify(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,100);}
function normalize(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('es');}
function sourceFields(form:FormData):ResearchSourceInput[]|'invalid'{let raw:unknown;try{raw=JSON.parse(String(form.get('researchSources')??'[]'));}catch{return'invalid';}if(!Array.isArray(raw)||raw.length>12)return'invalid';const sources:ResearchSourceInput[]=[];for(const item of raw){if(!item||typeof item!=='object'||Array.isArray(item))return'invalid';const value=item as Partial<ResearchSourceInput>;const title=clean(String(value.title??''),180),publisher=clean(String(value.publisher??''),120),supports=clean(String(value.supports??''),300),notes=clean(String(value.notes??''),1000);let url:URL;try{url=new URL(String(value.url??''));}catch{return'invalid';}if(!title||!supports||url.protocol!=='https:')return'invalid';sources.push({title,publisher,url:url.toString(),supports,notes});}return sources;}
