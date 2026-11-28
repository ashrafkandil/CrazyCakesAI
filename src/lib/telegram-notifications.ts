import "server-only";

import { query } from "@/lib/db";

type NotificationEvent = "contact" | "review";

type TelegramSettings = {
  enabled: boolean;
  contactEnabled: boolean;
  reviewEnabled: boolean;
  botToken: string;
  chatId: string;
};

async function getTelegramSettings(): Promise<TelegramSettings> {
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
  const values = new Map(
    result.rows.map((row) => [String(row["key"]), String(row["value"] ?? "").trim()]),
  );
  return {
    enabled: values.get(keys[0]!) === "1",
    contactEnabled: values.get(keys[1]!) === "1",
    reviewEnabled: values.get(keys[2]!) === "1",
    botToken: values.get(keys[3]!) ?? "",
    chatId: values.get(keys[4]!) ?? "",
  };
}

export async function sendTelegramNotification(
  event: NotificationEvent,
  text: string,
): Promise<"sent" | "disabled" | "not-configured"> {
  const settings = await getTelegramSettings();
  if (!settings.enabled || (event === "contact" && !settings.contactEnabled) || (event === "review" && !settings.reviewEnabled)) {
    return "disabled";
  }
  if (!settings.botToken || !settings.chatId) return "not-configured";

  let response: Response;
  try {
    response = await fetch(`https://api.telegram.org/bot${settings.botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: settings.chatId, text: text.slice(0, 4096) }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error("Telegram notification request failed.");
  }

  if (!response.ok) {
    // The request URL contains the bot token; never log the URL or Telegram response body.
    throw new Error(`Telegram notification failed with HTTP ${response.status}.`);
  }
  const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
  if (!result?.ok) throw new Error("Telegram rejected the notification.");
  return "sent";
}

const contactRate = new Map<string, number[]>();
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_MAX_REQUESTS = 5;

export async function handleContactNotification(request: Request): Promise<Response> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (contactRate.get(ip) ?? []).filter((time) => now - time < CONTACT_WINDOW_MS);
  if (recent.length >= CONTACT_MAX_REQUESTS) {
    contactRate.set(ip, recent);
    return Response.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  recent.push(now);
  contactRate.set(ip, recent);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  const name = typeof input["name"] === "string" ? input["name"].trim().slice(0, 120) : "";
  const eventType = typeof input["eventType"] === "string" ? input["eventType"].trim().slice(0, 120) : "";
  const eventDate = typeof input["eventDate"] === "string" ? input["eventDate"].trim().slice(0, 40) : "";
  if (!name || !eventType || !eventDate) {
    return Response.json({ error: "Name, event type, and event date are required." }, { status: 400 });
  }

  const message = [
    "New custom quote inquiry",
    `Name: ${name}`,
    `Event: ${eventType}`,
    `Date: ${eventDate}`,
    "Check the contact email for the full inquiry.",
  ].join("\n");
  try {
    const status = await sendTelegramNotification("contact", message);
    return Response.json({ ok: true, notification: status });
  } catch {
    console.error("Telegram contact notification failed.");
    return Response.json({ error: "Notification could not be sent." }, { status: 502 });
  }
}
