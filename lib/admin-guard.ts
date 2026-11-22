import "server-only";
import { getSession } from "@/lib/auth";

export async function isAdmin() {
  const session = await getSession();
  return session?.role === "ADMIN";
}

export const unauthorized = () =>
  Response.json({ error: "Admin access required." }, { status: 401 });
