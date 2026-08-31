import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export function getDb() {
  if (!env.DB) {
    throw new Error(
      'Cloudflare D1 binding `DB` is unavailable. Verify the D1 binding in wrangler.jsonc or let the Cloudflare runtime inject the configured binding before using the database.',
    );
  }

  return drizzle(env.DB, { schema });
}
