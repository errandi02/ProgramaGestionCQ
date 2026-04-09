import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import type { UserRole } from "@/lib/types";

export async function requireAuthenticatedUser() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function requireRolePageAuth(role: UserRole) {
  const session = await requireAuthenticatedUser();

  if (session.role !== role) {
    redirect("/");
  }

  return session;
}
