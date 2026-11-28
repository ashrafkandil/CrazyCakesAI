# Migration Commands - Run These in Your Terminal

## Prerequisites (Already Done)
✅ Dependencies installed: `sqlite3`, `better-sqlite3`, `dotenv`, `@libsql/client`
✅ `.env.local` configured with Turso credentials
✅ Migration script created at `scripts/migrate-to-turso.mjs`

## Run These Commands in Your Terminal

```bash
# 1. Navigate to project directory
cd /Users/a_kan/Documents/Projects/CrazyCakesAI

# 2. Run the migration script
node scripts/migrate-to-turso.mjs
```

## Expected Output
```
🚀 Starting migration to Turso...
📋 Reading schema from local database...
🏗️  Creating tables in Turso...
  ✅ Created table
  ✅ Created table
  ...
📇 Creating indexes...
📦 Migrating data...
  📥 Migrating categories...
  ✅ categories: 6 rows migrated
  📥 Migrating images...
  ✅ images: 57 rows migrated
  📥 Migrating videos...
  ✅ videos: 2 rows migrated
  📥 Migrating testimonials...
  ✅ testimonials: 3 rows migrated
  📥 Migrating content...
  ✅ content: 93 rows migrated
  📥 Migrating event_types...
  ✅ event_types: 5 rows migrated
  📥 Migrating social_links...
  ✅ social_links: 4 rows migrated
  📥 Migrating themes...
  ✅ themes: 4 rows migrated
  📥 Migrating app_themes...
  ✅ app_themes: 3 rows migrated

✅ Migration complete!

🔍 Verifying migration...
  themes: 4 rows
  categories: 6 rows
  images: 57 rows
  videos: 2 rows
  testimonials: 3 rows
  content: 93 rows
  app_themes: 3 rows
```

## After Migration - Verify in Turso Dashboard

1. Go to https://turso.tech/dashboard
2. Select database `crazy-cakes`
3. **Data** tab → Verify all tables have data
4. **Query** tab → Run: `SELECT * FROM app_themes;`
4. Should show:
   ```
   1|web|1
   2|android|2
   3|ios|3
   ```

## Test API Connection
```bash
# Test query
curl -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT * FROM themes"}' \
  https://crazy-cakes-ashrafkandil.aws-us-east-1.turso.io/v2/pipeline
```

## Update Android & iOS Apps

After successful migration, the Android and iOS apps are already configured to use Turso. Just update their config files with your actual credentials:

**Android** (`local.properties`):
```properties
TURSO_DATABASE_URL=libsql://crazy-cakes-ashrafkandil.aws-us-east-1.turso.io
TURSO_AUTH_TOKEN=your-actual-token
R2_PUBLIC_URL=https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev
```

**iOS** (`AppConfig.swift`):
```swift
static let tursoDatabaseURL = "libsql://crazy-cakes-ashrafkandil.aws-us-east-1.turso.io"
static let tursoAuthToken = "your-actual-token"
static let r2PublicURL = "https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev"
```

## Verify R2 Assets
Test your R2 public URL:
```bash
curl -I https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev/assets/crazy/Wedding/0_IMG_4922.JPEG
```
Should return `200 OK` with image content.