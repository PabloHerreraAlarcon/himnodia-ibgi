import { and, eq, isNull, sql } from 'drizzle-orm';

import { getDb } from '../db';
import { ensureCatalogSchema } from '../db/ensure-schema';
import { songs } from '../db/schema';

export type EditorialCounts = {
  withNotes: number;
  requiresAttention: number;
  drafts: number;
  archived: number;
  trash: number;
};

const emptyCounts: EditorialCounts = { withNotes: 0, requiresAttention: 0, drafts: 0, archived: 0, trash: 0 };

export async function getEditorialCounts(access: { canEdit: boolean; canViewDirectorNotes: boolean }): Promise<EditorialCounts> {
  if (!access.canEdit) return emptyCounts;
  await ensureCatalogSchema();
  const db = getDb();
  const active = and(eq(songs.published, true), isNull(songs.archivedAt), isNull(songs.deletedAt));
  const row = await db.select({
    withNotes: access.canViewDirectorNotes
      ? sql<number>`count(case when ${active} and length(trim(coalesce(${songs.directorNotes}, ''))) > 0 then 1 else null end)`
      : sql<number>`0`,
    requiresAttention: access.canViewDirectorNotes
      ? sql<number>`count(case when ${active} and ${songs.requiresAttention} = 1 then 1 else null end)`
      : sql<number>`0`,
    drafts: sql<number>`count(case when ${songs.published} = 0 and ${songs.archivedAt} is null and ${songs.deletedAt} is null then 1 else null end)`,
    archived: sql<number>`count(case when ${songs.archivedAt} is not null and ${songs.deletedAt} is null then 1 else null end)`,
    trash: sql<number>`count(case when ${songs.deletedAt} is not null then 1 else null end)`,
  }).from(songs).get();

  return {
    withNotes: Number(row?.withNotes ?? 0),
    requiresAttention: Number(row?.requiresAttention ?? 0),
    drafts: Number(row?.drafts ?? 0),
    archived: Number(row?.archived ?? 0),
    trash: Number(row?.trash ?? 0),
  };
}
