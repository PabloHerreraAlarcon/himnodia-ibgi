import { env } from 'cloudflare:workers';
import { type NextRequest, NextResponse } from 'next/server';
import { auditLog } from '../../../../db/schema';
import { getDb } from '../../../../db';
import { sameOrigin } from '../../../auth/server';
import { getAccessContext } from '../../../permissions';
import {
  hasWebpSignature,
  PROFILE_IMAGE_MAX_OUTPUT_BYTES,
  profileImageKey,
} from '../../../../lib/user-profile';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const access = await getAccessContext({ request });
  if (!access.user) return new NextResponse(null, { status: 401 });
  if (!access.member || !access.role) return new NextResponse(null, { status: 403 });

  const object = await env.FILES.get(profileImageKey(access.member.id));
  if (!object) return new NextResponse(null, { status: 404 });
  return new NextResponse(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType || 'image/webp',
      'Cache-Control': 'private, no-cache, no-store, must-revalidate',
      'Content-Length': String(object.size),
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function PUT(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.member || !access.role) return NextResponse.json({ error: 'Tu cuenta no está activa.' }, { status: 403 });

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > PROFILE_IMAGE_MAX_OUTPUT_BYTES) {
    return NextResponse.json({ error: 'La foto optimizada supera el tamaño permitido.' }, { status: 413 });
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'image/webp') {
    return NextResponse.json({ error: 'La foto debe llegar optimizada en formato WebP.' }, { status: 415 });
  }

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.byteLength > PROFILE_IMAGE_MAX_OUTPUT_BYTES || !hasWebpSignature(bytes)) {
    return NextResponse.json({ error: 'El archivo WebP no es válido o supera el tamaño permitido.' }, { status: 422 });
  }

  await env.FILES.put(profileImageKey(access.member.id), bytes, {
    httpMetadata: { contentType: 'image/webp' },
    customMetadata: { ownerId: access.member.id, purpose: 'profile-avatar' },
  });
  await writeAvatarAudit(access.member.id, 'user.avatar_updated');
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.member || !access.role) return NextResponse.json({ error: 'Tu cuenta no está activa.' }, { status: 403 });

  await env.FILES.delete(profileImageKey(access.member.id));
  await writeAvatarAudit(access.member.id, 'user.avatar_removed');
  return NextResponse.json({ ok: true });
}

async function writeAvatarAudit(userId: string, action: string) {
  await getDb().insert(auditLog).values({
    actorId: userId,
    action,
    entityType: 'user',
    entityId: userId,
    createdAt: new Date(),
  }).run();
}
