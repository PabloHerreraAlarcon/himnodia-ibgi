import { env } from 'cloudflare:workers';
import { type NextRequest, NextResponse } from 'next/server';
import { getAccessContext } from '../../../permissions';
import { SONG_USAGE_AGGREGATE_SQL, type SongUsageAggregate } from '../../../../lib/song-usage-aggregate';

export const dynamic = 'force-dynamic';
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function GET(request: NextRequest) {
  const access = await getAccessContext({ request });
  if (!access.user) return json({ error: 'Debes iniciar sesión.' }, 401);
  if (!access.canEdit) return json({ error: 'Tu rol no permite consultar estadísticas.' }, 403);
  const params = request.nextUrl.searchParams;
  const from = params.has('from') ? Number(params.get('from')) : null;
  const to = Number(params.get('to'));
  const kind = params.get('kind') ?? 'all';
  if (!params.has('to') || !Number.isFinite(to) || (from !== null && (!Number.isFinite(from) || from > to)) || !['all', 'service', 'conference', 'special'].includes(kind)) return json({ error: 'Filtros no válidos.' }, 400);
  const rows = await env.DB.prepare(SONG_USAGE_AGGREGATE_SQL).bind(from, to, kind).all<SongUsageAggregate>();
  return json({ items: rows.results });
}
