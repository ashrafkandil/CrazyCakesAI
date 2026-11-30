import { query, execute } from "@/lib/db";
import type { SiteContent } from "@/lib/content";
import { versionedImageUrl } from "@/lib/image-url";

export type Theme = {
  id: number;
  name: string;
  primaryColor: string;
  primaryForeground: string;
  secondaryColor: string;
  secondaryForeground: string;
  background: string;
  surface: string;
  muted: string;
  mutedForeground: string;
  border: string;
  gold: string;
  overlay: string;
  blush: string;
  isDefault: boolean;
  sort: number;
};

export type GalleryCategory = { id: number; slug: string; title: string; sort: number };

export type GalleryImage = {
  id: number;
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort: number;
  featured: boolean;
  categorySlug: string;
  categoryTitle: string;
};

export type GalleryVideo = {
  id: number;
  src: string;
  title: string;
  sort: number;
};

export type Testimonial = {
  id: number;
  author: string;
  initials: string;
  date: string;
  quote: string;
  rating: number;
};

export type SocialLink = {
  id: number;
  label: string;
  href: string;
  icon: string;
  sort: number;
  active: boolean;
};

export type GalleryPage = {
  categories: GalleryCategory[];
  images: GalleryImage[];
  videos: GalleryVideo[];
  activeCategory: string;
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

type ImageRow = {
  id: number;
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort: number;
  featured: number;
  slug: string;
  title: string;
};

type VideoRow = {
  id: number;
  src: string;
  title: string;
  sort: number;
};

type TestimonialRow = {
  id: number;
  author: string;
  initials: string;
  review_date: string;
  quote: string;
  rating: number;
};

/** Display fallback for a video with an empty title: the filename without extension. */
function videoDisplayName(src: string): string {
  const lastSegment = src.split("/").pop() ?? src;
  const decoded = decodeURIComponent(lastSegment);
  const name = decoded.replace(/\.[^./]+$/, "");
  return name || src;
}

function clampPage(value: number | undefined, pageCount: number) {
  if (!Number.isFinite(value) || !value || value < 1) return 1;
  return Math.min(Math.floor(value), pageCount);
}
function shuffleImages<T>(items: T[], seed: string) {
  let state = 2166136261;
  for (const character of seed) {
    state = Math.imul(state ^ character.charCodeAt(0), 16777619);
  }
  const random = () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    const item = shuffled[index]!;
    shuffled[index] = shuffled[swapIndex]!;
    shuffled[swapIndex] = item;
  }
  return shuffled;
}

export async function getGallery(
  options: {
    category?: string | undefined;
    page?: number | undefined;
    pageSize?: number | undefined;
    shuffleSeed?: string | undefined;
  } = {},
): Promise<GalleryPage> {
  const pageSize = Math.max(1, options.pageSize ?? 6);
  const category = options.category && options.category !== "all" ? options.category : null;

  const categoriesResult = await query("SELECT id, slug, title, sort FROM categories ORDER BY sort, id");
  const categories = categoriesResult.rows as unknown as GalleryCategory[];

  const where = category ? "c.slug = ?" : "";
  const params = category ? [category] : [];

  const totalResult = await query(
    `SELECT COUNT(*) AS n FROM images i JOIN categories c ON c.id = i.category_id ${where ? `WHERE ${where}` : ""}`,
    params
  );
  const totalRow = totalResult.rows[0] as unknown as { n: number } | undefined;
  const total = totalRow?.n || 0;

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = clampPage(options.page, pageCount);
  const offset = (page - 1) * pageSize;

  const imageQuery = `SELECT i.id, i.src, i.alt, i.width, i.height, i.sort, i.featured, c.slug, c.title
    FROM images i JOIN categories c ON c.id = i.category_id
    ${where ? `WHERE ${where}` : ""}
    ORDER BY i.sort, i.id`;

  const allRowsResult = category
    ? await query(`${imageQuery} LIMIT ? OFFSET ?`, [...params, pageSize, offset])
    : await query(imageQuery);

  const allRows = allRowsResult.rows as unknown as ImageRow[];
  const rows = category
    ? allRows
    : shuffleImages(allRows, options.shuffleSeed ?? "gallery-default").slice(
        offset,
        offset + pageSize,
      );

  const images: GalleryImage[] = rows.map((row) => ({
    id: row.id,
    src: versionedImageUrl(row.src),
    alt: row.alt,
    width: row.width,
    height: row.height,
    sort: row.sort,
    featured: row.featured === 1,
    categorySlug: row.slug,
    categoryTitle: row.title,
  }));

  const videoRowsResult = await query(
    `SELECT v.id, v.src, v.title, v.sort
     FROM videos v
     ORDER BY v.sort, v.id`,
    []
  );
  const videoRows = videoRowsResult.rows as unknown as VideoRow[];
  const videos: GalleryVideo[] = videoRows.map((row) => ({
    id: row.id,
    src: versionedImageUrl(row.src),
    title: (row.title ?? "").trim() || videoDisplayName(row.src),
    sort: row.sort,
  }));

  return {
    categories,
    images,
    videos,
    activeCategory: category ?? "all",
    page,
    pageSize,
    total,
    pageCount,
  };
}

