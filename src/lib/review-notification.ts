import { query, execute } from "./db";
import { sendTelegramNotification } from "@/lib/telegram-notifications";
import {
  getEmailConfig,
  getEmailNotificationsEnabled,
  getContent
} from "./data";

export type ContactInfo = {
  email: string;
  phone: string;
};

export async function getContactInfo(): Promise<ContactInfo> {
  const content = await getContent();
  return {
    email: content["contact.email"] ?? "",
    phone: content["contact.phoneHref"] ?? content["contact.phone"] ?? "",
  };
}

/**
 * Format the review notification email.
 */
export function formatNotificationEmail(data: {
  author: string;
  rating: number;
  quote: string;
  reviewId: number;
}): string {
  const stars = "★".repeat(data.rating);
  const message = `New review submitted for approval

Review Details:
- Author: ${data.author}
- Rating: ${stars}
- Review ID: ${data.reviewId}
- Quote: "${data.quote}"

Approve this review at: /admin/reviews
(Sign in to moderate this review.)

---
Marwa Crazy Cakes Review Notification`;
  return message;
}

/**
 * Format the review notification sent to Telegram.
 */
export function formatNotificationTelegram(data: { author: string; rating: number; reviewId: number }): string {
  return [
    "New review awaiting approval",
    `Author: ${data.author}`,
    `Rating: ${"★".repeat(data.rating)}`,
    `Review ID: ${data.reviewId}`,
    "Open /admin/reviews to moderate.",
  ].join("\n");
}

/**
 * Check if Email notifications are enabled in settings.
 */
export async function shouldSendEmail(): Promise<boolean> {
  try {
    const row = await query(
      "SELECT value FROM content WHERE key = 'settings.email_notifications' LIMIT 1",
    );
    const firstRow = row.rows[0] as Record<string, string> | undefined;
    return firstRow?.['value'] === "1";
  } catch {
    return true; // Default to true for safety
  }
}

/**
 * Send email (when configured) and a Telegram notification according to Turso settings.
 */
export async function notifyNewReview(data: {
  author: string;
  rating: number;
  quote: string;
  reviewId: number;
}): Promise<void> {
  const contact = await getContactInfo();
  const email = formatNotificationEmail(data);
  const emailEnabled = await shouldSendEmail();

  // SMTP credentials and connection settings are read from the Turso content table.
  const emailConfig = await getEmailConfig();

  // Send email via SMTP (if configured and email notifications enabled)
  if (emailConfig.host && emailConfig.user && emailConfig.pass && emailEnabled) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      // @ts-ignore - nodemailer is an optional dependency
      const nodemailer = await import("nodemailer");
      const transporter = nodemailer.createTransport({
        host: emailConfig.host,
        port: emailConfig.port,
        secure: emailConfig.port === 465,
        auth: {
          user: emailConfig.user,
          pass: emailConfig.pass,
        },
      });
      await transporter.sendMail({
        from: emailConfig.user,
        to: contact.email,
        subject: "New Review Submitted - Marwa Crazy Cakes",
        text: email,
      });
    } catch (error) {
      console.error("Failed to send review notification email:", error);
    }
  }

  try {
    await sendTelegramNotification("review", formatNotificationTelegram(data));
  } catch {
    console.error("Telegram review notification failed.");
  }
}

/**
 * Get pending (unpublished) reviews.
 */
export async function getPendingReviews(): Promise<Array<{
  id: number;
  author: string;
  initials: string;
  review_date: string;
  quote: string;
  rating: number;
  sort: number;
}>> {
  const result = await query(
    "SELECT id, author, initials, review_date, quote, rating, sort FROM testimonials WHERE published = 0 ORDER BY id",
  );
  return result.rows.map(row => ({
    id: (row as Record<string, unknown>)['id'] as number,
    author: (row as Record<string, unknown>)['author'] as string,
    initials: (row as Record<string, unknown>)['initials'] as string,
    review_date: (row as Record<string, unknown>)['review_date'] as string,
    quote: (row as Record<string, unknown>)['quote'] as string,
    rating: (row as Record<string, unknown>)['rating'] as number,
    sort: (row as Record<string, unknown>)['sort'] as number,
  }));
}

/**
 * Approve a pending review by setting published = 1.
 */
export async function approveReview(id: number): Promise<boolean> {
  try {
    const result = await execute("UPDATE testimonials SET published = 1 WHERE id = ?", [id]);
    return (result as { rowsAffected: number }).rowsAffected > 0;
  } catch {
    return false;
  }
}

/** Rejects a review without discarding its record. published=-1 is retained for moderation history. */
export async function rejectReview(id: number): Promise<boolean> {
  try {
    const result = await execute("UPDATE testimonials SET published = -1 WHERE id = ? AND published = 0", [id]);
    return (result as { rowsAffected: number }).rowsAffected > 0;
  } catch {
    return false;
  }
}

/**
 * Delete a review permanently.
 */
export async function deleteReview(id: number): Promise<boolean> {
  try {
    const result = await execute("DELETE FROM testimonials WHERE id = ?", [id]);
    return (result as { rowsAffected: number }).rowsAffected > 0;
  } catch {
    return false;
  }
}
