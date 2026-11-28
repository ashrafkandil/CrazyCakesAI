export type TelegramClientSettings = {
  enabled: boolean;
  contactEnabled: boolean;
  reviewEnabled: boolean;
  botToken: string;
  chatId: string;
};

export async function sendTelegramFromClient(
  settings: TelegramClientSettings,
  event: "contact" | "review",
  text: string,
): Promise<boolean> {
  const eventEnabled = event === "contact" ? settings.contactEnabled : settings.reviewEnabled;
  if (!settings.enabled || !eventEnabled || !settings.botToken || !settings.chatId) return false;

  try {
    await fetch(`https://api.telegram.org/bot${settings.botToken}/sendMessage`, {
      method: "POST",
      mode: "no-cors",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ chat_id: settings.chatId, text: text.slice(0, 4096) }),
    });
    // Opaque no-cors responses cannot expose Telegram's HTTP status/body to browser JS.
    return true;
  } catch {
    return false;
  }
}
