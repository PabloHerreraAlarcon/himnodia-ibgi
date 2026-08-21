import { eq, sql } from 'drizzle-orm';
import { getDb } from '../db';
import { ensureCatalogSchema } from '../db/ensure-schema';
import { users } from '../db/schema';
import { getChatGPTUser } from './chatgpt-auth';

export type AppRole = 'admin' | 'coordinator' | 'musician';

export type AccessContext = {
  user: Awaited<ReturnType<typeof getChatGPTUser>>;
  member: typeof users.$inferSelect | null;
  role: AppRole | null;
  canViewPrivate: boolean;
  canEdit: boolean;
  isAdmin: boolean;
};

export async function getAccessContext({ claimInvite = true } = {}): Promise<AccessContext> {
  const user = await getChatGPTUser();
  if (!user) return emptyAccess(null);
  await ensureCatalogSchema();
  const db = getDb();
  let member = await db.select().from(users).where(eq(users.id, user.userId)).get() ?? null;

  if (!member && claimInvite) {
    const invited = await db.select().from(users)
      .where(sql`lower(trim(${users.email})) = ${user.email.trim().toLowerCase()} AND ${users.status} = 'invited'`)
      .get();
    if (invited) {
      try {
        await db.update(users).set({ id: user.userId, status: 'active', lastLoginAt: new Date() }).where(eq(users.id, invited.id)).run();
      } catch {
        // Una activación concurrente puede completar primero; releemos por el identificador estable.
      }
      member = await db.select().from(users).where(eq(users.id, user.userId)).get() ?? null;
    }
  }

  if (member?.status === 'active') {
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, member.id)).run();
  }
  const role = member?.status === 'active' ? normalizeRole(member.role) : null;
  return {
    user,
    member,
    role,
    canViewPrivate: role === 'admin' || role === 'coordinator' || role === 'musician',
    canEdit: role === 'admin' || role === 'coordinator',
    isAdmin: role === 'admin',
  };
}

export function normalizeRole(value: string): AppRole | null {
  if (value === 'admin') return 'admin';
  if (value === 'coordinator' || value === 'leader') return 'coordinator';
  if (value === 'musician') return 'musician';
  return null;
}

function emptyAccess(user: AccessContext['user']): AccessContext {
  return { user, member: null, role: null, canViewPrivate: false, canEdit: false, isAdmin: false };
}
