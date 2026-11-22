import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isAdmin, unauthorized } from "@/lib/admin-guard";
import {
  normaliseSizes,
  validateProduct,
  type VariantPayload,
} from "@/lib/product-admin";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!(await isAdmin())) return unauthorized();

  const payload = await request.json().catch(() => null);
  if (!payload) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const result = validateProduct(payload);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
  const { data } = result;

  const existing = await prisma.product.findUnique({
    where: { id: params.id },
    include: { variants: true },
  });
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const slugClash = await prisma.product.findFirst({
    where: { slug: data.slug, id: { not: params.id } },
  });
  if (slugClash) {
    return NextResponse.json(
      { error: `Another product already uses the slug “${data.slug}”.` },
      { status: 409 }
    );
  }

  const incoming: VariantPayload[] = data.variants;
  const keptIds = incoming.map((variant) => variant.id).filter(Boolean) as string[];

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: params.id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        featuresJson: JSON.stringify(data.features),
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        gender: data.gender,
        category: data.category,
        fit: data.fit,
        fabric: data.fabric,
        featured: data.featured,
      },
    });

    await tx.productVariant.deleteMany({
      where: {
        productId: params.id,
        id: { notIn: keptIds.length ? keptIds : ["__none__"] },
      },
    });

    for (const [index, variant] of incoming.entries()) {
      const variantData = {
        colorName: String(variant.colorName),
        colorHex: String(variant.colorHex).toUpperCase(),
        gradientStart: String(variant.gradientStart).toUpperCase(),
        gradientEnd: String(variant.gradientEnd).toUpperCase(),
        imageUrl: String(variant.imageUrl),
        sizesJson: JSON.stringify(normaliseSizes(variant.sizes)),
        sortOrder: index,
      };

      if (variant.id && existing.variants.some((entry) => entry.id === variant.id)) {
        await tx.productVariant.update({ where: { id: variant.id }, data: variantData });
      } else {
        await tx.productVariant.create({
          data: { ...variantData, productId: params.id },
        });
      }
    }
  });

  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, slug: data.slug });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  if (!(await isAdmin())) return unauthorized();

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  await prisma.product.delete({ where: { id: params.id } });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
