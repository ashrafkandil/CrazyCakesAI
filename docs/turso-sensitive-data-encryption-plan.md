# Plan: protect sensitive values stored in Turso

## Current state

The existing Turso `content` table contains credentials and notification settings, including the Telegram bot token and Gemini API key. Android and Apple connect to Turso directly, so credentials and any plaintext returned by Turso can be extracted from a built app or its traffic. The web app also passes the Telegram token to its contact and review pages so those pages can send directly to Telegram. This is the current, temporary design requested by the owner.

Encrypting values in Turso is useful only if the decryption key is protected separately. A key embedded in an Android/iOS app, JavaScript bundle, `.env` file shipped to the app, or the same Turso database does not protect the data: an attacker can extract the key and decrypt the values.

## Recommended target design

1. **Inventory and classify secrets.** List every sensitive content key (Telegram token, Gemini key, SMTP password, retired Twilio values, and future credentials). Record which service uses each value and remove retired entries only after confirming they are unused.
2. **Stop shipping privileged Turso credentials.** Replace direct production database credentials in mobile apps with a narrowly scoped public-content service or a separate read-only/public database. Keep write access and secret reads on trusted infrastructure.
3. **Choose the secret boundary.** For credentials that must remain private, put them in a managed secret store such as the deployment platform's encrypted secrets or a cloud KMS/Vault. The server or edge worker decrypts at runtime and calls Telegram, Gemini, or SMTP. Mobile/web clients call that service without receiving provider credentials.
4. **Use envelope encryption for secrets that must remain in Turso.** Generate a data-encryption key (DEK) per environment or secret group. Encrypt each secret with an authenticated cipher (AES-256-GCM or ChaCha20-Poly1305), using a fresh random nonce and storing ciphertext, nonce, algorithm, and key version. Wrap the DEK with a KMS-managed key-encryption key (KEK); keep the KEK outside Turso and outside the apps.
5. **Bind ciphertext to its purpose.** Use authenticated additional data containing the setting key, environment, and schema/version so ciphertext cannot be moved between settings or environments without detection.
6. **Define a rotation process.** Support current and next key versions, re-encrypt values during rotation, verify them, then retire the old key. Document emergency rotation for a leaked Telegram token or database credential.
7. **Migrate without downtime.** Back up the existing database securely; deploy readers that can handle plaintext and versioned ciphertext; write encrypted values; verify each dependent integration; then remove plaintext values and compatibility reads. Keep the backup encrypted and access-controlled.
8. **Audit and limit access.** Restrict who and which services can read/wrap keys. Avoid logging credentials, request URLs containing tokens, or decrypted values. Monitor key access and secret reads, and review retention for backups and app logs.
9. **Test recovery and failure behavior.** Verify decryption, wrong-key/tag rejection, rotation, backup restoration, and what each app displays when secrets are unavailable. Never silently fall back to a hard-coded credential.

## Important limitation

If Android, Apple, or browser JavaScript must send directly to Telegram, each client needs the Telegram bot token in usable form at runtime. Encryption at rest in Turso cannot prevent a determined user from extracting it from the app, its memory, or the API request. To keep the token private, the eventual design must move Telegram delivery to a trusted server/edge function or another service that holds the secret. Encryption protects stored data; it cannot hide a credential from the client that uses it.

## Owner decisions before implementing encryption

- Select the trusted runtime and secret manager/KMS for production.
- Decide whether direct client-to-Telegram sending is temporary and approve the later move to server-mediated Telegram delivery.
- Confirm which content keys are secrets and whether any can be retired.
- Choose rotation timing and the recovery/backup retention policy.

## Acceptance criteria

- No production mobile app contains privileged Turso write credentials or a decryption key.
- No production client receives plaintext provider credentials in API responses or bundled content.
- Turso stores encrypted secret payloads with nonce, algorithm, and key version; wrapping keys live outside Turso.
- A rotation and recovery exercise succeeds without exposing plaintext in logs or backups.
- Telegram, Gemini, and email integrations work through the trusted runtime after client credentials are removed.
