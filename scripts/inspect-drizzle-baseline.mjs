import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { generateSQLiteDrizzleJson } from 'drizzle-kit/api';

// Serializer only: no migration generator, database connection or file output.
const hooks = registerHooks({ resolve(specifier, context, next) {
  if (context.parentURL?.endsWith('/db/schema.ts') && specifier === '../lib/event-kinds') {
    return next('../lib/event-kinds.ts', context);
  }
  return next(specifier, context);
} });
const schema = await import('../db/schema.ts');
hooks.deregister();
const before = JSON.parse(readFileSync(new URL('../drizzle/meta/0016_snapshot.json', import.meta.url), 'utf8'));
const after = await generateSQLiteDrizzleJson(schema, before.id);
const changes = [];
for (const name of new Set([...Object.keys(before.tables), ...Object.keys(after.tables)])) {
  const previous = before.tables[name], current = after.tables[name];
  if (!previous || !current) {
    changes.push({ table: name, change: previous ? 'removed table' : 'added table' });
    continue;
  }
  for (const field of ['columns', 'indexes', 'foreignKeys', 'compositePrimaryKeys', 'uniqueConstraints', 'checkConstraints']) {
    const oldItems = previous[field] ?? {}, newItems = current[field] ?? {};
    for (const key of new Set([...Object.keys(oldItems), ...Object.keys(newItems)])) {
      if (JSON.stringify(oldItems[key]) !== JSON.stringify(newItems[key])) {
        changes.push({ table: name, field, name: key, change: !oldItems[key] ? 'added' : !newItems[key] ? 'removed' : 'changed' });
      }
    }
  }
}
console.log(JSON.stringify({ scope: 'snapshot 0016 versus current Drizzle serializer, memory only', changes, writes: 0 }, null, 2));
