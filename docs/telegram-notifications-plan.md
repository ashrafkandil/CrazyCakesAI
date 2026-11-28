# Telegram notifications plan for CrazyCakes

## Implementation status (2026-11-24)

- Web contact and review forms send directly to Telegram using token/chat settings read from Turso.
- Android and Apple send contact and review alerts directly to Telegram using settings loaded from Turso.
- Android and Apple review submission and moderation now read/write the shared Turso database directly; they no longer need the CrazyCakesAI API.
- The web app uses its own server routes to save web reviews into that same Turso database.
- `src/lib/telegram-notifications.ts` and its contact routes remain as unused compatibility paths; current clients send notifications directly to Telegram.
- In the existing Turso database, `settings.telegram_notifications`, `settings.telegram_contact_notifications`, and `settings.telegram_review_notifications` are `1`; `settings.sms_notifications` is `0`.
- The bot token is exposed to client runtime for direct sending. See [the Turso sensitive-data encryption plan](turso-sensitive-data-encryption-plan.md) for the later hardening path and its limitation.
- Browser sends use a cross-origin, no-cors form request; the browser cannot read Telegram's response, so a resolved fetch means only that the request was issued, not that Telegram confirmed delivery.

## Goal

Send contact/quote and new review alerts directly from each app to Telegram. Use Turso as the shared configuration source across CrazyCakesAI, CrazyCakesAndroid, and CrazyCakesApple.

## Current notification paths

- **Web:** the contact and review forms call the Telegram Bot API directly from the browser.
- **Android:** the contact and review flows call the Telegram Bot API directly from the app.
- **Apple:** the contact and review flows call the Telegram Bot API directly from the app.

Native review submissions still use the CrazyCakesAI endpoint to save review rows. Telegram delivery no longer depends on that endpoint. The server-side route remains only for compatibility with older builds.

## Important Turso access constraint

The owner chose to use the existing shared Turso database and direct client-to-Telegram sending for now. The token is readable by the apps and is delivered to the web contact/review pages; a determined user can extract it. Rotate the bot token if it is exposed. For the later encryption plan and the limits of client-side decryption, see [turso-sensitive-data-encryption-plan.md](turso-sensitive-data-encryption-plan.md).

## Turso settings

Existing Turso database `content` rows:

| Key | Example value | Purpose |
| --- | --- | --- |
| `settings.telegram_notifications` | `1` | Master switch for Telegram alerts |
| `settings.telegram_contact_notifications` | `1` | Alert on quote/contact submissions |
| `settings.telegram_review_notifications` | `1` | Alert when a review is submitted |
| `settings.telegram_bot_token` | BotFather token (sensitive; extractable from clients) |
| `settings.telegram_chat_id` | Private user or group chat ID |

The Telegram Bot API base URL is fixed at `https://api.telegram.org`; it is not a credential and does not need a database setting. Direct sending exposes the bot token to the client runtime and network tooling. Do not log it. This is temporary until the owner chooses a server-side secret boundary.

## Implementation plan

1. Load the Telegram switches, bot token, and chat ID from existing Turso at app startup.
2. Send contact and review alerts directly to Telegram only when the corresponding Turso switches are enabled.
3. Keep client messages minimal: contact name/event/date; review author/rating. Do not include phone numbers, email addresses, or full review bodies.
4. Keep Android and Apple review submission, listing, approval, and deletion on the existing Turso database. The web app's own routes write to that same database.
5. Move delivery and the bot token behind a trusted server/edge service when the owner is ready to protect the credential from client extraction. Direct sending means the token cannot be kept secret from app users.
6. Verify contact/review delivery per app and disabled-switch behavior before release.

## Your part

1. Create the Telegram bot with **@BotFather** using `/newbot`.
2. Open that bot's private chat and press **Start** (or send it a message).
3. Obtain the private chat ID. Telegram's documented request format is `https://api.telegram.org/bot<TOKEN>/METHOD_NAME`; for example, use `getUpdates` after sending the bot a message. The URLs in the supplied suggestion used `telegram.org` and omitted `/bot`, so they will not work.
4. Provide the bot token and chat ID through a secure admin process if they need to be rotated. **Do not paste the token into chat or commit it to a repo.**
5. Confirm which notifications you want enabled initially: quote/contact submissions, new reviews, or both.

The bot token and chat ID have been added to the existing Turso `content` table. Implementation of the shared backend sender, all three client updates, and end-to-end verification remains a separate step.

## Telegram API reference

Telegram requires Bot API requests to use HTTPS and the URL shape `https://api.telegram.org/bot<TOKEN>/METHOD_NAME`. The `sendMessage` method accepts `chat_id` and `text`; see the [official Bot API docs](https://core.telegram.org/bots/api#making-requests) and [`sendMessage` reference](https://core.telegram.org/bots/api#sendmessage).
