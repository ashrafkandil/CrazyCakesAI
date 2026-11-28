import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";
import { rejectReview } from "@/lib/review-notification";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  const id = Number.parseInt((await params).id, 10);
  if (!Number.isSafeInteger(id) || id < 1) return Response.json({ ok: false, message: "Invalid review ID" }, { status: 400 });
  const success = await rejectReview(id);
  return success
    ? Response.json({ ok: true, message: "Review rejected" })
    : Response.json({ ok: false, message: "Review not found or already moderated" }, { status: 404 });
}
