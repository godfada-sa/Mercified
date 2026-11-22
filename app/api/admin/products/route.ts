import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isAdmin, unauthorized } from "@/lib/admin-guard";
import { normaliseSizes, validateProduct, type ProductPayload } from "@/lib/product-admin";

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();

  const payload = (await request.json().catch(() => null)) as ProductPayload | null;
  if (!payload) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const result = validateProduct(payload);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });

  const { data } = result;

  const clash = await prisma.product.findUnique({ where: { slug: data.slug } });
  if (clash) {
    return NextResponse.json(
      { error: `A product already uses the slug “${data.slug}”.` },
      { status: 409 }
    );
  }

  const product = await prisma.product.create({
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
      variants: {
        create: data.variants.map((variant, index) => ({
          colorName: String(variant.colorName),
          colorHex: String(variant.colorHex).toUpperCase(),
          gradientStart: String(variant.gradientStart).toUpperCase(),
          gradientEnd: String(variant.gradientEnd).toUpperCase(),
          imageUrl: String(variant.imageUrl),
          sizesJson: JSON.stringify(normaliseSizes(variant.sizes)),
          sortOrder: index,
        })),
      },
    },
    include: { variants: true },
  });

  revalidatePath("/", "layout");

  return NextResponse.json({ product: { id: product.id, slug: product.slug } }, { status: 201 });
}
