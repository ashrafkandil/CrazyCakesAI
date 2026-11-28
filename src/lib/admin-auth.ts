import { createHmac, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";

const COOKIE_NAME = "crazycakes_admin";
const SESSION_SECONDS = 60 * 60 * 8;

function secret(): string {
  const value = process.env["ADMIN_SESSION_SECRET"];
  if (!value) throw new Error("ADMIN_SESSION_SECRET is not configured");
  return value;
}

function signature(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createAdminSession(): string {
  console.log("[AdminAuth] ADMIN_SESSION_SECRET configured:", process.env["ADMIN_SESSION_SECRET"] ? "***" : "(MISSING)");
  const payload = Buffer.from(String(Date.now() + SESSION_SECONDS * 1000)).toString("base64url");
  const sig = signature(payload);
  console.log("[AdminAuth] Session payload:", payload, "signature:", sig.substring(0, 10) + "...");
  return `${payload}.${sig}`;
}

export function adminCookie(value: string, maxAge = SESSION_SECONDS): string {
  const secure = process.env["NODE_ENV"] === "production" ? "; Secure" : "";
  const cookie = `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
  console.log("[AdminAuth] Cookie:", cookie.substring(0, 80) + "...");
  return cookie;
}

export function isAdminRequest(request: Request): boolean {
  const token = request.headers.get("cookie")?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);
  if (!token) return false;
  const [payload, supplied] = token.split(".");
  if (!payload || !supplied) return false;
  try {
    const expected = signature(payload);
    const left = Buffer.from(supplied);
    const right = Buffer.from(expected);
    if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
    const expiresAt = Number(Buffer.from(payload, "base64url").toString("utf8"));
    return Number.isFinite(expiresAt) && expiresAt > Date.now();
  } catch {
    return false;
  }
}

let adminPasswordCache: string | null = null;
let adminPasswordCacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function getAdminPassword(): Promise<string> {
  const now = Date.now();
  if (adminPasswordCache && now - adminPasswordCacheTime < CACHE_TTL) {
    console.log("[AdminAuth] Using cached password, length:", adminPasswordCache.length);
    return adminPasswordCache;
  }
  try {
    const result = await query("SELECT value FROM content WHERE key = 'settings.admin_password' LIMIT 1");
    console.log("[AdminAuth] DB query result rows:", result.rows.length, "rows:", result.rows);
    const rawPassword = String(result.rows[0]?.["value"] ?? "");
    // Trim whitespace that might be in the DB
    const password = rawPassword.trim();
    console.log("[AdminAuth] Password from DB (raw length):", rawPassword.length, "trimmed length:", password.length, "value:", password ? "***" : "(empty)");
    adminPasswordCache = password;
    adminPasswordCacheTime = now;
    return password;
  } catch (e) {
    console.error("[AdminAuth] DB query error:", e);
    return "";
  }
}

// For debugging - call this to force refresh
export function clearAdminPasswordCache() {
  adminPasswordCache = null;
  adminPasswordCacheTime = 0;
  console.log("[AdminAuth] Cache cleared");
}

export async function adminPasswordMatches(value: unknown): Promise<boolean> {
  const configured = await getAdminPassword();
  console.log("[AdminAuth] Password check - configured:", configured ? "***" : "(empty)", "provided:", value ? "***" : "(empty)", "provided length:", typeof value === "string" ? value.length : "N/A");
  if (!configured) {
    console.error("[AdminAuth] No admin password configured in database! Run: INSERT OR REPLACE INTO content (key, value) VALUES ('settings.admin_password', 'your-password');");
    return false;
  }
  if (typeof value !== "string") return false;
  const left = Buffer.from(value);
  const right = Buffer.from(configured);
  console.log("[AdminAuth] Buffer lengths - left:", left.length, "right:", right.length);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function adminUnauthorized(): Response {
  return Response.json({ error: "Admin sign-in required" }, { status: 401 });
}
