import { adminCookie, adminPasswordMatches, createAdminSession, isAdminRequest, clearAdminPasswordCache } from "@/lib/admin-auth";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return Response.json({ authenticated: isAdminRequest(request) });
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
  if (!await adminPasswordMatches((body as { password?: unknown })?.password)) {
    return Response.json({ error: "Invalid password" }, { status: 401 });
  }
  try {
    console.log("[AdminSession] Password matched, creating session...");
    const session = createAdminSession();
    console.log("[AdminSession] Session created:", session.substring(0, 20) + "...");
    const cookie = adminCookie(session);
    console.log("[AdminSession] Cookie created:", cookie.substring(0, 50) + "...");
    const response = Response.json({ authenticated: true });
    response.headers.set("Set-Cookie", cookie);
    console.log("[AdminSession] Response ready");
    return response;
  } catch (error) {
    console.error("[AdminSession] Error:", error);
    return Response.json({ error: error instanceof Error ? error.message : "Admin session unavailable" }, { status: 503 });
  }
}

export async function DELETE() {
  const response = Response.json({ authenticated: false });
  response.headers.set("Set-Cookie", adminCookie("", 0));
  return response;
}

// Debug endpoints
export async function PATCH(request: Request) {
  try {
    // Clear cache
    clearAdminPasswordCache();

    // Verify DB has the password
    const result = await query("SELECT value FROM content WHERE key = 'settings.admin_password' LIMIT 1");
    const dbPassword = String(result.rows[0]?.["value"] ?? "").trim();

    return Response.json({
      message: "Cache cleared",
      dbHasPassword: !!dbPassword,
      dbPasswordLength: dbPassword.length,
      dbPasswordPreview: dbPassword ? dbPassword.substring(0, 3) + "***" : "(empty)"
    });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}

// Debug: show raw DB content
export async function PUT(request: Request) {
  try {
    const result = await query("SELECT key, value FROM content WHERE key LIKE 'settings.admin%' ORDER BY key");
    return Response.json({
      rows: result.rows.map(r => {
        const value = String(r["value"] ?? "");
        return { key: String(r["key"] ?? ""), valueLength: value.length, valuePreview: value ? value.substring(0, 10) + "***" : "(empty)" };
      })
    });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}
