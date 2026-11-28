# Cloudflare R2 + Turso Database Setup Guide
## CrazyCakes Multi-Platform Migration

---

## 1. Cloudflare R2 Setup (Gallery Assets)

### Create Cloudflare Account & R2 Bucket

1. **Create Cloudflare Account**
   - Go to [dash.cloudflare.com](https://dash.cloudflare.com)
   - Sign up with your email

2. **Enable R2 & Create Bucket**
   - Left sidebar → **R2** → **Create bucket**
   - Bucket name: `crazy-cakes-assets`
   - Click **Create bucket**

3. **Get R2 Credentials**
   - Go to **R2** → **Manage R2 API tokens** → **Create API token**
   - Permissions: **Object Read & Write**
   - Save the **API Token** (needed for upload tools)
   - Note your **Account ID** (right sidebar on dashboard)

4. **Get Public URL**
   - In bucket details, copy the **Public URL** (format: `https://pub-xxx.r2.dev`)
   - Or set up custom domain: `https://cdn.crazycakes.com` → DNS → CNAME to `pub-xxx.r2.dev`

---

## 2. Turso Database Setup

### Create Turso Database

```bash
# 1. Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# 2. Login
turso auth login

# 4. Create database
turso db create crazy-cakes

# 5. Get connection info
turso db show crazy-cakes --url
# Output: libsql://crazy-cakes-yourorg.turso.io

# 6. Create auth token
turso db tokens create crazy-cakes
# Output: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (save this!)
```

### Database Connection Details

| Property | Value |
|----------|-------|
| **Database URL** | `libsql://crazy-cakes-yourorg.turso.io` |
| **Auth Token** | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| **HTTP Endpoint** | `https://crazy-cakes-yourorg.turso.io` |
| **Websocket** | `wss://crazy-cakes-yourorg.turso.io` |

### Access with DB Tools

#### Option 1: Turso CLI (Best for Admin)
```bash
# Install
curl -sSfL https://get.tur.so/install.sh | bash

# Login
turso auth login

# Shell access
turso db shell crazy-cakes

# Run queries
turso db shell crazy-cakes "SELECT * FROM themes;"
turso db shell crazy-cakes "UPDATE app_themes SET default_theme_id = 2 WHERE app_id = 'android';"

# Run SQL file
turso db shell crazy-cakes < migration.sql
```

#### Option 2: HTTP API (Any Language)
```bash
# Query
curl -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"sql": "SELECT * FROM themes"}' \
     https://crazy-cakes-yourorg.turso.io/v2/pipeline

# Execute
curl -X POST https://crazy-cakes-yourorg.turso.io/v2/pipeline \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"requests": [{"sql": "UPDATE themes SET is_default=0"}, {"sql": "UPDATE themes SET is_default=1 WHERE id=2"}]}'
```

### Option 3: libsql Client (Code)
```typescript
import { createClient } from "@libsql/client";

const db = createClient({
  url: "libsql://crazy-cakes-yourorg.turso.io",
  authToken: "your-auth-token"
});

const result = await db.execute("SELECT * FROM themes");
```

### Option 4: DBeaver / TablePlus / DB Browser
- **Driver**: SQLite
- **URL**: `libsql://crazy-cakes-yourorg.turso.io`
- **Auth**: Bearer token in headers
- Note: Some tools need libsql-specific driver

### Option 5: Turso Dashboard (Web UI)
1. Go to https://turso.tech/dashboard
2. Select database `crazy-cakes`
3. **Data** tab → Browse tables
4. **Query** tab → Run SQL
5. **Settings** → Tokens management

---

## 3. Credential Configuration

### Web App (`.env.local`)
```env
# Turso Database
TURSO_DATABASE_URL=libsql://crazy-cakes-yourorg.turso.io
TURSO_AUTH_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Cloudflare R2
R2_PUBLIC_URL=https://pub-xxx.r2.dev

# Email (SMTP) is configured in Turso's `content` table:
# settings.email_host, settings.email_port, settings.email_user, settings.email_pass

# Twilio SMS
TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE=+15551234567
ADMIN_PHONE=+15551234567

# The Gemini key is stored in the Turso content row with key GEMINI_API_KEY.
```

### Android (`local.properties`)
```properties
TURSO_DATABASE_URL=libsql://crazy-cakes-yourorg.turso.io
TURSO_AUTH_TOKEN=your-turso-token
MOBILE_CONTENT_URL=https://your-api-domain.com
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

### iOS (`AppConfig.swift`)
```swift
static let tursoDatabaseURL = "libsql://crazy-cakes-yourorg.turso.io"
static let tursoAuthToken = "your-turso-token"
static let r2PublicURL = "https://pub-xxx.r2.dev"
static let apiBaseURL = "https://your-api-domain.com"
```

---

## 4. Database Access Tools

### Option 1: Turso CLI (Best for Admin)
```bash
# Install
curl -sSfL https://get.tur.so/install.sh | bash

# Login
turso auth login

# Shell access
turso db shell crazy-cakes

# Run queries
turso db shell crazy-cakes "SELECT * FROM themes;"
turso db shell crazy-cakes "UPDATE app_themes SET default_theme_id = 2 WHERE app_id = 'android';"
```

### Option 2: HTTP API (Any Language)
```bash
# Query
curl -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"sql": "SELECT * FROM themes"}' \
     https://crazy-cakes-yourorg.turso.io/v2/pipeline

