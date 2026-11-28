import "server-only";

import { query } from "@/lib/db";

let keyAtStartup: Promise<string> | undefined;

/** Read the shared Gemini key once per Next.js server process from Turso. */
export function loadGeminiApiKey(): Promise<string> {
  if (!keyAtStartup) {
    keyAtStartup = query("SELECT value FROM content WHERE key = ? LIMIT 1", ["GEMINI_API_KEY"])
      .then((result) => String(result.rows[0]?.["value"] ?? "").trim())
      .catch((error: unknown) => {
        console.error("Failed to load Gemini API key from Turso", error);
        keyAtStartup = undefined;
        return "";
      });
  }
  return keyAtStartup;
}
