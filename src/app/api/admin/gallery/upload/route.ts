import { isAdminRequest, adminUnauthorized } from "@/lib/admin-auth";
import { execute, query } from "@/lib/db";
import { uploadToR2 } from "@/lib/r2-upload";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 100 * 1024 * 1024;

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  const result = await query("SELECT id, slug, title FROM categories ORDER BY sort, title");
  return Response.json({ categories: result.rows });
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  let form: FormData;
  try { form = await request.formData(); } catch { return Response.json({ error: "Invalid upload form" }, { status: 400 }); }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a file" }, { status: 400 });
  }
  if (file.size < 1 || file.size > MAX_BYTES) return Response.json({ error: "File must be smaller than 100 MB" }, { status: 413 });
  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");
  if (!isImage && !isVideo) return Response.json({ error: "Select an image or video file" }, { status: 415 });

  // Videos have no category; images still require one.
  const categoryId = Number(form.get("categoryId"));
  let category: { id: number; slug: string; title: string } | undefined;
  if (isImage) {
    if (!Number.isInteger(categoryId) || categoryId < 1) {
      return Response.json({ error: "Choose a category and a file" }, { status: 400 });
    }
    const categoryResult = await query("SELECT id, slug, title FROM categories WHERE id = ? LIMIT 1", [categoryId]);
    category = categoryResult.rows[0] as { id: number; slug: string; title: string } | undefined;
    if (!category) return Response.json({ error: "Selected category no longer exists" }, { status: 404 });
  }
  try {
    const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-120) || (isImage ? "image" : "video");
    const folder = isImage ? `assets/crazy/${category!.title}` : `assets/videos`;
    const key = `${folder}/${crypto.randomUUID()}-${safeName}`;
    const url = await uploadToR2(key, Buffer.from(await file.arrayBuffer()), file.type);
    if (isImage) {
      const alt = String(form.get("description") || category!.title).trim().slice(0, 500);
      const maxResult = await query("SELECT COALESCE(MAX(sort), -1) + 1 AS next_sort FROM images WHERE category_id = ?", [categoryId]);
      const sort = Number((maxResult.rows[0] as { next_sort?: number } | undefined)?.next_sort ?? 0);
      await execute("INSERT INTO images (src, alt, category_id, sort, featured) VALUES (?, ?, ?, ?, 0)", [url, alt || category!.title, categoryId, sort]);
      return Response.json({ ok: true, url, mediaType: "image", category: category!.title }, { status: 201 });
    }
    // Videos have no category; a missing description falls back to the filename
    // without its extension so the gallery caption is meaningful.
    const videoName = safeName.replace(/\.[^./]+$/, "");
    const title = String(form.get("description") || videoName || "Video").trim().slice(0, 250);
    const maxResult = await query("SELECT COALESCE(MAX(sort), -1) + 1 AS next_sort FROM videos");
    const sort = Number((maxResult.rows[0] as { next_sort?: number } | undefined)?.next_sort ?? 0);
    await execute("INSERT INTO videos (src, title, sort) VALUES (?, ?, ?)", [url, title, sort]);
    return Response.json({ ok: true, url, mediaType: "video", category: "Videos" }, { status: 201 });
  } catch (error) {
    console.error("Gallery media upload failed", error);
    return Response.json({ error: error instanceof Error ? error.message : "Upload failed" }, { status: 500 });
  }
}