# Execute
curl -X POST https://crazy-cakes-yourorg.turso.io/v2/pipeline \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"requests": [{"sql": "UPDATE themes SET is_default=0"}, {"sql": "UPDATE themes SET is_default=1 WHERE id=2"}]}'
```

### Option 3: libsql Client (Code)
```typescript
import { createClient } from "@libsql/client";

const db = createClient({
  url: "libsql://crazy-cakes-yourorg.turso.io",
  authToken: "your-auth-token"
});

const result = await db.execute("SELECT * FROM themes");
```

### Option 4: DBeaver / TablePlus / DB Browser
- **Driver**: SQLite
- **URL**: `libsql://crazy-cakes-yourorg.turso.io`
- **Auth**: Bearer token in headers
- Note: Some tools need libsql-specific driver

### Option 5: Turso Dashboard (Web UI)
1. Go to https://turso.tech/dashboard
2. Select database `crazy-cakes`
3. **Data** tab → Browse tables
4. **Query** tab → Run SQL
5. **Settings** → Tokens management

---

## 6. Cloudflare R2 Access

### Dashboard
1. https://dash.cloudflare.com → R2 → `crazy-cakes-assets`
2. **Files** tab → Browse/upload
3. **Settings** → Custom domain (optional)

### Upload Assets (One-time)
```bash
# Using AWS CLI (configured for R2)
aws s3 sync ./public/assets/crazy s3://crazy-cakes-assets/assets/crazy \
  --endpoint-url https://<account-id>.r2.cloudflarestorage.com \
  --profile r2

# Or use rclone
rclone sync ./public/assets/crazy r2:crazy-cakes-assets/assets/crazy
```

### rclone Config
```ini
[r2]
type = s3
provider = Cloudflare
env_auth = false
access_key_id = YOUR_ACCESS_KEY
secret_access_key = YOUR_SECRET_KEY
region = auto
endpoint = https://<account-id>.r2.cloudflarestorage.com
```

---

## 6. Quick Test Commands

```bash
# Test Turso connection
turso db shell crazy-cakes "SELECT * FROM app_themes;"

# Test R2 public access
curl -I https://pub-xxx.r2.dev/assets/crazy/Wedding/0_IMG_4922.JPEG

# Test API
curl -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT * FROM themes"}' \
  https://crazy-cakes-yourorg.turso.io/v2/pipeline
```

---

## 7. Security Notes

1. **Never commit** `.env.local`, `local.properties`, or `AppConfig.swift` with real credentials
2. Use **Vercel/Netlify env vars** for web deployment
4. Use **GitHub Secrets** for CI/CD
5. Rotate tokens periodically
6. Use **read-only tokens** for analytics tools

---

## 7. Migration Checklist

### Pre-Migration
- [ ] Cloudflare account created
- [ ] R2 bucket `crazy-cakes-assets` created
- [ ] R2 public URL noted
- [ ] Turso CLI installed
- [ ] Turso database `crazy-cakes` created
- [ ] Turso credentials saved

### Migration
- [ ] Export local DB: `sqlite3 data/crazy-cakes.db .dump > crazy-cakes.sql`
- [ ] Import to Turso: `turso db shell crazy-cakes < crazy-cakes.sql`
- [ ] Add `app_themes` table with defaults
- [ ] Verify `settings.email_notifications` and `settings.sms_notifications`
- [ ] Update image/video paths to R2 URLs
- [ ] Copy database to Android assets & iOS Resources

### Post-Migration
- [ ] Update `.env.local` with real credentials
- [ ] Update Android `local.properties`
- [ ] Update iOS `AppConfig.swift`
- [ ] Test web app with `npm run dev`
- [ ] Build & test Android app
- [ ] Build & test iOS app
- [ ] Test cross-platform theme switching
- [ ] Test review submission & moderation
- [ ] Test SMS/email notifications

---

*Generated for CrazyCakes Multi-Platform Migration*
*Last Updated: 2024*
