import { env } from 'cloudflare:workers';
import { asc, desc, eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getChatGPTUser } from '../../chatgpt-auth';
import { getDb } from '../../../db';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { auditLog, contributors, resources, songContributors, songs, songThemes, themes, users } from '../../../db/schema';

export const dynamic = 'force-dynamic';

const MAX_FILES = 8;
const MAX_DRIVE_RESOURCES = 24;
const PDF_LIMIT = 15 * 1024 * 1024;
const AUDIO_LIMIT = 50 * 1024 * 1024;
const PDF_TYPES = new Set(['application/pdf']);
const AUDIO_TYPES = new Set(['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/ogg']);
const PARTICIPATION = new Set(['Músicos', 'Instrumentistas', 'Voces + piano']);
const CATEGORIES = new Set(['hymn', 'worship', 'exaltation']);
const RESOURCE_KINDS = new Set(['score', 'chords', 'audio']);
const SEED_TITLES = ['Santo, Santo, Santo', 'Castillo fuerte es nuestro Dios', 'Oh, criaturas del Señor', 'En Cristo solamente'];
const SEED_CONTRIBUTORS = ['Reginald Heber', 'Juan Bautista Cabrera', 'Martín Lutero', 'Federico Fliedner', 'Francisco de Asís', 'William H. Draper', 'Vicente Mendoza', 'Keith Getty', 'Stuart Townend', 'Equipo Himnodia IBGI'];
const SEED_THEMES = ['Santidad de Dios', 'Trinidad', 'Adoración', 'Confianza', 'Soberanía de Dios', 'Perseverancia', 'Creación', 'Alabanza', 'Providencia', 'Evangelio', 'Cristología', 'Gracia'];

