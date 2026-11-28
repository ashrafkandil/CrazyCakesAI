import { redirect } from "next/navigation";

/** Theme selection belongs to the website settings, not the shared admin tools. */
export default function AdminThemesRedirect() {
  redirect("/settings/theme");
}
