import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();

  return NextResponse.json(
    {
      user: session
        ? { id: session.id, name: session.name, email: session.email, role: session.role }
        : null,
    },
    { headers: { "cache-control": "no-store" } }
  );
}