type UploadMeta = { label: string; kind: 'score' | 'chords' | 'audio' };
type DriveResourceMeta = UploadMeta & { url: string };

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });

  await ensureCatalogSchema();
  const db = getDb();
  const [hymnRows, contributorRows, themeRows] = await Promise.all([
    db.select().from(songs).where(eq(songs.published, true)).orderBy(desc(songs.createdAt)).all(),
    db.select({ name: contributors.name }).from(contributors).orderBy(asc(contributors.name)).all(),
    db.select({ name: themes.name }).from(themes).orderBy(asc(themes.name)).all(),
  ]);
  const result = await Promise.all(hymnRows.map(async hymn => {
    const [people, hymnThemes, files] = await Promise.all([
      db.select({ name: contributors.name, role: songContributors.role, position: songContributors.position })
        .from(songContributors).innerJoin(contributors, eq(songContributors.contributorId, contributors.id))
        .where(eq(songContributors.songId, hymn.id)).orderBy(asc(songContributors.position)).all(),
      db.select({ name: themes.name }).from(songThemes).innerJoin(themes, eq(songThemes.themeId, themes.id))
        .where(eq(songThemes.songId, hymn.id)).orderBy(asc(themes.name)).all(),
      db.select().from(resources).where(eq(resources.songId, hymn.id)).orderBy(asc(resources.id)).all(),
    ]);
    const authors = people.filter(person => person.role === 'author').map(person => person.name);
    const translator = people.find(person => person.role === 'translator')?.name ?? hymn.translator ?? '';
    return {
      id: `db-${hymn.id}`,
      title: hymn.title,
      originalTitle: hymn.originalTitle ?? '',
      authors: authors.length ? authors : splitList(hymn.author),
      translator,
      year: hymn.yearWritten,
      key: hymn.musicalKey ?? '',
      keyName: hymn.musicalKey ? keyName(hymn.musicalKey) : '',
      bpm: hymn.bpm,
      themes: hymnThemes.length ? hymnThemes.map(theme => theme.name) : splitList(hymn.theme ?? ''),
      musicians: hymn.instrumentation ?? '',
      scripture: hymn.scripture ?? '',
      history: hymn.history ?? '',
      lyric: hymn.lyrics.split(/\r?\n/).filter(Boolean),
      category: hymn.category === 'praise' ? 'worship' : hymn.category,
      youtubeUrl: hymn.youtubeUrl,
      resources: files.filter(file => file.kind !== 'video').map(file => ({
        label: file.label,
        kind: file.kind === 'audio' ? 'AUDIO' : 'PDF',
        meta: file.externalUrl ? (file.kind === 'audio' ? 'Audio en Google Drive' : 'Archivo en Google Drive') : file.kind === 'audio' ? 'Audio subido' : file.kind === 'chords' ? 'Cifrado o acordes' : 'Partitura PDF',
        url: file.objectKey ? `/api/resources/${file.id}` : file.externalUrl,
        external: Boolean(file.externalUrl && !file.objectKey),
      })),
    };
  }));
  return NextResponse.json({ songs: result, catalogs: {
    titles: uniqueCaseInsensitive([...SEED_TITLES, ...hymnRows.map(hymn => hymn.title)]),
    contributors: uniqueCaseInsensitive([...SEED_CONTRIBUTORS, ...contributorRows.map(row => row.name)]),
    themes: uniqueCaseInsensitive([...SEED_THEMES, ...themeRows.map(row => row.name)]),
  } }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });

  await ensureCatalogSchema();
  const db = getDb();
  const authorization = await ensureEditor(user);
  if (!authorization.ok) return NextResponse.json({ error: authorization.error }, { status: 403 });

  let form: FormData;
  try { form = await request.formData(); }
  catch { return NextResponse.json({ error: 'No pudimos leer el formulario.' }, { status: 400 }); }

  const title = field(form, 'title', 160);
  const originalTitle = field(form, 'originalTitle', 180, false);
  const authorNames = uniqueList(field(form, 'authors', 500, false));
  const translator = field(form, 'translator', 160, false);
  const year = optionalNumberField(form, 'year', 500, new Date().getFullYear() + 1);
  const requestedCategory = field(form, 'category', 20, false);
  const category = (CATEGORIES.has(requestedCategory) ? requestedCategory : 'hymn') as 'hymn' | 'worship' | 'exaltation';
  const instrumentation = field(form, 'instrumentation', 40, false);
  const musicalKey = field(form, 'musicalKey', 12, false);
  const bpm = optionalNumberField(form, 'bpm', 30, 260);
  const scripture = field(form, 'scripture', 180, false);
  const themeNames = uniqueList(field(form, 'themes', 500, false));
  const lyrics = field(form, 'lyrics', 20000, false);
  const history = field(form, 'history', 12000, false);
  const youtubeUrl = safeYouTubeUrl(field(form, 'youtubeUrl', 500, false));
  if (!title) return NextResponse.json({ error: 'Escribe el nombre del himno.' }, { status: 422 });
  if (year === 'invalid' || bpm === 'invalid') return NextResponse.json({ error: 'Revisa el año y el tempo; deben ser números dentro del rango indicado.' }, { status: 422 });
  if (instrumentation && !PARTICIPATION.has(instrumentation)) return NextResponse.json({ error: 'La participación seleccionada no es válida.' }, { status: 422 });
  if (form.get('youtubeUrl') && !youtubeUrl) return NextResponse.json({ error: 'La referencia debe ser un enlace válido de YouTube.' }, { status: 422 });

  const normalizedTitle = normalizeForComparison(title);
  const existingTitles = await db.select({ title: songs.title }).from(songs).all();
  const duplicate = [...SEED_TITLES, ...existingTitles.map(item => item.title)].some(item => normalizeForComparison(item) === normalizedTitle);
  if (duplicate) return NextResponse.json({ error: 'Ya existe un himno con este nombre. Selecciónalo en la biblioteca o usa un título que lo distinga.' }, { status: 409 });

  const files = form.getAll('files').filter((item): item is File => item instanceof File && item.size > 0);
  let uploadMeta: UploadMeta[] = [];
  try { uploadMeta = JSON.parse(String(form.get('resourceMeta') ?? '[]')); }
  catch { return NextResponse.json({ error: 'Los datos de los recursos no son válidos.' }, { status: 422 }); }
  let requestedDriveResources: DriveResourceMeta[] = [];
  try { requestedDriveResources = JSON.parse(String(form.get('driveResources') ?? '[]')); }
  catch { return NextResponse.json({ error: 'Los enlaces de Google Drive no son válidos.' }, { status: 422 }); }
  if (!Array.isArray(uploadMeta) || !Array.isArray(requestedDriveResources)) return NextResponse.json({ error: 'Los datos de los recursos no son válidos.' }, { status: 422 });
  if (files.length > MAX_FILES || files.length !== uploadMeta.length) return NextResponse.json({ error: `Puedes subir hasta ${MAX_FILES} recursos por himno.` }, { status: 422 });
  for (let index = 0; index < files.length; index++) {
    const file = files[index]; const meta = uploadMeta[index];
    if (!meta || !RESOURCE_KINDS.has(meta.kind) || !clean(meta.label, 120)) return NextResponse.json({ error: 'Revisa el nombre y tipo de cada recurso.' }, { status: 422 });
    const isAudio = meta.kind === 'audio';
    if (isAudio ? !AUDIO_TYPES.has(file.type) || file.size > AUDIO_LIMIT : !PDF_TYPES.has(file.type) || file.size > PDF_LIMIT) {
      return NextResponse.json({ error: `El archivo “${file.name}” no tiene un formato o tamaño permitido.` }, { status: 422 });
    }
  }
  if (requestedDriveResources.length > MAX_DRIVE_RESOURCES) return NextResponse.json({ error: `Puedes añadir hasta ${MAX_DRIVE_RESOURCES} enlaces de Google Drive por himno.` }, { status: 422 });
  const driveResources: DriveResourceMeta[] = [];
  const driveIds = new Set<string>();
  for (const item of requestedDriveResources) {
    const label = clean(String(item?.label ?? ''), 120);
    const kind = String(item?.kind ?? '') as DriveResourceMeta['kind'];
    const drive = safeDriveFileUrl(String(item?.url ?? ''));
    if (!label || !RESOURCE_KINDS.has(kind) || !drive) return NextResponse.json({ error: 'Revisa el nombre, tipo y enlace de cada recurso de Google Drive.' }, { status: 422 });
    if (driveIds.has(drive.id)) return NextResponse.json({ error: `El archivo de Drive “${label}” está repetido.` }, { status: 422 });
    driveIds.add(drive.id); driveResources.push({ label, kind, url: drive.url });
  }

  const createdAt = new Date();
  const inserted = await db.insert(songs).values({
    title, originalTitle: originalTitle || null, yearWritten: year, author: authorNames.join(', '), translator: translator || null,
    category, theme: themeNames.join(', '), history, instrumentation, scripture, musicalKey, bpm, lyrics,
    youtubeUrl, published: true, createdBy: user.userId, createdAt,
  }).returning({ id: songs.id }).get();

  const objectKeys: string[] = [];
  try {
    let position = 0;
    for (const name of authorNames) { await linkContributor(inserted.id, name, 'author', position++); }
    if (translator) await linkContributor(inserted.id, translator, 'translator', 0);
    for (const name of themeNames) await linkTheme(inserted.id, name);
    for (let index = 0; index < files.length; index++) {
      const file = files[index]; const meta = uploadMeta[index];
      const objectKey = `hymns/${inserted.id}/${crypto.randomUUID()}`;
      await env.FILES.put(objectKey, file.stream(), { httpMetadata: { contentType: file.type }, customMetadata: { originalName: file.name } });
      objectKeys.push(objectKey);
      await db.insert(resources).values({ songId: inserted.id, kind: meta.kind, label: clean(meta.label, 120), objectKey, mimeType: file.type, createdAt }).run();
    }
    for (const resource of driveResources) await db.insert(resources).values({ songId: inserted.id, kind: resource.kind, label: resource.label, externalUrl: resource.url, mimeType: resource.kind === 'audio' ? 'audio/mpeg' : 'application/pdf', createdAt }).run();
    await db.insert(auditLog).values({ actorId: user.userId, action: 'song.created', entityType: 'song', entityId: String(inserted.id), details: JSON.stringify({ title, uploadedResources: files.length, driveResources: driveResources.length }), createdAt }).run();
  } catch (error) {
    await Promise.allSettled(objectKeys.map(key => env.FILES.delete(key)));
    await db.delete(songs).where(eq(songs.id, inserted.id)).run();
    console.error('Failed to create hymn', error);
    return NextResponse.json({ error: 'No pudimos guardar el himno completo. No se conservaron datos parciales.' }, { status: 500 });
  }
  return NextResponse.json({ id: `db-${inserted.id}`, message: 'Himno publicado correctamente.' }, { status: 201 });

  async function linkContributor(songId: number, name: string, role: 'author' | 'translator', position: number) {
    let contributor = await db.select({ id: contributors.id }).from(contributors).where(sql`lower(trim(${contributors.name})) = ${name.trim().toLowerCase()}`).get();
    if (!contributor) {
      await db.insert(contributors).values({ name }).onConflictDoNothing({ target: contributors.name }).run();
      contributor = await db.select({ id: contributors.id }).from(contributors).where(eq(contributors.name, name)).get();
    }
    if (!contributor) throw new Error('Contributor was not persisted');
    await db.insert(songContributors).values({ songId, contributorId: contributor.id, role, position }).onConflictDoNothing().run();
  }
  async function linkTheme(songId: number, name: string) {
    const slug = slugify(name);
    let theme = await db.select({ id: themes.id }).from(themes).where(eq(themes.slug, slug)).get();
    if (!theme) {
      await db.insert(themes).values({ name, slug }).onConflictDoNothing().run();
      theme = await db.select({ id: themes.id }).from(themes).where(eq(themes.slug, slug)).get();
    }
    if (!theme) throw new Error('Theme was not persisted');
    await db.insert(songThemes).values({ songId, themeId: theme.id }).onConflictDoNothing().run();
  }
}

