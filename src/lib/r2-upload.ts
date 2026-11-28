import { S3Client, PutObjectCommand, S3ServiceException } from "@aws-sdk/client-s3";
import { query } from "@/lib/db";

function encodedPath(value: string): string {
  return value.split("/").map((part) => encodeURIComponent(part).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)).join("/");
}

async function getR2Settings() {
  const result = await query(
    "SELECT key, value FROM content WHERE key IN (?, ?, ?, ?, ?)",
    [
      "settings.CLOUDFLARE_ACCOUNT_ID",
      "settings.R2_ACCESS_KEY_ID",
      "settings.R2_SECRET_ACCESS_KEY",
      "settings.R2_BUCKET_NAME",
      "settings.R2_PUBLIC_BASE_URL",
    ]
  );
  const settings: Record<string, string> = {};
  for (const row of result.rows) {
    const r = row as unknown as { key: string; value: string };
    settings[r.key] = (r.value ?? "").trim();
  }
  return {
    accountId: settings["settings.CLOUDFLARE_ACCOUNT_ID"],
    accessKey: settings["settings.R2_ACCESS_KEY_ID"],
    secretKey: settings["settings.R2_SECRET_ACCESS_KEY"],
    bucket: settings["settings.R2_BUCKET_NAME"],
    publicBase: settings["settings.R2_PUBLIC_BASE_URL"]?.replace(/\/+$/, ""),
  };
}

// Uploads via the official AWS SDK so SigV4 signing is correct by construction.
// Credentials are read from the content table on every call.
export async function uploadToR2(key: string, bytes: Buffer, contentType: string): Promise<string> {
  const { accountId, accessKey, secretKey, bucket, publicBase } = await getR2Settings();

  if (!accountId || !accessKey || !secretKey || !bucket || !publicBase) {
    throw new Error("Cloudflare R2 upload settings are incomplete");
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
  });

  try {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType,
      })
    );
  } catch (error) {
    if (error instanceof S3ServiceException) {
      if (error.name === "SignatureDoesNotMatch") {
        throw new Error("Cloudflare R2 rejected the credentials: the access key ID and secret access key stored in the database are not a valid pair. Regenerate the R2 API token and save BOTH values into the content table.");
      }
      if (error.name === "InvalidAccessKeyId") {
        throw new Error("Cloudflare R2 does not recognize the access key ID stored in the database. Regenerate the R2 API token and update settings.R2_ACCESS_KEY_ID.");
      }
      if (error.name === "AccessDenied") {
        throw new Error("Cloudflare R2 rejected the request (AccessDenied): the API token lacks Object Write permission on this bucket.");
      }
    }
    throw error;
  }

  return `${publicBase}/${encodedPath(key)}`;
}
