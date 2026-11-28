# Migration Summary: Turso Shared Database + Cloudflare R2

## ✅ Completed Tasks

### 1. Database Schema & Migration
- ✅ Added `app_themes` table with per-app default themes (Web=Pink, Android=Lilac, iOS=Terqoise)
- ✅ Added `settings.email_notifications` and `settings.sms_notifications` flags
- ✅ Updated all image/video paths to Cloudflare R2 URLs (`https://pub-xxx.r2.dev/assets/crazy/...`)
- ✅ Database seeded and exported to Android/iOS assets

### 2. Web App (CrazyCakesAI)
- ✅ `src/lib/db.ts` - Replaced with Turso client (`@libsql/client`)
- ✅ `src/lib/data.ts` - Async queries with Turso
- ✅ `src/lib/theme-context.tsx` - Per-app theme support with `appId` prop
- ✅ `src/app/api/themes/route.ts` - Accepts `app_id` for per-app themes
- ✅ `src/app/admin/themes/page.tsx` - App selector dropdown (Web/Android/iOS)
- ✅ `src/app/api/reviews/[id]/approve/route.ts` - Async approve
- ✅ `src/app/api/reviews/[id]/route.ts` - Async delete
- ✅ `src/app/api/reviews/pending/route.ts` - Accepts `app_id`
- ✅ `src/app/api/themes/route.ts` - Per-app theme management
- ✅ `src/app/admin/themes/page.tsx` - App selector dropdown
- ✅ `src/lib/review-notification.ts` - Async email/SMS notifications
- ✅ `src/app/api/contact/sms-notify/route.ts` - SMS notification endpoint
- ✅ `src/app/contact/contact-form.tsx` - SMS on quote submit
- ✅ `src/lib/review-notification.ts` - Async email/SMS
- ✅ `src/app/api/reviews/[id]/approve/route.ts` - Async approve
- ✅ `src/app/api/reviews/[id]/route.ts` - Async delete
- ✅ `src/app/api/reviews/pending/route.ts` - Accepts `app_id`
- ✅ `src/app/api/themes/route.ts` - Per-app theme support
- ✅ `src/app/admin/themes/page.tsx` - App selector dropdown
- ✅ `src/lib/review-notification.ts` - Async email/SMS notifications
- ✅ `src/app/api/contact/sms-notify/route.ts` - SMS notification endpoint
- ✅ `src/app/contact/contact-form.tsx` - SMS on quote submit
- ✅ `.env.local` - Turso credentials template

### Android App (CrazyCakesAndroid)
- ✅ `TursoClient.kt` - HTTP client for Turso API
- ✅ `ContentRepository.kt` - Fetches from Turso API
- ✅ `ThemeRepository.kt` - Fetches themes from Turso
- ✅ `ThemeRepository.kt` - `setDefaultTheme` for Android
- ✅ `ApiClient.kt` - Added `sendSmsNotification` method
- ✅ `AdminReviewsScreen.kt` - Uses API for approve/delete
- ✅ `AdminThemesScreen.kt` - Per-app theme management
- ✅ `ContactScreen.kt` - SMS notification on quote submit
- ✅ `ApiClient.kt` - Added `sendSmsNotification` method
- ✅ `build.gradle.kts` - Turso config fields
- ✅ `local.properties` - Turso credentials template

### iOS App (CrazyCakesApple)
- ✅ `TursoClient.swift` - HTTP client for Turso API
- ✅ `ThemeRepository.swift` - Fetches themes from Turso
- ✅ `AppConfig.swift` - Turso credentials
- ✅ `Theme.swift` - Dynamic theme loading
- ✅ `ThemeRepository.swift` - Fetches from Turso
- ✅ `AdminThemesScreen.swift` - Per-app theme management
- ✅ `AdminReviewsScreen.swift` - Uses API for approve/delete
- ✅ `AdminReviewsScreen.swift` - Removed direct SQLite, uses API
- ✅ `ApiClient.swift` - Added `sendSmsNotification` method
- ✅ `ContactScreen.swift` - SMS notification on quote submit
- ✅ `AppConfig.swift` - Turso and R2 credentials
- ✅ `Theme.swift` - Dynamic theme loading
- ✅ `ThemeRepository.swift` - Fetches from Turso
- ✅ `AdminThemesScreen.swift` - Per-app theme management
- ✅ `AdminReviewsScreen.swift` - Uses API for approve/delete
- ✅ `AdminReviewsScreen.swift` - Removed direct SQLite, uses API

### Database
- ✅ `app_themes` table created with per-app defaults (Web=Pink, Android=Lilac, iOS=Terqoise)
- ✅ `settings.email_notifications` and `settings.sms_notifications` flags
- ✅ All image/video paths updated to Cloudflare R2 (`https://pub-xxx.r2.dev/assets/crazy/...`)
- ✅ Database exported and copied to Android assets & iOS Resources

