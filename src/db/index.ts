import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * The connection is opened on first use, not at import time.
 *
 * That matters for deployments that deliberately run without a database: the
 * reader still serves live contract reads, and only the local index reports
 * that it is unavailable.
 */

const globalForDb = globalThis as typeof globalThis & {
  __claimVerifierPool?: Pool;
  __claimVerifierDb?: NodePgDatabase;
};

export function databaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPool(): Pool {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error(
      "No database is configured. Set DATABASE_URL to enable the local index.",
    );
  }

  if (!globalForDb.__claimVerifierPool) {
    globalForDb.__claimVerifierPool = new Pool({ connectionString: databaseUrl });
  }
  return globalForDb.__claimVerifierPool;
}

export function getDb(): NodePgDatabase {
  if (!globalForDb.__claimVerifierDb) {
    globalForDb.__claimVerifierDb = drizzle(getPool());
  }
  return globalForDb.__claimVerifierDb;
}

/** Kept for anything that wants the raw pool. */
export const pool = new Proxy({} as Pool, {
  get(_target, property) {
    return Reflect.get(getPool(), property);
  },
});
