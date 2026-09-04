import type { DatabaseSync } from 'node:sqlite';
import {
  discoverTableInventory,
  getTableCounts,
  checkSqliteIntegrity,
  checkForeignKeyViolations,
} from './sqlite-adapter.ts';
import {
  CRITICAL_DATABASE_INVARIANTS,
  type DatabaseInvariantDefinition,
} from '../invariants.ts';

export interface InvariantCheckResult {
  id: string;
  description: string;
  passed: boolean;
  details?: string;
}

export interface RestoredDatabaseInspection {
  tableInventory: string[];
  tableCounts: Record<string, number>;
  integrityCheck: string;
  foreignKeyViolations: number;
  criticalInvariantResults: InvariantCheckResult[];
  allInvariantsPassed: boolean;
}

/**
 * Runs a single invariant against an active database connection.
 * Catches execution errors (e.g. missing tables) and reports them as a failed check
 * without throwing, so the inspector can gather full diagnostic context.
 */
export function runDatabaseInvariant(
  db: DatabaseSync,
  invariant: DatabaseInvariantDefinition
): InvariantCheckResult {
  try {
    const rows = db.prepare(invariant.sql).all() as Array<Record<string, unknown>>;

    switch (invariant.expectedResultType) {
      case 'SINGLE_ROW_OK': {
        if (rows.length !== 1) {
          return {
            id: invariant.id,
            description: invariant.description,
            passed: false,
            details: `Expected 1 row, got ${rows.length}`,
          };
        }
        const firstVal = Object.values(rows[0])[0];
        const ok = String(firstVal).toLowerCase() === 'ok';
        return {
          id: invariant.id,
          description: invariant.description,
          passed: ok,
          details: ok ? undefined : `Expected "ok", got "${String(firstVal)}"`,
        };
      }
      case 'ZERO_ROWS': {
        const passed = rows.length === 0;
        return {
          id: invariant.id,
          description: invariant.description,
          passed,
          details: passed ? undefined : `Expected 0 rows, found ${rows.length} violating row(s)`,
        };
      }
      case 'COUNT_GREATER_THAN_ZERO': {
        if (rows.length === 0) {
          return {
            id: invariant.id,
            description: invariant.description,
            passed: false,
            details: 'Query returned no rows',
          };
        }
        const count = Number(rows[0].count ?? 0);
        const passed = count > 0;
        return {
          id: invariant.id,
          description: invariant.description,
          passed,
          details: passed ? undefined : `Expected count > 0, got ${count}`,
        };
      }
      default:
        return {
          id: invariant.id,
          description: invariant.description,
          passed: false,
          details: `Unsupported expectedResultType: ${(invariant as DatabaseInvariantDefinition).expectedResultType}`,
        };
    }
  } catch (err) {
    return {
      id: invariant.id,
      description: invariant.description,
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Runs all critical invariants from lib/bdr/invariants.ts.
 */
export function runCriticalInvariants(db: DatabaseSync): InvariantCheckResult[] {
  return CRITICAL_DATABASE_INVARIANTS.map((inv) => runDatabaseInvariant(db, inv));
}

/**
 * Inspects a restored SQLite database instance:
 * 1. Dynamic table discovery from sqlite_master
 * 2. Row counts for all discovered tables
 * 3. PRAGMA integrity_check
 * 4. PRAGMA foreign_key_check
 * 5. Execution of all critical schema invariants
 */
export function inspectRestoredDatabase(db: DatabaseSync): RestoredDatabaseInspection {
  const tableInventory = discoverTableInventory(db);
  const tableCounts = getTableCounts(db, tableInventory);
  const integrityCheck = checkSqliteIntegrity(db);
  const foreignKeyViolations = checkForeignKeyViolations(db);
  const criticalInvariantResults = runCriticalInvariants(db);

  const allInvariantsPassed =
    integrityCheck === 'ok' &&
    foreignKeyViolations === 0 &&
    criticalInvariantResults.every((r) => r.passed);

  return {
    tableInventory,
    tableCounts,
    integrityCheck,
    foreignKeyViolations,
    criticalInvariantResults,
    allInvariantsPassed,
  };
}
