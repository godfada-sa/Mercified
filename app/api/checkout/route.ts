import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { generateOrderNumber, parseJson, SIZES } from "@/lib/utils";

type IncomingItem = {
  productId?: string;
  colorName?: string;
  size?: string;
  quantity?: number;
};

const SHIPPING_FEE = 12;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const items: IncomingItem[] = Array.isArray(body?.items) ? body.items : [];

  const customerName = String(body?.customerName ?? "").trim();
  const customerEmail = String(body?.customerEmail ?? "").trim().toLowerCase();
  const address = body?.shippingAddress ?? {};
  const notes = body?.notes ? String(body.notes).slice(0, 500) : null;

  if (!items.length) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }
  if (customerName.length < 2) {
    return NextResponse.json({ error: "Enter the recipient's full name." }, { status: 400 });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customerEmail)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const required = ["hseNumber", "city", "region", "country", "phone"];
  for (const field of required) {
    if (!String(address?.[field] ?? "").trim()) {
      return NextResponse.json(
        { error: `Shipping address is missing: ${field}.` },
        { status: 400 }
      );
    }
  }

  if (String(address.phone).replace(/\D/g, "").length < 9) {
    return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  }

  const session = await getSession();
  // Slugs whose stock moved, so only those product pages are revalidated.
  const touchedSlugs = new Set<string>();

  try {
    const order = await prisma.$transaction(async (tx) => {
      const lines: {
        productId: string;
        productName: string;
        variantLabel: string;
        size: string;
        unitPrice: number;
        quantity: number;
        imageUrl: string;
        variantId: string;
      }[] = [];

      for (const item of items) {
        const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
        const size = String(item.size ?? "");
        if (!SIZES.includes(size as (typeof SIZES)[number])) {
          throw new Error("Invalid size selection.");
        }

        const product = await tx.product.findUnique({
          where: { id: String(item.productId ?? "") },
          include: { variants: true },
        });
        if (!product) throw new Error("A product in your bag is no longer available.");

        touchedSlugs.add(product.slug);

        const variant = product.variants.find(
          (entry) => entry.colorName.toLowerCase() === String(item.colorName ?? "").toLowerCase()
        );
        if (!variant) throw new Error(`${product.name} is no longer available in that colour.`);

        const sizes = parseJson<Record<string, number>>(variant.sizesJson, {});
        const stock = sizes[size] ?? 0;
        if (stock < quantity) {
          throw new Error(
            `${product.name} in ${variant.colorName} / ${size} only has ${stock} left.`
          );
        }

        sizes[size] = stock - quantity;
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { sizesJson: JSON.stringify(sizes) },
        });

        lines.push({
          productId: product.id,
          productName: product.name,
          variantLabel: `${variant.colorName} / ${variant.colorHex}`,
          size,
          unitPrice: product.price,
          quantity,
          imageUrl: variant.imageUrl,
          variantId: variant.id,
        });
      }

      const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
      const shippingAmount = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
      const totalAmount = Math.round((subtotal + shippingAmount) * 100) / 100;

      let orderNumber = generateOrderNumber();
      for (let attempt = 0; attempt < 4; attempt++) {
        const clash = await tx.order.findUnique({ where: { orderNumber } });
        if (!clash) break;
        orderNumber = generateOrderNumber();
      }

      return tx.order.create({
        data: {
          orderNumber,
          userId: session?.id ?? null,
          customerEmail,
          customerName,
          shippingAddress: JSON.stringify({
            hseNumber: String(address.hseNumber ?? ""),
            city: String(address.city ?? ""),
            region: String(address.region ?? ""),
            country: String(address.country ?? ""),
            phone: String(address.phone ?? ""),
          }),
          subtotal,
          shippingAmount,
          totalAmount,
          notes,
          status: "PENDING",
          items: {
            create: lines.map((line) => ({
              productId: line.productId,
              productName: line.productName,
              variantLabel: line.variantLabel,
              size: line.size,
              unitPrice: line.unitPrice,
              quantity: line.quantity,
              imageUrl: line.imageUrl,
            })),
          },
        },
        include: { items: true },
      });
    });

    // Stock moved: refresh only the products that changed and the collection
    // listings. Everything else in the cache is left alone.
    for (const slug of touchedSlugs) revalidatePath(`/products/${slug}`);

    for (const listing of ["/collections/all", "/collections/men", "/collections/women"]) {
      revalidatePath(listing);
    }

    return NextResponse.json({
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      status: order.status,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "We could not place your order. Try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
