import { env } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { getAccessContext } from '../../../permissions';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { resources, songs } from '../../../../db/schema';

import { type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return new Response('Recurso no válido', { status: 400 });
  await ensureCatalogSchema();
  const resource = await getDb().select({ objectKey: resources.objectKey, visibility: resources.visibility, label: resources.label, published: songs.published, archivedAt: songs.archivedAt, deletedAt: songs.deletedAt })
    .from(resources).innerJoin(songs, eq(resources.songId, songs.id)).where(eq(resources.id, id)).get();
  if (!resource?.objectKey || !resource.published || resource.archivedAt || resource.deletedAt) return new Response('Recurso no encontrado', { status: 404 });
  if (resource.visibility === 'private') {
    const access = await getAccessContext({ request });
    if (!access.user) return new Response('Debes iniciar sesión', { status: 401 });
    if (!access.canViewPrivate) return new Response('No tienes acceso a este recurso', { status: 403 });
  }
  const object = await env.FILES.get(resource.objectKey);
  if (!object) return new Response('Archivo no encontrado', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('Cache-Control', resource.visibility === 'private' ? 'private, max-age=300' : 'public, max-age=300');
  headers.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(object.customMetadata?.originalName ?? resource.label)}`);
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(object.body, { headers });
}
