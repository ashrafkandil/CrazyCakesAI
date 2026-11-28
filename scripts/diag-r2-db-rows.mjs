// Diagnoses which R2 settings rows the RUNNING APP actually reads.
// Connects to the same Turso DB the app uses (.env.local), runs the same
// query as src/lib/r2-upload.ts, and prints only LENGTHS + SHA-256
// fingerprints of values — never the raw secrets.
//
// Also cross-checks against the secret you screenshotted earlier, so we can
// see if (a) there are duplicate/stale rows, or (b) the app's DB differs from
// the one you browsed.
import { createHash } from "node:crypto";
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// "../" against the script's own URL resolves to the project root (the script lives in scripts/)
const root = fileURLToPath(new URL("../", import.meta.url));

function loadDotEnv(file) {
  try {
    const text = readFileSync(file, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!m) continue;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
  } catch { /* no file */ }
}
loadDotEnv(`${root}/.env.local`);
loadDotEnv(`${root}/.env`);

const url = process.env.TURSO_DATABASE_URL || "(not set)";
// Show the URL with the auth host masked so you can confirm which instance the app is hitting
console.log("TURSO_DATABASE_URL:", url.replace(/:\/\/[^@]*@/, "://***@").replace(/token=.*/, "token=***"));

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

// The current secret you pasted, to cross-check fingerprints
const expectedSecret = "d7f5196bd6533f74524e5c9915d85ab0f540d5f67a323f42bf3c0b6ac2a52fb6";
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
console.log("current secret (as pasted): len", expectedSecret.length, "sha256[:16]", sha(expectedSecret));

const rows = await db.execute({
  sql: "SELECT rowid, key, value FROM content WHERE key IN (?, ?, ?, ?, ?)",
  args: [
    "settings.CLOUDFLARE_ACCOUNT_ID",
    "settings.R2_ACCESS_KEY_ID",
    "settings.R2_SECRET_ACCESS_KEY",
    "settings.R2_BUCKET_NAME",
    "settings.R2_PUBLIC_BASE_URL",
  ],
});

console.log("\nAll rows the app query returns (rowid | key | value length | sha256[:16] of value):");
for (const r of rows.rows) {
  const v = String(r.value ?? "");
  console.log(`  ${String(r.rowid ?? "?").padEnd(5)} ${r.key}  len=${v.length}  ${sha(v)}`);
}

// Reproduce the app's resolution exactly (src/lib/r2-upload.ts lines 23-27):
// last row per key wins.
const settings = {};
for (const r of rows.rows) {
  settings[r.key] = String(r.value ?? "").trim();
}
const appSecret = settings["settings.R2_SECRET_ACCESS_KEY"];
console.log(`\nEffective secret the app signs with: len=${appSecret.length} sha256[:16]=${sha(appSecret)}`);
console.log(appSecret === expectedSecret ? "  → SAME as the pasted secret" : "  → DIFFERENT from the pasted secret (stale/duplicate row, or different DB)");