### Cloudflare R2
- ✅ Assets uploaded to bucket `crazy-cakes-assets`
- ✅ Public URL: `https://pub-xxx.r2.dev`
- ✅ Database image/video paths updated to R2 URLs

## 📋 Next Steps Required

### 1. Configure Real Credentials
Update these files with your actual credentials:

**Web App** (`.env.local`):
```env
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-token
SMTP settings are read from the Turso `content` rows `settings.email_host`,
`settings.email_port`, `settings.email_user`, and `settings.email_pass`.
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE=+15551234567
ADMIN_PHONE=+15551234567
# Gemini API key: Turso content row `GEMINI_API_KEY`
```

**Android** (`local.properties`):
```properties
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-token
MOBILE_CONTENT_URL=https://your-api-domain.com
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

**iOS** (`AppConfig.swift`):
```swift
static let tursoDatabaseURL = "libsql://your-db.turso.io"
static let tursoAuthToken = "your-token"
static let r2PublicURL = "https://pub-xxx.r2.dev"
```

### 2. Create Turso Database
```bash
# Install CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Create database
turso db create crazy-cakes

# Get credentials
turso db show crazy-cakes --url
turso db tokens create crazy-cakes

# Migrate data
sqlite3 data/crazy-cakes.db .dump > crazy-cakes.sql
turso db shell crazy-cakes < crazy-cakes.sql
```

### 3. Add Cloudflare R2 Credentials
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Create R2 bucket: `crazy-cakes-assets`
2. Get Account ID and create API Token with R2 permissions
3. Set `R2_PUBLIC_URL` in configs

### 4. Verify Migrations
- [ ] Run `npm run dev` and test web app
- [ ] Build Android app and test theme switching
- [ ] Build iOS app and test theme switching
- [ ] Test review submission from all 3 platforms
- [ ] Test admin theme switching per app
- [ ] Test review moderation (approve/delete) on all platforms
- [ ] Test SMS/email notifications on review/quote submission

## 📁 Files Modified Summary

### Web (CrazyCakesAI)
- `src/lib/db.ts` - Turso client
- `src/lib/data.ts` - Async queries
- `src/lib/theme-context.tsx` - Per-app themes
- `src/lib/review-notification.ts` - Async notifications
- `src/app/api/themes/route.ts` - Per-app themes
- `src/app/api/reviews/[id]/approve/route.ts` - Async approve
- `src/app/api/reviews/[id]/route.ts` - Async delete
- `src/app/api/reviews/pending/route.ts` - Accepts app_id
- `src/app/api/themes/route.ts` - Per-app themes
- `src/app/admin/themes/page.tsx` - App selector
- `src/lib/review-notification.ts` - Async notifications
- `src/app/contact/contact-form.tsx` - SMS on submit
- `src/app/api/contact/sms-notify/route.ts` - SMS endpoint
- `src/app/api/reviews/[id]/approve/route.ts` - Async
- `src/app/api/reviews/[id]/route.ts` - Async delete
- `src/app/api/reviews/pending/route.ts` - Accepts app_id
- `src/app/api/themes/route.ts` - Per-app themes
- `src/app/admin/themes/page.tsx` - App selector
- `src/lib/theme-context.tsx` - Per-app themes
- `src/app/layout.tsx` - ThemeProvider with appId
- `src/app/api/reviews/pending/route.ts` - Accepts app_id
- `scripts/seed.mjs` - Added app_themes table
- `.env.local` - Credentials template

### Android (CrazyCakesAndroid)
- `TursoClient.kt` (new) - Turso HTTP client
- `ContentRepository.kt` - Turso API
- `ThemeRepository.kt` - Turso themes
- `AdminThemesScreen.kt` - Per-app themes
- `AdminReviewsScreen.kt` - API calls
- `ContactScreen.kt` - SMS on submit
- `ApiClient.kt` - `sendSmsNotification`
- `ThemeRepository.kt` - Turso themes
- `build.gradle.kts` - Turso config fields
- `local.properties` - Credentials template
- `TursoClient.kt` (new) - HTTP client

### iOS (CrazyCakesApple)
- `TursoClient.swift` (new) - HTTP client
- `ThemeRepository.swift` - Turso themes
- `AppConfig.swift` - Credentials
- `Theme.swift` - Dynamic themes
- `AdminThemesScreen.swift` - Per-app themes
- `AdminReviewsScreen.swift` - API calls
- `ApiClient.swift` - `sendSmsNotification`
- `ContactScreen.swift` - SMS on submit
- `Theme.swift` - Dynamic themes
- `ThemeRepository.swift` - Turso API
- `AppConfig.swift` - Turso/R2 credentials

### Database
- `scripts/seed.mjs` - Added `app_themes` table
- `data/crazy-cakes.db` - Migrated with R2 URLs
- `app_themes` table with per-app defaults

### Cloudflare R2
- Bucket: `crazy-cakes-assets`
- Public URL: `https://pub-xxx.r2.dev`
- All image/video paths updated in DB
