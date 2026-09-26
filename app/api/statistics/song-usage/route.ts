import { env } from 'cloudflare:workers';
import { type NextRequest, NextResponse } from 'next/server';
import { getAccessContext } from '../../../permissions';
import { decodeSongUsageCursor, encodeSongUsageCursor, songUsagePageLimit, SONG_USAGE_PAGE_LIMIT } from '../../../../lib/song-usage-pagination';
import { buildSongUsagePageQuery } from '../../../../lib/song-usage-page-query';
import { repertoireEventPath } from '../../../../lib/repertoire-paths';

export const dynamic = 'force-dynamic';

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function GET(request: NextRequest) {
  const access = await getAccessContext({ request });
  if (!access.user) return json({ error: 'Debes iniciar sesión.' }, 401);
  if (!access.canEdit) return json({ error: 'Tu rol no permite consultar estadísticas.' }, 403);

  const params = request.nextUrl.searchParams;
  const songId = Number(params.get('songId'));
  if (!Number.isSafeInteger(songId) || songId <= 0) return json({ error: 'Canción no válida.' }, 400);
  const cursorValue = params.get('cursor');
  const cursor = decodeSongUsageCursor(cursorValue);
  if (cursorValue && !cursor) return json({ error: 'Cursor no válido.' }, 400);
  const requestedLimit = Number(params.get('limit') ?? SONG_USAGE_PAGE_LIMIT);
  if (!Number.isFinite(requestedLimit)) return json({ error: 'Límite no válido.' }, 400);
  const from = params.has('from') ? Number(params.get('from')) : undefined;
  const to = params.has('to') ? Number(params.get('to')) : undefined;
  const kind = params.get('kind') ?? 'all';
  if ((from !== undefined && !Number.isFinite(from)) || (to !== undefined && !Number.isFinite(to)) || (from !== undefined && to !== undefined && from > to) || !['all', 'service', 'conference', 'special'].includes(kind)) {
    return json({ error: 'Filtros no válidos.' }, 400);
  }
  const query = buildSongUsagePageQuery(songId, cursor, requestedLimit, { from, to, kind });
  const rows = await env.DB.prepare(query.sql).bind(...query.params).all<{
    event_song_id: number;
    event_id: number;
    event_title: string;
    event_kind: string;
    starts_at: number;
    outcome: string | null;
  }>();
  const safeLimit = songUsagePageLimit(requestedLimit);
  const results = rows.results ?? [];
  const page = results.slice(0, safeLimit);
  const last = page.at(-1);
  return NextResponse.json({
    items: page.map(row => ({
      eventSongId: row.event_song_id,
      eventId: row.event_id,
      eventTitle: row.event_title,
      eventKind: row.event_kind,
      startsAt: new Date(Number(row.starts_at) * 1000).toISOString(),
      eventPath: repertoireEventPath({ id: Number(row.event_id), startsAt: new Date(Number(row.starts_at) * 1000) }),
      status: row.outcome ?? 'pending',
    })),
    nextCursor: results.length > safeLimit && last
      ? encodeSongUsageCursor({ startsAt: Number(last.starts_at), eventSongId: Number(last.event_song_id) }) : null,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
