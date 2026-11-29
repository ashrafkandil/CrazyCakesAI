// Prints what image/video src values the RUNNING APP actually reads (Turso DB),
// plus sample reachability checks against the public R2 base. No secrets touched.
// Usage: node scripts/diag-image-srcs.mjs
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
function loadDotEnv(file) {
  try {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!m) continue;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
  } catch {}
}
loadDotEnv(root + ".env.local");

const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });

const count = await db.execute({ sql: "SELECT COUNT(*) AS n FROM images" });
console.log("images rows:", count.rows[0].n);

const samples = await db.execute({ sql: "SELECT id, src, featured FROM images ORDER BY (featured = 0), sort, id LIMIT 6" });
console.log("\nimage src samples (featured first):");
for (const r of samples.rows) console.log(`  #${r.id} featured=${r.featured}  ${r.src}`);

const vids = await db.execute({ sql: "SELECT id, src FROM videos ORDER BY id LIMIT 3" });
console.log("\nvideo src samples:");
for (const r of vids.rows) console.log(`  #${r.id}  ${r.src}`);

const hosts = await db.execute({ sql: "SELECT distinct(substr(src, 9, 40)) AS host FROM images WHERE src LIKE 'http%' LIMIT 10" });
console.log("\ndistinct host prefixes used in images.src:");
hosts.rows.forEach((r) => console.log("  ", r.host));

// Reachability: HEAD the first 3 unique sample URLs + one known-good path
const urls = [...new Set(samples.rows.map((r) => r.src).filter(Boolean))].slice(0, 3);
console.log("\nreachability (public URLs — 200/404 means the host resolves, 403/404 details matter):");
for (const u of urls) {
  try {
    const res = await fetch(u, { method: "HEAD", redirect: "follow" });
    console.log(`  ${res.status}  ${u}`);
  } catch (e) {
    console.log(`  FAIL (${e.message})  ${u}`);
  }
}
