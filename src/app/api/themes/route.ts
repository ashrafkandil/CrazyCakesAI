import { query, execute } from "@/lib/db";
import { getThemes, getAppDefaultTheme } from "@/lib/data";
import type { Theme } from "@/lib/data";

export const dynamic = "force-dynamic";

function mapThemeRow(row: Record<string, unknown>): Theme | null {
  if (!row || !row['name']) return null;
  return {
    id: (row['id'] as number) || 0,
    name: row['name'] as string,
    primaryColor: (row['primary_color'] as string) || "",
    primaryForeground: (row['primary_foreground'] as string) || "",
    secondaryColor: (row['secondary_color'] as string) || "",
    secondaryForeground: (row['secondary_foreground'] as string) || "",
    background: (row['background'] as string) || "",
    surface: (row['surface'] as string) || "",
    muted: (row['muted'] as string) || "",
    mutedForeground: (row['muted_foreground'] as string) || "",
    border: (row['border'] as string) || "",
    gold: (row['gold'] as string) || "",
    overlay: (row['overlay'] as string) || "",
    blush: (row['blush'] as string) || "",
    isDefault: row['is_default'] === 1,
    sort: (row['sort'] as number) || 0,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const appId = searchParams.get("app_id") || "web";

  const themes = await getThemes();

  // Get the default theme for the specific app
  let currentTheme: Theme | null = null;
  if (appId === "web") {
    currentTheme = await getAppDefaultTheme("web");
  } else {
    const appDefaultTheme = await query(
      `SELECT t.* FROM themes t
       JOIN app_themes at ON t.id = at.default_theme_id
       WHERE at.app_id = ?
       LIMIT 1`,
      [appId]
    );
    currentTheme = mapThemeRow(appDefaultTheme.rows[0] as Record<string, unknown>);
  }

  return Response.json({
    themes,
    currentTheme
  });
}

export async function POST(request: Request) {
  let body: { themeId: number; appId?: string } | null = null;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!body || typeof body.themeId !== "number") {
    return Response.json({ error: "themeId is required" }, { status: 400 });
  }

  const appId = body.appId || "web";
  if (!["web", "android", "ios"].includes(appId)) {
    return Response.json({ error: "Unknown app id" }, { status: 400 });
  }

  try {
    const info = await execute(
      "UPDATE app_themes SET default_theme_id = ? WHERE app_id = ?",
      [body.themeId, appId]
    );

    if ((info as { rowsAffected: number }).rowsAffected === 0) {
      return Response.json({ error: "Theme not found or app not found" }, { status: 404 });
    }

    // Return the updated default theme for this app
    const appDefaultTheme = await query(
      `SELECT t.* FROM themes t
       JOIN app_themes at ON t.id = at.default_theme_id
       WHERE at.app_id = ?
       LIMIT 1`,
      [appId]
    );

    const currentTheme = mapThemeRow(appDefaultTheme.rows[0] as Record<string, unknown>);

    return Response.json({ currentTheme });
  } catch (error) {
    return Response.json({ error: "Failed to update theme" }, { status: 500 });
  }
}
