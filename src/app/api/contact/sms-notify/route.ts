import { handleContactNotification } from "@/lib/telegram-notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleContactNotification(request);
}
