import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const row = await query(
      "SELECT value FROM content WHERE key = 'contact.email' LIMIT 1",
    );
    const email = ((row.rows[0] as unknown as { value: string })?.value) || "fcabakery@gmail.com";
    return Response.json({ email });
  } catch (error) {
    return Response.json({ email: "fcabakery@gmail.com" });
  }
}