import { createClient } from "@libsql/client";

// The database is durable runtime data, not code. By default it sits in ./data
// (gitignored), but setting DB_PATH points it at a persistent location outside the
// deploy folder - a mounted volume in production, a shared file in development - so
// a redeploy never replaces it and edits made with an external SQLite tool are
// picked up on the next request, with no rebuild and no reseed. The scripts in
// scripts/ resolve the same path (scripts/db-path.mjs).

const url = process.env['TURSO_DATABASE_URL']!;
const authToken = process.env['TURSO_AUTH_TOKEN']!;

export const db = createClient({ url, authToken });

export async function query(sql: string, params: any[] = []) {
  return db.execute({ sql, args: params });
}

export async function execute(sql: string, params: any[] = []) {
  return db.execute({ sql, args: params });
}

export async function batch(statements: { sql: string; args: any[] }[]) {
  return db.batch(statements);
}

/**
 * Get a database connection for read operations.
 */
export function getDb() {
  return db;
}

/**
 * Get a writable database connection.
 * This is an alias for getDb() currently, but kept for backward compatibility.
 */
export function getWritableDb() {
  return db;
}
