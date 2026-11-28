import { z } from "zod";

import { deleteReview } from "@/lib/review-notification";
import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  const { id: idParam } = await params;
  const id = Number.parseInt(idParam, 10);
  if (Number.isNaN(id)) {
    return Response.json({ ok: false, message: "Invalid review ID" }, { status: 400 });
  }

  const success = await deleteReview(id);
  if (success) {
    return Response.json({ ok: true, message: "Review deleted" });
  }
  return Response.json({ ok: false, message: "Review not found" }, { status: 404 });
}
