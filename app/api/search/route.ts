import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseJson } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();
  if (query.length < 2) return NextResponse.json({ results: [] });

  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: query } },
        { description: { contains: query } },
        { variants: { some: { colorName: { contains: query } } } },
      ],
    },
    include: {
      variants: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
    take: 9,
  });

  return NextResponse.json({
    results: products
      .filter((product) => product.variants.length > 0)
      .map((product) => ({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        category: product.category,
        image: product.variants[0].imageUrl,
        colorName: product.variants[0].colorName,
        sizes: parseJson<Record<string, number>>(product.variants[0].sizesJson, {}),
      })),
  });
}
