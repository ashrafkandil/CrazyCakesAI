// Fully offline, self-contained check (no DB, no network, no env vars).
// The secret and the failed-request details are hardcoded from the user's own
// inputs: the DB screenshot and R2's 14:48 error echo.
//
// Recomputes the SigV4 signature that R2 rejected, two ways, and reports
// which one the running server actually produced.
import { createHash, createHmac } from "node:crypto";

// Current settings.R2_SECRET_ACCESS_KEY in the Turso content table
const secret = "bfd0eb2e421462149888a9d4257ea568bcab6f1cd8c635380229f5df6a6de99f";

// From R2's error echo for the 15:10:08Z request
const canonicalRequest = [
  "PUT",
  "/crazy-cakes-assets/assets/crazy/Cupcakes%20%26%20more/8572ce56-098e-4b12-89c1-e21c5d15535b-IMG_5338.jpg",
  "",
  "content-type:image/jpeg",
  "host:88b06d3fd79ec4902433d8e33348164f.r2.cloudflarestorage.com",
  "x-amz-content-sha256:2739d24791f8f5a94b1aaef2028b7be22ddc034aa88d0d324f6280de6ef17288",
  "x-amz-date:20261128T151008Z",
  "",
  "content-type;host;x-amz-content-sha256;x-amz-date",
  "2739d24791f8f5a94b1aaef2028b7be22ddc034aa88d0d324f6280de6ef17288",
].join("\n");

const expectedCanonicalHash = "eea935dc466d3b3086cfb38cc5b4127960a320f87e8416369214e11062a39623";
const providedSignature = "449f0b01118db903b18af0a32f11c27c02a5d4ca8a7dc2085f41e37ad5e5a244";

const canonicalHash = createHash("sha256").update(canonicalRequest).digest("hex");
console.log("sha256(canonicalRequest):", canonicalHash, canonicalHash === expectedCanonicalHash ? "(matches R2 echo)" : "(MISMATCH — echo transcription is wrong)");

const stringToSign = ["AWS4-HMAC-SHA256", "20261128T144856Z", "20261128/auto/s3/aws4_request", canonicalHash].join("\n");

const hmacFn = (key, value) => createHmac("sha256", key).update(value).digest();
function sig(initialKey) {
  const k = hmacFn(hmacFn(hmacFn(hmacFn(initialKey, "20261128"), "auto"), "s3"), "aws4_request");
  return createHmac("sha256", k).update(stringToSign).digest("hex");
}

// UTF-8: secret key used as raw bytes (AWS SigV4 spec, and Cloudflare's docs)
const sigUtf8 = sig(Buffer.concat([Buffer.from("AWS4"), Buffer.from(secret, "utf8")]));
// Hex-decoded: the OLD pre-fix code path (treats the 64-char secret as a hex string)
const sigHex = sig(Buffer.concat([Buffer.from("AWS4"), Buffer.from(secret, "hex")]));

console.log("\nsig if secret used as UTF-8 (current fixed code):", sigUtf8);
console.log(sigUtf8 === providedSignature ? "  → MATCHES the failed 14:48 request" : "  → does not match");
console.log("sig if secret hex-decoded (old buggy code):     ", sigHex);
console.log(sigHex === providedSignature ? "  → MATCHES the failed 14:48 request" : "  → does not match");

if (sigUtf8 === providedSignature) {
  console.log("\nVERDICT: the server already ran the fixed UTF-8 code, and R2 still rejected it.");
  console.log("→ The stored secret/access-key pair is inconsistent. Regenerate the R2 API token in Cloudflare and re-save both values.");
} else if (sigHex === providedSignature) {
  console.log("\nVERDICT: the server still produced the old hex-decoded signature (stale code running).");
  console.log("→ Restart the dev server so src/lib/r2-upload.ts reloads, then retry the upload.");
} else {
  console.log("\nVERDICT: neither derivation matches.");
  console.log("→ The running server used a different secret than the one in the screenshot (different DB/env).");
}
