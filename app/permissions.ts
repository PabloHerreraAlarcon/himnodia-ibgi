import { eq, sql } from 'drizzle-orm';
import { getDb } from '../db';
import { ensureCatalogSchema } from '../db/ensure-schema';
import { users } from '../db/schema';
import { type NextRequest, type NextResponse } from 'next/server';
import { getAuthUser } from './auth/server';
import { buildAuthenticatedUserIdentity, userDisplayName, type AuthenticatedUserIdentity } from '../lib/user-profile';

export type AppRole = 'admin' | 'coordinator' | 'musician' | 'viewer';

export type AccessContext = {
  user: Awaited<ReturnType<typeof getAuthUser>>;
  member: typeof users.$inferSelect | null;
  role: AppRole | null;
  canViewPrivate: boolean;
  canViewDirectorNotes: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  identity: AuthenticatedUserIdentity | null;
};

export async function getAccessContext({ claimInvite = true, request, response }: { claimInvite?: boolean; request?: NextRequest; response?: NextResponse } = {}): Promise<AccessContext> {
  const user = await getAuthUser(request, response);
  if (!user) return emptyAccess(null);
  await ensureCatalogSchema();
  const db = getDb();
  let member = await db.select().from(users).where(eq(users.authSubject, user.userId)).get() ?? null;

  if (!member && claimInvite) {
    const invited = await db.select().from(users)
      .where(sql`lower(trim(${users.email})) = ${user.email.trim().toLowerCase()} AND (${users.authSubject} IS NULL OR ${users.authSubject} = ${user.userId})`)
      .get();
    if (invited) {
      try {
        await db.update(users).set({ authSubject: user.userId, status: invited.status === 'invited' ? 'active' : invited.status, lastLoginAt: new Date() }).where(eq(users.id, invited.id)).run();
      } catch {
        // Una activación concurrente puede completar primero; releemos el vínculo estable.
      }
      member = await db.select().from(users).where(eq(users.authSubject, user.userId)).get() ?? null;
    }
  }

  if (member?.status === 'active' && (!member.lastLoginAt || Date.now() - member.lastLoginAt.getTime() >= 15 * 60 * 1000)) {
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, member.id)).run();
  }
  const role = member?.status === 'active' ? normalizeRole(member.role) : null;

  if (member?.status === 'active') {
    const canonicalDisplayName = userDisplayName(member.firstName, member.lastName);
    user.displayName = canonicalDisplayName;
    user.fullName = canonicalDisplayName;
  }

  const identity = buildAuthenticatedUserIdentity({
    id: member?.id ?? user.userId,
    firstName: member?.firstName,
    lastName: member?.lastName,
    displayName: user.displayName,
    email: member?.email ?? user.email,
    role,
    photoUrl: member ? '/api/profile/avatar' : null,
  });

  return {
    user,
    member,
    role,
    canViewPrivate: role === 'admin' || role === 'coordinator' || role === 'musician',
    canViewDirectorNotes: role === 'admin' || role === 'coordinator',
    canEdit: role === 'admin' || role === 'coordinator',
    isAdmin: role === 'admin',
    identity,
  };
}

export function normalizeRole(value: string): AppRole | null {
  if (value === 'admin') return 'admin';
  if (value === 'coordinator' || value === 'leader') return 'coordinator';
  if (value === 'musician') return 'musician';
  if (value === 'viewer') return 'viewer';
  return null;
}

function emptyAccess(user: AccessContext['user']): AccessContext {
  return { user, member: null, role: null, canViewPrivate: false, canViewDirectorNotes: false, canEdit: false, isAdmin: false, identity: null };
}
