import { env } from 'cloudflare:workers';
import { eq, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getAccessContext } from '../../permissions';
import { getDb } from '../../../db';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { appMeta, auditLog, contributors, resources, songContributors, songResearchSources, songs, songThemes, themes } from '../../../db/schema';
import { loadCatalogPayload, participationOptions } from '../../../lib/catalog';
import { musicalKeyValues } from '../../../lib/musical-keys';
import { MAX_TIME_SIGNATURE_LENGTH, timeSignatureValues } from '../../../lib/time-signatures';
import { sameOrigin } from '../../auth/server';
import { fileMatchesDeclaredType } from '../../../lib/upload-validation';
import { mutationAllowed } from '../../../lib/mutation-rate-limit';

export const dynamic = 'force-dynamic';

const MAX_FILES = 8;
const MAX_DRIVE_RESOURCES = 24;
const PDF_LIMIT = 15 * 1024 * 1024;
const AUDIO_LIMIT = 50 * 1024 * 1024;
const PDF_TYPES = new Set(['application/pdf']);
const AUDIO_TYPES = new Set(['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/ogg']);
const PARTICIPATION = new Set<string>(participationOptions);
const CATEGORIES = new Set(['hymn', 'worship', 'exaltation']);
const RESOURCE_KINDS = new Set(['score', 'chords', 'audio']);
type ResourceVisibility = 'public' | 'private';
type UploadMeta = { label: string; kind: 'score' | 'chords' | 'audio'; visibility: ResourceVisibility };
type DriveResourceMeta = UploadMeta & { url: string };
type ResearchSourceInput={title:string;publisher:string;url:string;supports:string;notes:string};
const RESOURCE_VISIBILITY = new Set<ResourceVisibility>(['public', 'private']);