async function ensureEditor(user: { userId: string; email: string; displayName: string }) {
  const db = getDb();
  let record = await db.select().from(users).where(eq(users.id, user.userId)).get();
  if (!record) {
    const anyUser = await db.select({ id: users.id }).from(users).limit(1).get();
    if (anyUser) return { ok: false, error: 'Tu cuenta todavía no tiene permiso para crear himnos.' };
    const names = user.displayName.trim().split(/\s+/);
    await db.insert(users).values({ id: user.userId, email: user.email, firstName: names[0] || 'Administrador', lastName: names.slice(1).join(' ') || 'IBGI', status: 'active', role: 'admin', createdAt: new Date(), lastLoginAt: new Date() }).run();
    record = await db.select().from(users).where(eq(users.id, user.userId)).get();
  }
  const allowed = record?.status === 'active' && (record.role === 'admin' || record.role === 'leader');
  return allowed ? { ok: true as const } : { ok: false as const, error: 'Tu rol no permite crear himnos.' };
}

function field(form: FormData, name: string, max: number, required = true) { const value = clean(String(form.get(name) ?? ''), max); return required && !value ? '' : value; }
function clean(value: string, max: number) { return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max); }
function optionalNumberField(form: FormData, name: string, min: number, max: number): number | null | 'invalid' { const raw = String(form.get(name) ?? '').trim(); if (!raw) return null; const value = Number(raw); return Number.isInteger(value) && value >= min && value <= max ? value : 'invalid'; }
function uniqueList(value: string) { return uniqueCaseInsensitive(value.split(/[,;\n]/).map(item => clean(item, 120)).filter(Boolean)).slice(0, 12); }
function uniqueCaseInsensitive(values: string[]) { const seen = new Set<string>(); return values.filter(value => { const key = normalizeForComparison(value); if (!key || seen.has(key)) return false; seen.add(key); return true; }); }
function normalizeForComparison(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('es'); }
function slugify(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 100); }
function splitList(value: string) { return value.split(',').map(item => item.trim()).filter(Boolean); }
function safeYouTubeUrl(value: string) { if (!value) return null; try { const url = new URL(value); return url.protocol === 'https:' && ['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname) ? url.toString() : null; } catch { return null; } }
function safeDriveFileUrl(value: string) { try { const url = new URL(value); if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') return null; const match = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})(?:\/|$)/); const id = match?.[1] ?? url.searchParams.get('id'); if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id)) return null; return { id, url: `https://drive.google.com/file/d/${id}/view` }; } catch { return null; } }
function keyName(value: string) { const names: Record<string, string> = { C: 'DO', 'C♯': 'DO SOSTENIDO', D: 'RE', 'E♭': 'MI BEMOL', E: 'MI', F: 'FA', 'F♯': 'FA SOSTENIDO', G: 'SOL', 'A♭': 'LA BEMOL', A: 'LA', 'B♭': 'SI BEMOL', B: 'SI' }; return names[value] ?? value; }
