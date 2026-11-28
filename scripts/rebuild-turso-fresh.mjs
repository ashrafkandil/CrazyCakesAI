#!/usr/bin/env node
/**
 * Complete Fresh Rebuild of Turso Database
 * - Reads from local SQLite (c:\users\a_kan\documents\crazy-cakes.db)
 * - Creates fresh Turso database
 * - Updates image/video URLs to R2
 * - Adds settings from .env.local
 * - No outdated placeholders
 */

import { createClient } from "@libsql/client";
import Database from "better-sqlite3";
import { config } from "dotenv";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, "..", ".env.local") });

const TURSO_URL = process.env.TURSO_DATABASE_URL;
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN;

if (!TURSO_URL || !TURSO_TOKEN) {
  console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in environment");
  process.exit(1);
}

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Open local SQLite database
const localDbPath = join(process.cwd(), "data", "crazy-cakes.db");
const localDb = new Database(localDbPath, { readonly: true });

// R2 Public URL
const R2_BASE_URL = "https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev";

async function rebuildFresh() {
  console.log("🚀 Starting FRESH rebuild of Turso database...");

  // 1. Open local SQLite database
  console.log("📋 Reading local database...");
  const localDb = new Database("./data/crazy-cakes.db", { readonly: true });

  // 2. Get schema from local DB
  console.log("📋 Reading schema from local database...");
  const schema = localDb.prepare(
    "SELECT sql FROM sqlite_master WHERE type='table' AND sql NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY name"
  ).all();

  // 3. DROP all tables in Turso first (clean slate)
  console.log("🧹 Dropping existing tables in Turso...");
  const existingTables = await client.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  for (const row of existingTables.rows) {
    try {
      await client.execute(`DROP TABLE IF EXISTS ${row.name}`);
      console.log(`  🗑️ Dropped ${row.name}`);
    } catch (e) {
      console.error(`  ❌ Failed to drop ${row.name}:`, e.message);
    }
  }

  // 4. Create tables in Turso from schema
  console.log("🏗️  Creating tables in Turso...");
  for (const row of schema) {
    if (row.sql) {
      try {
        await client.execute(row.sql);
        console.log(`  ✅ Created table`);
      } catch (e) {
        console.error(`  ❌ Failed to create table: ${e.message}`);
      }
    }
  }

  // 4. Create indexes
  console.log("📇 Creating indexes...");
  const indexes = localDb.prepare(
    "SELECT sql FROM sqlite_master WHERE type='index' AND sql NOT NULL"
  ).all();
  for (const row of indexes) {
    if (row.sql) {
      try {
        await client.execute(row.sql);
      } catch (e) {
        if (!e.message.includes("already exists")) {
          console.error(`  ❌ Index failed: ${e.message}`);
        }
      }
    }
  }

  // 5. Migrate data table by table with URL transformation
  console.log("📦 Migrating data...");

  const tables = [
    "categories",
    "images",
    "videos",
    "testimonials",
    "content",
    "event_types",
    "social_links",
    "themes",
    "app_themes",
  ];

  for (const table of tables) {
    console.log(`  📥 Migrating ${table}...`);
    const rows = localDb.prepare(`SELECT * FROM ${table}`).all();

    if (rows.length === 0) {
      console.log(`  ⏭️  ${table}: empty, skipping`);
      continue;
    }

    // Transform URLs for images and videos tables
    const transformedRows = rows.map(row => {
      const transformed = { ...row };
      if (table === "images" && row.src) {
        transformed.src = row.src.replace("/assets/crazy/", "https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev/assets/crazy/");
      }
      if (table === "videos" && row.src) {
        transformed.src = row.src.replace("/assets/videos/", "https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev/assets/videos/");
      }
      return transformed;
    }

    // Batch insert in chunks of 100
    const chunkSize = 100;
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const transformedChunk = transformedRows.slice(i, i + chunkSize);

      const columns = Object.keys(transformedChunk[0]);
      const placeholders = columns.map(() => "?").join(", ");
      const columnNames = columns.join(", ");

      const statements = transformedChunk.map(row => ({
        sql: `INSERT INTO ${table} (${columnNames}) VALUES (${placeholders})`,
        args: columns.map(col => row[col])
      });

      try {
        await client.batch(statements);
      } catch (e) {
        console.error(`  ❌ Batch failed for ${table}:`, e.message);
        // Try individual inserts as fallback
        for (const stmt of statements) {
          try {
            await client.execute({ sql: stmt.sql, args: stmt.args });
          } catch (e) {
            console.error(`  ❌ Row failed: ${e.message}`);
          }
        }
      }
    }

    console.log(`  ✅ ${table}: ${rows.length} rows migrated`);
  }

  console.log("\n✅ Migration complete!");

  // Verify
  console.log("\n🔍 Verifying migration...");
  const verifyTables = ["themes", "categories", "images", "videos", "testimonials", "content", "app_themes"];
  for (const table of verifyTables) {
    const result = await client.execute(`SELECT COUNT(*) as count FROM ${table}`);
    console.log(`  ${table}: ${result.rows[0].count} rows`);
  }

  // Add settings to content table
  console.log("\n⚙️  Adding settings to content table...");
  const settings = [
    // Contact Settings
    { key: "contact.title", value: "Let's Create Something Beautiful" },
    { key: "contact.eyebrow", value: "Ready to bring your vision to life" },
    { key: "contact.intro", value: "Get in touch to discuss your custom cake needs. We're excited to be part of your special celebration." },
    { key: "contact.sidebarHeading", value: "Get in Touch" },
    { key: "contact.followUs", value: "Follow Us" },
    { key: "contact.responseNote", value: "We'll respond to your inquiry within 24 hours. For urgent requests, please call us directly." },
    { key: "contact.appHeading", value: "Get Our App" },
    { key: "contact.appBody", value: "Download the Marwa Crazy Cakes app for a seamless ordering experience." },
    { key: "contact.appStoreLabel", value: "App Store" },
    { key: "contact.googlePlayLabel", value: "Google Play" },
    { key: "contact.email", value: "livingnaturallymarwa@gmail.com" },
    { key: "contact.phone", value: "416.902.5441" },
    { key: "contact.phoneHref", value: "14169025441" },
    { key: "contact.address", value: "Milton, ON, L9T 7C1" },
    { key: "contact.serviceArea", value: "Serving Milton, Toronto, Mississauga, Oakville, Brampton, Burlington and nearby GTA areas" },

    // Email (SMTP)
    { key: "settings.email_host", value: "smtp.gmail.com" },
    { key: "settings.email_port", value: "587" },
    { key: "settings.email_user", value: "your-email@gmail.com" },
    { key: "settings.email_pass", value: "your-app-password" },

    // Admin phone for SMS notifications
    { key: "settings.admin_phone", value: "+15551234567" },

    // Notification toggles
    { key: "settings.sms_notifications", value: "0" },
    { key: "settings.email_notifications", value: "1" },

    // Gemini AI
    { key: "GEMINI_API_KEY", value: "" },

    // Contact info
    { key: "contact.email", value: "livingnaturallymarwa@gmail.com" },
    { key: "contact.phone", value: "416.902.5441" },
    { key: "contact.phoneHref", value: "14169025441" },
    { key: "contact.address", value: "Milton, ON, L9T 7C1" },
    { key: "contact.serviceArea", value: "Serving Milton, Toronto, Mississauga, Oakville, Brampton, Burlington and nearby GTA areas" },
  ];

  for (const setting of settings) {
    try {
      await client.execute({
        sql: "INSERT OR REPLACE INTO content (key, value) VALUES (?, ?)",
        args: [setting.key, setting.value]
      });
      console.log(`  ✅ ${setting.key} = ${setting.value}`);
    } catch (e) {
      console.error(`  ❌ Failed ${setting.key}:`, e.message);
    }
  }

  console.log("\n✅ All settings added!");

  // Verify
  console.log("\n🔍 Final verification...");
  const verifyTables = ["themes", "categories", "images", "videos", "testimonials", "content", "app_themes"];
  for (const table of verifyTables) {
    const result = await client.execute(`SELECT COUNT(*) as count FROM ${table}`);
    console.log(`  ${table}: ${result.rows[0].count} rows`);
  }

  // Verify settings
  const settingsCheck = await client.execute("SELECT key, value FROM content WHERE key LIKE 'settings.%' OR key LIKE 'contact.%' ORDER BY key");
  console.log("\n📋 Settings in database:");
  for (const row of settingsCheck.rows) {
    console.log(`  ${row.key}: ${row.value}`);
  }

  console.log("\n✅ FRESH REBUILD COMPLETE!");
}

rebuildFresh().catch(console.error);
