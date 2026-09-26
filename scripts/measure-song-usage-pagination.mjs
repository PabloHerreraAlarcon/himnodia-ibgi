import { takeSongUsagePage } from '../lib/song-usage-pagination.ts';

const rows = Array.from({ length: 10_000 }, (_, index) => ({
  eventSongId: index + 1,
  startsAt: 1_800_000_000 - Math.floor(index / 4),
  eventId: 100_000 + index,
  outcome: index % 5 === 0 ? 'skipped' : 'performed',
}));

const full = [...rows].sort((a, b) => b.startsAt - a.startsAt || b.eventSongId - a.eventSongId);
const firstPage = takeSongUsagePage(rows, null, 50);
const pageBytes = Buffer.byteLength(JSON.stringify(firstPage.items));
const fullBytes = Buffer.byteLength(JSON.stringify(full));
const paged = [];
let cursor = null;
let pages = 0;
let totalPageBytes = 0;
for (;;) {
  const page = takeSongUsagePage(rows, cursor, 50);
  pages += 1;
  paged.push(...page.items);
  totalPageBytes += Buffer.byteLength(JSON.stringify(page.items));
  if (!page.nextCursor) break;
  cursor = JSON.parse(Buffer.from(page.nextCursor, 'base64url').toString('utf8'));
}

console.log(JSON.stringify({
  rowsAvailable: rows.length,
  fullRowsProcessed: full.length,
  firstPageRowsProcessed: firstPage.items.length,
  firstPageBytes: pageBytes,
  fullBytes,
  firstPageReductionPercent: Number(((1 - pageBytes / fullBytes) * 100).toFixed(1)),
  exactFirstPageParity: JSON.stringify(firstPage.items) === JSON.stringify(full.slice(0, 50)),
  pages,
  allPagesCoverExactlyOnce: paged.length === rows.length && new Set(paged.map(row => row.eventSongId)).size === rows.length,
  exactAllPagesParity: JSON.stringify(paged) === JSON.stringify(full),
  totalPagedBytes: totalPageBytes,
}, null, 2));
