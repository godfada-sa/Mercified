import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = (searchParams.get("order") ?? "").trim().toUpperCase();
  const email = (searchParams.get("email") ?? "").trim().toLowerCase();

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Enter both your order number and the email used at checkout." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findFirst({
    where: {
      orderNumber,
      customerEmail: email,
    },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No order matches that number and email. Check and try again." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      shippingAddress: JSON.parse(order.shippingAddress || "{}"),
      subtotal: order.subtotal,
      shippingAmount: order.shippingAmount,
      totalAmount: order.totalAmount,
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        variantLabel: item.variantLabel,
        size: item.size,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
    },
  });
}
