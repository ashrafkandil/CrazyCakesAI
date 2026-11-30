// Replicates the two queries Android's ThemeRepository runs, to see how many
// themes the real Turso DB returns and whether the app_themes join succeeds.
// No secrets printed. Only reads via the same libsql client the app uses.
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
for (const name of [".env.local", ".env"]) {
  try {
    for (const line of readFileSync(root + name, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!m) continue;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
  } catch {}
}

const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });

// Exact full query Android's ThemeRepository.loadThemesFromTurso() runs:
const full = `SELECT id, name, primary_color, primary_foreground, secondary_color, secondary_foreground,
       background, surface, muted, muted_foreground, border, gold, overlay, blush, is_default, sort
       FROM themes ORDER BY sort, id`;
try {
  const all = await db.execute({ sql: full });
  console.log("FULL theme query OK — rows:", all.rows.length);
  all.rows.forEach((r) => console.log("  #", r.id, r.name, "default=", r.is_default, "blush=", r.blush, "overlay=", r.overlay));
} catch (e) {
  console.log("FULL theme query FAILED:", e.message);
}
// Show actual schema columns so we can see if a selected column is missing
const cols = await db.execute({ sql: "PRAGMA table_info(themes)" });
console.log("themes table columns:");
cols.rows.forEach((r) => console.log("  ", r.name, r.type));

const sel = await db.execute({ sql: "SELECT t.id FROM themes t JOIN app_themes a ON a.default_theme_id = t.id WHERE a.app_id = ? LIMIT 1", args: ["android"] });
console.log("android selected theme id:", sel.rows[0]?.id ?? "(none)");

const appThemes = await db.execute({ sql: "SELECT app_id, default_theme_id FROM app_themes" });
console.log("app_themes rows:");
appThemes.rows.forEach((r) => console.log("  ", r.app_id, "->", r.default_theme_id));
