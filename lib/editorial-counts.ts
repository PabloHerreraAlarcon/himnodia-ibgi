import { and, eq, isNotNull, isNull, sql } from 'drizzle-orm';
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
  const [withNotes, requiresAttention, drafts, archived, trash] = await Promise.all([
    access.canViewDirectorNotes
      ? db.select({ count: sql<number>`count(*)` }).from(songs).where(and(active, sql`length(trim(coalesce(${songs.directorNotes}, ''))) > 0`)).get()
      : Promise.resolve({ count: 0 }),
    access.canViewDirectorNotes
      ? db.select({ count: sql<number>`count(*)` }).from(songs).where(and(active, eq(songs.requiresAttention, true))).get()
      : Promise.resolve({ count: 0 }),
    db.select({ count: sql<number>`count(*)` }).from(songs).where(and(eq(songs.published, false), isNull(songs.archivedAt), isNull(songs.deletedAt))).get(),
    db.select({ count: sql<number>`count(*)` }).from(songs).where(and(isNotNull(songs.archivedAt), isNull(songs.deletedAt))).get(),
    db.select({ count: sql<number>`count(*)` }).from(songs).where(isNotNull(songs.deletedAt)).get(),
  ]);
  return {
    withNotes: Number(withNotes?.count ?? 0),
    requiresAttention: Number(requiresAttention?.count ?? 0),
    drafts: Number(drafts?.count ?? 0),
    archived: Number(archived?.count ?? 0),
    trash: Number(trash?.count ?? 0),
  };
}
