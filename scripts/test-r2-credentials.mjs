import { createHmac, createHash } from "node:crypto";
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = dirname(fileURLToPath(new URL("..", import.meta.url)));

function loadDotEnv(file) {
  try {
    const text = readFileSync(file, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!m) continue;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
  } catch { /* file missing */ }
}
loadDotEnv(`${root}/.env.local`);
loadDotEnv(`${root}/.env`);

function hmac(key, value) {
  return createHmac("sha256", key).update(value).digest();
}

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const result = await db.execute({
  sql: "SELECT key, value FROM content WHERE key IN (?, ?, ?, ?)",
  args: [
    "settings.CLOUDFLARE_ACCOUNT_ID",
    "settings.R2_ACCESS_KEY_ID",
    "settings.R2_SECRET_ACCESS_KEY",
    "settings.R2_BUCKET_NAME",
  ],
});

const settings = {};
for (const r of result.rows) settings[r.key] = (r.value ?? "").trim();

const accountId = settings["settings.CLOUDFLARE_ACCOUNT_ID"];
const accessKey = settings["settings.R2_ACCESS_KEY_ID"];
const secretKey = settings["settings.R2_SECRET_ACCESS_KEY"];
const bucket = settings["settings.R2_BUCKET_NAME"];

if (!accountId || !accessKey || !secretKey || !bucket) {
  console.error("Missing R2 settings in content table. Found keys:", Object.keys(settings));
  process.exit(1);
}

// Print metadata (not the raw values)
console.log("accountId:", accountId);
console.log("bucket:", bucket);
console.log("accessKey length:", accessKey.length, "first4:", accessKey.slice(0, 4), "last4:", accessKey.slice(-4));
console.log("secretKey length:", secretKey.length, "first4:", secretKey.slice(0, 4), "last4:", secretKey.slice(-4));

// Test 1: Sign a HEAD on the bucket (SigV4) — 403 with InvalidAccessKeyId means creds are wrong
async function signAndHead() {
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const path = `/${encodeURIComponent(bucket)}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0, 8);
  const scope = `${date}/auto/s3/aws4_request`;
  const canonicalHeaders = `host:${host}\nx-amz-content-sha256:UNSIGNED_PAYLOAD\nx-amz-date:${amzDate}`;
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["HEAD", path, "", canonicalHeaders, signedHeaders, "UNSIGNED_PAYLOAD"].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, createHash("sha256").update(canonicalRequest).digest("hex")].join("\n");
  // AWS SigV4 spec: secret key is used as raw bytes (utf8). NOT hex-decoded.
  const initialKey = Buffer.concat([Buffer.from("AWS4"), Buffer.from(secretKey, "utf8")]);
  const signingKey = hmac(hmac(hmac(hmac(initialKey, date), "auto"), "s3"), "aws4_request");
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(`https://${host}${path}`, {
    method: "HEAD",
    headers: {
      Authorization: authorization,
      "x-amz-content-sha256": "UNSIGNED_PAYLOAD",
      "x-amz-date": amzDate,
    },
  });
  const code = res.headers.get("x-amz-error-code") || (res.status === 403 ? "AuthFail" : "OK");
  return { status: res.status, code };
}

try {
  const r1 = await signAndHead();
  console.log("\n[HEAD /<bucket>] status:", r1.status, "x-amz-error-code:", r1.code);

  // 403 + AccessDenied is FINE: it means signature was accepted but bucket policy blocks anon HEAD on the path.
  // 403 + SignatureDoesNotMatch: signature computation is wrong (likely secretKey encoding).
  // 403 + InvalidAccessKeyId: accessKey id itself is not recognized.
  if (r1.code === "OK") {
    console.log("OK: HEAD succeeded. Signature is valid.");
    process.exit(0);
  }
  if (r1.code === "AccessDenied") {
    console.log("OK: AccessDenied. The request was authenticated (signature valid); bucket policy just rejects HEAD. Fix confirmed working.");
    process.exit(0);
  }
  if (r1.code === "SignatureDoesNotMatch") {
    console.log("FAIL: SignatureDoesNotMatch. utf8(secretKey) is NOT producing a matching signature. The secret may be hex/base64 encoded.");
    process.exit(1);
  }
  if (r1.code === "InvalidAccessKeyId") {
    console.log("FAIL: InvalidAccessKeyId. The R2_ACCESS_KEY_ID in the DB is not a valid R2 token. Re-generate it in Cloudflare.");
    process.exit(1);
  }
  console.log("UNEXPECTED:", r1.code);
} catch (err) {
  console.error("Network error:", err.message);
  process.exit(2);
}