export async function GET(request: NextRequest) {
  const view=request.nextUrl.searchParams.get('view');
  const rawDetail=request.nextUrl.searchParams.get('detail')?.replace(/^db-/,'');
  const detailId=rawDetail?Number(rawDetail):undefined;
  if(view&&view!=='summary')return NextResponse.json({error:'Vista de catálogo no válida.'},{status:400});
  if(rawDetail&&(!Number.isInteger(detailId)||Number(detailId)<=0))return NextResponse.json({error:'Himno no válido.'},{status:400});
  // La respuesta completa dejó de ser parte del contrato público: en Workers
  // podía exceder recursos. Sin parámetros entregamos el índice liviano; una
  // ficha completa siempre requiere `detail`.
  const options=detailId?{detailId}:{summary:true};
  return NextResponse.json(await loadCatalogPayload(request,undefined,options), { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });

  await ensureCatalogSchema();
  const db = getDb();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit) return NextResponse.json({ error: 'Tu rol no permite crear o editar himnos.' }, { status: 403 });
  if (!(await mutationAllowed(access.member!.id, 'songs:create'))) return NextResponse.json({ error: 'Has realizado demasiados intentos. Espera un minuto antes de volver a guardar.' }, { status: 429 });

  let form: FormData;
  try { form = await request.formData(); }
  catch { return NextResponse.json({ error: 'No pudimos leer el formulario.' }, { status: 400 }); }

  const title = field(form, 'title', 160);
  const originalTitle = field(form, 'originalTitle', 180, false);
  const authorNames = uniqueList(field(form, 'authors', 500, false));
  const translator = field(form, 'translator', 160, false);
  const year = yearField(form);
  const requestedCategory = field(form, 'category', 20, false);
  const category = (CATEGORIES.has(requestedCategory) ? requestedCategory : 'hymn') as 'hymn' | 'worship' | 'exaltation';
  const instrumentation = field(form, 'instrumentation', 40, false);
  const musicalKey = field(form, 'musicalKey', 12, false);
  const timeSignature = field(form, 'timeSignature', MAX_TIME_SIGNATURE_LENGTH, false);
  const bpm = optionalNumberField(form, 'bpm', 30, 260);
  const publicationIntent = form.get('publicationIntent') === 'draft' ? 'draft' : 'publish';
  const scripture = field(form, 'scripture', 800, false);
  const themeNames = uniqueList(field(form, 'themes', 500, false));
  const lyrics = field(form, 'lyrics', 20000, false);
  const history = field(form, 'history', 12000, false);
  const directorNotes = field(form, 'directorNotes', 8000, false);
  const requiresAttention = form.get('requiresAttention') === 'on' || form.get('requiresAttention') === 'true';
  const youtubeUrl = safeYouTubeUrl(field(form, 'youtubeUrl', 500, false));
  if (!title) return NextResponse.json({ error: 'Escribe el nombre del himno.' }, { status: 422 });
  if (year === 'invalid' || bpm === 'invalid') return NextResponse.json({ error: 'Revisa el año o periodo y el tempo. Usa un año válido o “Siglo XX”.' }, { status: 422 });
  if (instrumentation && !PARTICIPATION.has(instrumentation)) return NextResponse.json({ error: 'La participación seleccionada no es válida.' }, { status: 422 });
  if (musicalKey && !musicalKeyValues.has(musicalKey)) return NextResponse.json({ error: 'La tonalidad seleccionada no es válida.' }, { status: 422 });
  if (timeSignature && !timeSignatureValues.has(timeSignature)) return NextResponse.json({ error: 'El compás seleccionado no es válido.' }, { status: 422 });
  if (form.get('youtubeUrl') && !youtubeUrl) return NextResponse.json({ error: 'La referencia debe ser un enlace válido de YouTube.' }, { status: 422 });

  const normalizedTitle = normalizeForComparison(title);
  const existingTitles = await db.select({ title: songs.title }).from(songs).all();
  const duplicate = existingTitles.some(item => normalizeForComparison(item.title) === normalizedTitle);
  if (duplicate) return NextResponse.json({ error: 'Ya existe un himno con este nombre. Selecciónalo en la biblioteca o usa un título que lo distinga.' }, { status: 409 });

  const files = form.getAll('files').filter((item): item is File => item instanceof File && item.size > 0);
  let uploadMeta: UploadMeta[] = [];
  try { uploadMeta = JSON.parse(String(form.get('resourceMeta') ?? '[]')); }
  catch { return NextResponse.json({ error: 'Los datos de los recursos no son válidos.' }, { status: 422 }); }
  let requestedDriveResources: DriveResourceMeta[] = [];
  try { requestedDriveResources = JSON.parse(String(form.get('driveResources') ?? '[]')); }
  catch { return NextResponse.json({ error: 'Los enlaces de Google Drive no son válidos.' }, { status: 422 }); }
  if (!Array.isArray(uploadMeta) || !Array.isArray(requestedDriveResources)) return NextResponse.json({ error: 'Los datos de los recursos no son válidos.' }, { status: 422 });
  const researchSources=sourceFields(form);
  if (researchSources==='invalid') return NextResponse.json({ error:'Revisa los enlaces de las fuentes documentales.' },{ status:422 });
  if (files.length > MAX_FILES || files.length !== uploadMeta.length) return NextResponse.json({ error: `Puedes subir hasta ${MAX_FILES} recursos por himno.` }, { status: 422 });
  for (let index = 0; index < files.length; index++) {
    const file = files[index]; const meta = uploadMeta[index];
    if (!meta || typeof meta.label !== 'string' || !RESOURCE_KINDS.has(meta.kind) || !RESOURCE_VISIBILITY.has(meta.visibility) || !clean(meta.label, 120)) return NextResponse.json({ error: 'Revisa el nombre, tipo y visibilidad de cada recurso.' }, { status: 422 });
    const isAudio = meta.kind === 'audio';
    if ((isAudio ? !AUDIO_TYPES.has(file.type) || file.size > AUDIO_LIMIT : !PDF_TYPES.has(file.type) || file.size > PDF_LIMIT) || !(await fileMatchesDeclaredType(file))) {
      return NextResponse.json({ error: `El archivo “${file.name}” no tiene un formato o tamaño permitido.` }, { status: 422 });
    }
  }
  if (requestedDriveResources.length > MAX_DRIVE_RESOURCES) return NextResponse.json({ error: `Puedes añadir hasta ${MAX_DRIVE_RESOURCES} enlaces de Google Drive por himno.` }, { status: 422 });
  const driveResources: DriveResourceMeta[] = [];
  const driveIds = new Set<string>();
  for (const item of requestedDriveResources) {
    const label = clean(String(item?.label ?? ''), 120);
    const kind = String(item?.kind ?? '') as DriveResourceMeta['kind'];
    const visibility = String(item?.visibility ?? '') as ResourceVisibility;
    const drive = safeDriveFileUrl(String(item?.url ?? ''));
    if (!label || !RESOURCE_KINDS.has(kind) || !RESOURCE_VISIBILITY.has(visibility) || !drive) return NextResponse.json({ error: 'Revisa el nombre, tipo, visibilidad y enlace de cada recurso de Google Drive.' }, { status: 422 });
    if (driveIds.has(drive.id)) return NextResponse.json({ error: `El archivo de Drive “${label}” está repetido.` }, { status: 422 });
    driveIds.add(drive.id); driveResources.push({ label, kind, visibility, url: drive.url });
  }

  const createdAt = new Date();
  const songValues = {
    title, originalTitle: originalTitle || null, yearWritten: year.yearWritten, yearLabel: year.yearLabel, author: authorNames.join(', '), translator: translator || null,
    category, theme: themeNames.join(', '), history, directorNotes, requiresAttention, instrumentation, scripture, musicalKey, timeSignature, bpm, lyrics,
    youtubeUrl,published: publicationIntent === 'publish', createdBy: access.member!.id, createdAt,
  };

  // Record every planned key before uploading. On failure retain files for
  // review; the song and its relations are created only in the final batch.
  const objectKeys = files.map(() => `hymns/uploads/${crypto.randomUUID()}`);
  const cleanupKey = `resource_cleanup_v1:${crypto.randomUUID()}`;
  const creationKey = `song_create_v1:${crypto.randomUUID()}`;
  // Captured immediately after the song INSERT inside the same D1 batch.
  const songId = sql<number>`(SELECT CAST(value AS INTEGER) FROM app_meta WHERE key=${creationKey})`;
  let insertedId: number;
  try {
    if (objectKeys.length) await env.DB.prepare('INSERT INTO app_meta(key,value) VALUES(?,?)')
      .bind(cleanupKey,JSON.stringify(objectKeys)).run();
    let position = 0;
    const contributorLinks: {contributorId:number;role:'author'|'translator';position:number}[]=[];
    for (const name of authorNames) contributorLinks.push({contributorId:await resolveContributor(name),role:'author',position:position++});
    if (translator) contributorLinks.push({contributorId:await resolveContributor(translator),role:'translator',position:0});
    const themeIds:number[]=[];
    for (const name of themeNames) themeIds.push(await resolveTheme(name));
    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      const objectKey = objectKeys[index];
      await env.FILES.put(objectKey, file.stream(), { httpMetadata: { contentType: file.type }, customMetadata: { originalName: file.name } });
    }
    // No song exists for other editors until this entire batch commits.
    const result = await db.batch([
      db.insert(songs).values(songValues).returning({id:songs.id}),
      db.insert(appMeta).values({key:creationKey,value:sql`CAST(last_insert_rowid() AS TEXT)`}),
      ...contributorLinks.map(link=>db.insert(songContributors).values({songId,...link}).onConflictDoNothing()),
      ...themeIds.map(themeId=>db.insert(songThemes).values({songId,themeId}).onConflictDoNothing()),
      ...files.map((file,index)=>db.insert(resources).values({songId,kind:uploadMeta[index].kind,label:clean(uploadMeta[index].label,120),visibility:uploadMeta[index].visibility,objectKey:objectKeys[index],mimeType:file.type,createdAt})),
      ...driveResources.map(resource=>db.insert(resources).values({songId,kind:resource.kind,label:resource.label,visibility:resource.visibility,externalUrl:resource.url,mimeType:resource.kind==='audio'?'audio/mpeg':'application/pdf',createdAt})),
      ...researchSources.map(source=>db.insert(songResearchSources).values({songId,...source,accessedAt:createdAt,createdAt})),
      db.insert(auditLog).values({ actorId: access.member!.id, action: publicationIntent === 'publish' ? 'song.created' : 'song.draft_created', entityType: 'song', entityId: sql`CAST(${songId} AS TEXT)`, details: JSON.stringify({ title, state: publicationIntent, uploadedResources: files.length, driveResources: driveResources.length }), createdAt }),
      db.delete(appMeta).where(eq(appMeta.key,creationKey)),
      db.delete(appMeta).where(eq(appMeta.key,cleanupKey)),
    ]);
    insertedId=result[0][0].id;
  } catch (error) {
    console.error('Failed to create hymn', error);
    return NextResponse.json({ error: 'No pudimos confirmar el alta completa. Tus datos siguen en el formulario. Revisa Borradores o el catálogo antes de volver a crear el himno. Los archivos subidos no se han eliminado.' }, { status: 500 });
  }
  return NextResponse.json({ id: `db-${insertedId}`, state: publicationIntent === 'publish' ? 'active' : 'draft', message: publicationIntent === 'publish' ? 'Himno publicado correctamente.' : 'Borrador guardado correctamente.' }, { status: 201 });

  async function resolveContributor(name: string) {
    let contributor = await db.select({ id: contributors.id }).from(contributors).where(sql`lower(trim(${contributors.name})) = ${name.trim().toLowerCase()}`).get();
    if (!contributor) {
      await db.insert(contributors).values({ name }).onConflictDoNothing({ target: contributors.name }).run();
      contributor = await db.select({ id: contributors.id }).from(contributors).where(eq(contributors.name, name)).get();
    }
    if (!contributor) throw new Error('Contributor was not persisted');
    return contributor.id;
  }
  async function resolveTheme(name: string) {
    const slug = slugify(name);
    let theme = await db.select({ id: themes.id }).from(themes).where(eq(themes.slug, slug)).get();
    if (!theme) {
      await db.insert(themes).values({ name, slug }).onConflictDoNothing().run();
      theme = await db.select({ id: themes.id }).from(themes).where(eq(themes.slug, slug)).get();
    }
    if (!theme) throw new Error('Theme was not persisted');
    return theme.id;
  }
}

