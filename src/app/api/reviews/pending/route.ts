import { getPendingReviews } from "@/lib/review-notification";
import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  const { searchParams } = new URL(request.url);
  const appId = searchParams.get("app_id") || "web";

  try {
    const reviews = await getPendingReviews();
    return Response.json({ reviews });
  } catch (error) {
    console.error("Failed to load pending reviews:", error);
    return Response.json({ reviews: [], message: "Failed to load pending reviews." }, { status: 500 });
  }
}
