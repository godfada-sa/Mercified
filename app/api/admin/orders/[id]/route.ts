import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin, unauthorized } from "@/lib/admin-guard";
import { STATUS_FLOW } from "@/lib/utils";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  if (!(await isAdmin())) return unauthorized();

  const body = await request.json().catch(() => null);
  const status = String(body?.status ?? "").toUpperCase();

  if (!STATUS_FLOW.includes(status as (typeof STATUS_FLOW)[number])) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  const existing = await prisma.order.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const order = await prisma.order.update({
    where: { id: params.id },
    data: { status },
  });

  return NextResponse.json({ ok: true, status: order.status });
}
