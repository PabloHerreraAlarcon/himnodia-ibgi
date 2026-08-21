import { env } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { getChatGPTUser } from '../../../chatgpt-auth';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { resources } from '../../../../db/schema';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getChatGPTUser();
  if (!user) return new Response('No autorizado', { status: 401 });
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return new Response('Recurso no válido', { status: 400 });
  await ensureCatalogSchema();
  const resource = await getDb().select().from(resources).where(eq(resources.id, id)).get();
  if (!resource?.objectKey) return new Response('Recurso no encontrado', { status: 404 });
  const object = await env.FILES.get(resource.objectKey);
  if (!object) return new Response('Archivo no encontrado', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('Cache-Control', 'private, max-age=300');
  headers.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(object.customMetadata?.originalName ?? resource.label)}`);
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(object.body, { headers });
}
