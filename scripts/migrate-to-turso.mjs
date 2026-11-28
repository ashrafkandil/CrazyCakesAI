#!/usr/bin/env node
/**
 * Migration script to import CrazyCakes database to Turso
 * Uses Turso HTTP API with parameterized queries to avoid SQL parsing issues with URLs
 */

import { createClient } from "@libsql/client";
import { readFileSync } from "fs";
import Database from "better-sqlite3";
import dotenv from "dotenv";

import { config } from "dotenv";
import { join, dirname } from "path";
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
  url: TURSO_URL,
  authToken: TURSO_TOKEN,
});

async function migrate() {
  console.log("🚀 Starting migration to Turso...");

  // 1. Open local SQLite database
  const localDb = new Database("./data/crazy-cakes.db");

  // 2. Get schema from local DB
  console.log("📋 Reading schema from local database...");
  const schema = localDb.prepare(
    "SELECT sql FROM sqlite_master WHERE type='table' AND sql NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY name"
  ).all();

  // 3. Create tables in Turso
  console.log("🏗️  Creating tables in Turso...");
  for (const row of schema) {
    if (row.sql) {
      try {
        await client.execute(row.sql);
        console.log(`  ✅ Created table`);
      } catch (e) {
        if (!e.message.includes("already exists")) {
          console.error(`  ❌ Failed: ${e.message}`);
        }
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

  // 4. Migrate data table by table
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

    // Batch insert in chunks of 100
    const chunkSize = 100;
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);

      // Build batch insert
      const columns = Object.keys(rows[0]);
      const placeholders = columns.map(() => "?").join(", ");
      const columnNames = columns.join(", ");

      const statements = chunk.map(row => ({
        sql: `INSERT INTO ${table} (${columnNames}) VALUES (${placeholders})`,
        args: columns.map(col => row[col])
      }));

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
}

// Run migration
migrate().catch(console.error);