function field(form: FormData, name: string, max: number, required = true) { const value = clean(String(form.get(name) ?? ''), max); return required && !value ? '' : value; }
function clean(value: string, max: number) { return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max); }
function optionalNumberField(form: FormData, name: string, min: number, max: number): number | null | 'invalid' { const raw = String(form.get(name) ?? '').trim(); if (!raw) return null; const value = Number(raw); return Number.isInteger(value) && value >= min && value <= max ? value : 'invalid'; }
function yearField(form: FormData): { yearWritten: number | null; yearLabel: string | null } | 'invalid' { const raw = clean(String(form.get('year') ?? ''), 12); if (!raw) return { yearWritten: null, yearLabel: null }; if (normalizeForComparison(raw) === 'siglo xx') return { yearWritten: null, yearLabel: 'Siglo XX' }; const value = Number(raw); return Number.isInteger(value) && value >= 500 && value <= new Date().getFullYear() + 1 ? { yearWritten: value, yearLabel: null } : 'invalid'; }
function uniqueList(value: string) { return uniqueCaseInsensitive(value.split(/[,;\n]/).map(item => clean(item, 120)).filter(Boolean)).slice(0, 12); }
function uniqueCaseInsensitive(values: string[]) { const seen = new Set<string>(); return values.filter(value => { const key = normalizeForComparison(value); if (!key || seen.has(key)) return false; seen.add(key); return true; }); }
function normalizeForComparison(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('es'); }
function slugify(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 100); }
function safeYouTubeUrl(value: string) { if (!value) return null; try { const url = new URL(value); return url.protocol === 'https:' && ['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname) ? url.toString() : null; } catch { return null; } }
function safeDriveFileUrl(value: string) { try { const url = new URL(value); if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') return null; const match = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})(?:\/|$)/); const id = match?.[1] ?? url.searchParams.get('id'); if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id)) return null; return { id, url: `https://drive.google.com/file/d/${id}/view` }; } catch { return null; } }
function sourceFields(form:FormData):ResearchSourceInput[]|'invalid'{let raw:unknown;try{raw=JSON.parse(String(form.get('researchSources')??'[]'));}catch{return'invalid';}if(!Array.isArray(raw)||raw.length>12)return'invalid';const sources:ResearchSourceInput[]=[];for(const item of raw){if(!item||typeof item!=='object'||Array.isArray(item))return'invalid';const value=item as Partial<ResearchSourceInput>;const title=clean(String(value.title??''),180),publisher=clean(String(value.publisher??''),120),supports=clean(String(value.supports??''),300),notes=clean(String(value.notes??''),1000);let url:URL;try{url=new URL(String(value.url??''));}catch{return'invalid';}if(!title||!supports||url.protocol!=='https:')return'invalid';sources.push({title,publisher,url:url.toString(),supports,notes});}return sources;}
