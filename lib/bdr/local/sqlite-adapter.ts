import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compareCanonicalStrings } from '../naming.ts';
import { isApplicationTableName } from '../validation.ts';

export interface IsolatedDatabaseContext {
  tempDir: string;
  dbPath: string;
  db: DatabaseSync;
  close: () => void;
  destroy: () => void;
}

/**
 * Escapes and quotes a SQLite identifier safely.
 * Standard SQLite identifier quoting uses double quotes, escaping any double quotes inside by doubling them.
 */
export function quoteIdentifier(name: string): string {
  if (typeof name !== 'string' || name.length === 0) {
    throw new Error('SQLite identifier must be a non-empty string');
  }
  if (name.includes('\0')) {
    throw new Error('SQLite identifier cannot contain null bytes');
  }
  return `"${name.replace(/"/g, '""')}"`;
}

/**
 * Creates an isolated temporary directory in os.tmpdir() and opens a new SQLite database.
 */
export function createIsolatedDatabase(prefix = 'himnodia-bdr-'): IsolatedDatabaseContext {
  const tmpBase = os.tmpdir();
  const tempDir = fs.mkdtempSync(path.join(tmpBase, prefix));
  const dbPath = path.join(tempDir, 'isolated.db');

  let db: DatabaseSync;
  try {
    db = new DatabaseSync(dbPath);
    // Defer/disable foreign keys during restore phase so tables can be loaded cleanly
    db.exec('PRAGMA foreign_keys = OFF;');
  } catch (err) {
    // If creation fails, clean up temp dir immediately
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore secondary cleanup errors
    }
    throw err;
  }

  let closed = false;

  const close = () => {
    if (!closed) {
      try {
        db.close();
      } finally {
        closed = true;
      }
    }
  };

  const destroy = () => {
    close();
    // Safety guard: only remove directories strictly within os.tmpdir() that match our created tempDir
    const resolvedTemp = path.resolve(tempDir);
    const resolvedBase = path.resolve(tmpBase);
    if (!resolvedTemp.startsWith(resolvedBase) || resolvedTemp === resolvedBase) {
      throw new Error(`Security guard: Refusing to delete path outside os.tmpdir(): ${resolvedTemp}`);
    }
    if (fs.existsSync(resolvedTemp)) {
      fs.rmSync(resolvedTemp, { recursive: true, force: true });
    }
  };

  return {
    tempDir,
    dbPath,
    db,
    close,
    destroy,
  };
}

/**
 * Imports SQL content from a local file into a temporary isolated SQLite database.
 * If import fails, cleanup is guaranteed before the error is rethrown.
 */
export function restoreSqlIntoTemporarySqlite(sqlPath: string): IsolatedDatabaseContext {
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`SQL file does not exist: ${sqlPath}`);
  }

  const stat = fs.statSync(sqlPath);
  if (!stat.isFile()) {
    throw new Error(`Path is not a regular file: ${sqlPath}`);
  }

  const sqlContent = fs.readFileSync(sqlPath, 'utf8');
  const context = createIsolatedDatabase();

  try {
    context.db.exec(sqlContent);
    context.db.exec('PRAGMA foreign_keys = ON;');
    return context;
  } catch (err) {
    context.destroy();
    throw err;
  }
}

/**
 * Discovers table inventory from sqlite_master, excluding internal sqlite_* tables.
 * Returns table names sorted lexicographically (English collation).
 */
export function discoverTableInventory(db: DatabaseSync): string[] {
  const query = `
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
      AND name NOT LIKE '_cf_%'
    ORDER BY name;
  `;
  const rows = db.prepare(query).all() as Array<{ name: string }>;
  const names = rows.map((r) => r.name).filter(isApplicationTableName);
  return names.sort(compareCanonicalStrings);
}

/**
 * Counts rows for each table in the inventory using safe identifier quoting.
 */
export function getTableCounts(db: DatabaseSync, inventory: string[]): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const table of inventory) {
    const quoted = quoteIdentifier(table);
    const stmt = db.prepare(`SELECT COUNT(*) as count FROM ${quoted};`);
    const row = stmt.get() as { count: number | bigint };
    counts[table] = Number(row.count);
  }

  return counts;
}

/**
 * Executes PRAGMA integrity_check on the database.
 */
export function checkSqliteIntegrity(db: DatabaseSync): string {
  const rows = db.prepare('PRAGMA integrity_check;').all() as Array<{ integrity_check: string }>;
  if (rows.length === 0) return 'empty_result';
  return rows[0].integrity_check ?? 'unknown';
}

/**
 * Executes PRAGMA foreign_key_check on the database.
 * Returns the number of violation rows.
 */
export function checkForeignKeyViolations(db: DatabaseSync): number {
  const rows = db.prepare('PRAGMA foreign_key_check;').all();
  return rows.length;
}
