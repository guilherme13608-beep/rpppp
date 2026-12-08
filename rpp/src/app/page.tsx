import { redirect } from "next/navigation";
import { getAuthenticatedUser, getSession } from "@/lib/auth-server";

export default async function HomePage() {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect(user.role === "GM" ? "/gm" : "/characters");
  }
  const staleSession = await getSession();
  if (staleSession) {
    redirect("/api/auth/clear-session");
  }
  redirect("/login");
}
