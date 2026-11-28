# Shared Admin Setup

The shared browser admin is served by CrazyCakesAI:

- `/admin` links to review moderation and gallery uploads.
- `/admin/reviews` approves or rejects pending reviews. Rejected rows remain in Turso with `published = -1`; approved rows use `published = 1`.
- `/admin/gallery` uploads an image or video to Cloudflare R2 and then inserts its public URL and category into Turso.

Configure these values in the CrazyCakesAI server environment (for local development, `.env.local`). The Turso URL and auth token already used by the app must have access to the existing database.

| Variable | Purpose |
| --- | --- |
| `ADMIN_SESSION_SECRET` | Long random secret used to sign the eight-hour HttpOnly admin session cookie. |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account containing the R2 bucket. |
| `R2_ACCESS_KEY_ID` | R2 S3 access key with write access to the gallery bucket. |
| `R2_SECRET_ACCESS_KEY` | Secret for the R2 access key. |
| `R2_BUCKET_NAME` | Existing R2 bucket that contains the gallery assets. |
| `R2_PUBLIC_BASE_URL` | Public read base URL for that bucket, without a trailing slash. |

**Admin password** is now stored in the Turso database (`content` table, key: `settings.admin_password`). Set it via SQL:

```sql
INSERT OR REPLACE INTO content (key, value) VALUES ('settings.admin_password', 'your-secure-password');
```

The uploader writes images under `assets/crazy/<category title>/` and videos under `assets/videos/<category title>/`. It uses the category names from Turso and stores URLs under `R2_PUBLIC_BASE_URL` in `images` or `videos`.

The Web, Android, and Apple theme selectors are separate from `/admin`. Each changes only its own `app_themes` row (`web`, `android`, or `ios`).
