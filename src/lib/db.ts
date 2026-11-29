import { createClient, type Client } from "@libsql/client";

// The database is durable runtime data, not code. By default it sits in ./data
// (gitignored), but setting DB_PATH points it at a persistent location outside the
// deploy folder - a mounted volume in production, a shared file in development - so
// a redeploy never replaces it and edits made with an external SQLite tool are
// picked up on the next request, with no rebuild and no reseed. The scripts in
// scripts/ resolve the same path (scripts/db-path.mjs).

// The client is created lazily on first use: `next build` collects page data
// in an environment where TURSO_DATABASE_URL may not be set (e.g. Vercel
// builds without env vars), and importing this module at build time must not
// crash. Missing credentials therefore surface only when the DB is actually
// queried - at request time, in an environment that has the vars.
let client: Client | null = null;

function getClient(): Client {
  if (!client) {
    const url = process.env["TURSO_DATABASE_URL"];
    const authToken = process.env["TURSO_AUTH_TOKEN"];
    if (!url) {
      throw new Error("TURSO_DATABASE_URL is not configured. Add it to the environment (and on Vercel: Settings > Environment Variables).");
    }
    const config = authToken ? { url, authToken } : { url };
    client = createClient(config);
  }
  return client;
}

export function db(): Client {
  return getClient();
}

export async function query(sql: string, params: any[] = []) {
  return getClient().execute({ sql, args: params });
}

export async function execute(sql: string, params: any[] = []) {
  return getClient().execute({ sql, args: params });
}

export async function batch(statements: { sql: string; args: any[] }[]) {
  return getClient().batch(statements);
}

/**
 * Get a database connection for read operations.
 */
export function getDb() {
  return getClient();
}

/**
 * Get a writable database connection.
 * This is an alias for getDb() currently, but kept for backward compatibility.
 */
export function getWritableDb() {
  return getClient();
}