/** Returns the exact pricing photo URL stored in the gallery database row. */
export async function getPricingImageUrl(): Promise<string | null> {
  const result = await query(
    "SELECT src FROM images WHERE lower(src) LIKE ? ORDER BY id LIMIT 1",
    ["%/4_img_4937.jpeg%"],
  );
  const row = result.rows[0] as unknown as { src: string } | undefined;
  return row?.src ? versionedImageUrl(row.src) : null;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const rowsResult = await query(
    "SELECT id, author, initials, review_date, quote, rating FROM testimonials WHERE published = 1 ORDER BY sort, id",
  );
  const rows = rowsResult.rows as unknown as TestimonialRow[];

  return rows.map((row) => ({
    id: row.id,
    author: row.author,
    initials: row.initials,
    date: row.review_date,
    quote: row.quote,
    rating: row.rating,
  }));
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  const rowsResult = await query(
    "SELECT id, label, href, icon, sort, active FROM social_links WHERE active = 1 ORDER BY sort, id",
  );
  const rows = rowsResult.rows as unknown as {
    id: number;
    label: string;
    href: string;
    icon: string;
    sort: number;
    active: number;
  }[];

  return rows.map((row) => ({
    id: row.id,
    label: row.label,
    href: row.href,
    icon: row.icon,
    sort: row.sort,
    active: row.active === 1,
  }));
}

export type { SiteContent };

export async function getEventTypes(): Promise<string[]> {
  const rowsResult = await query("SELECT label FROM event_types ORDER BY sort, id");
  const rows = rowsResult.rows as unknown as { label: string }[];
  return rows.map((row) => row.label);
}

export async function getThemes(): Promise<Theme[]> {
  const rowsResult = await query(
    "SELECT id, name, primary_color, primary_foreground, secondary_color, secondary_foreground, background, surface, muted, muted_foreground, border, gold, overlay, blush, is_default, sort FROM themes ORDER BY sort, id",
  );
  const rows = rowsResult.rows as unknown as {
    id: number;
    name: string;
    primary_color: string;
    primary_foreground: string;
    secondary_color: string;
    secondary_foreground: string;
    background: string;
    surface: string;
    muted: string;
    muted_foreground: string;
    border: string;
    gold: string;
    overlay: string;
    blush: string;
    is_default: number;
    sort: number;
  }[];

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    primaryColor: row.primary_color,
    primaryForeground: row.primary_foreground,
    secondaryColor: row.secondary_color,
    secondaryForeground: row.secondary_foreground,
    background: row.background,
    surface: row.surface,
    muted: row.muted,
    mutedForeground: row.muted_foreground,
    border: row.border,
    gold: row.gold,
    overlay: row.overlay,
    blush: row.blush,
    isDefault: row.is_default === 1,
    sort: row.sort,
  }));
}

export async function getDefaultTheme(): Promise<Theme | null> {
  // For backward compatibility, return the web app's default theme
  return getAppDefaultTheme("web");
}

export async function getAppDefaultTheme(appId: "web" | "android" | "ios"): Promise<Theme | null> {
  try {
    const result = await query(
      `SELECT t.* FROM themes t
       JOIN app_themes at ON t.id = at.default_theme_id
       WHERE at.app_id = ?
       LIMIT 1`,
      [appId]
    );
    const row = result.rows[0] as Record<string, unknown>;
    if (!row) return null;

    // Ensure all required fields exist
    if (!row['name'] || !row['id']) return null;

    return {
      id: row['id'] as number,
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
  } catch {
    return null;
  }
}

export async function getContent(): Promise<SiteContent> {
  const result = await query("SELECT key, value FROM content WHERE key NOT IN (?, ?, ?) ", [
    "settings.telegram_bot_token",
    "settings.twilio_auth_token",
    "settings.email_pass",
  ]);
  const rows = result.rows as unknown as { key: string; value: string }[];
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function getTelegramClientSettings() {
  const keys = [
    "settings.telegram_notifications",
    "settings.telegram_contact_notifications",
    "settings.telegram_review_notifications",
    "settings.telegram_bot_token",
    "settings.telegram_chat_id",
  ];
  const result = await query(
    `SELECT key, value FROM content WHERE key IN (${keys.map(() => "?").join(",")})`,
    keys,
  );
  const values = new Map(result.rows.map((row) => [String(row["key"]), String(row["value"] ?? "").trim()]));
  return {
    enabled: values.get(keys[0]!) === "1",
    contactEnabled: values.get(keys[1]!) === "1",
    reviewEnabled: values.get(keys[2]!) === "1",
    botToken: values.get(keys[3]!) ?? "",
    chatId: values.get(keys[4]!) ?? "",
  };
}

export function getEmailNotificationsEnabled(): boolean {
  return true; // Default to true for safety
}

export async function getEmailConfig(): Promise<{
  host: string;
  port: number;
  user: string;
  pass: string;
}> {
  const keys = [
    "settings.email_host",
    "settings.email_port",
    "settings.email_user",
    "settings.email_pass",
  ];
  try {
    const result = await query(
      `SELECT key, value FROM content WHERE key IN (${keys.map(() => "?").join(",")})`,
      keys,
    );
    const values = new Map(result.rows.map((row) => [String(row["key"]), String(row["value"] ?? "").trim()]));
    return {
      host: values.get(keys[0]!) ?? "",
      port: Number.parseInt(values.get(keys[1]!) ?? "587", 10) || 587,
      user: values.get(keys[2]!) ?? "",
      pass: values.get(keys[3]!) ?? "",
    };
  } catch {
    return { host: "", port: 587, user: "", pass: "" };
  }
}
