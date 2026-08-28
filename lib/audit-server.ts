import { and, eq, or, sql } from 'drizzle-orm';
import { getDb } from '../db';
import { auditLog, users } from '../db/schema';
import type { AuditDetails } from './audit';

export async function recordAudit(input: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: AuditDetails;
  createdAt?: Date;
}) {
  await getDb().insert(auditLog).values({
    actorId: input.actorId ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    details: input.details ? JSON.stringify(input.details) : null,
    createdAt: input.createdAt ?? new Date(),
  }).run();
}

export async function findMemberForAudit(identity: { userId: string; email?: string | null }) {
  const normalizedEmail = identity.email?.trim().toLowerCase();
  return getDb().select({ id: users.id }).from(users).where(and(
    sql`${users.status} != 'suspended'`,
    normalizedEmail
      ? or(eq(users.authSubject, identity.userId), sql`lower(trim(${users.email})) = ${normalizedEmail}`)
      : eq(users.authSubject, identity.userId),
  )).get();
}
