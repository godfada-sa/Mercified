import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  let products: { slug: string; updatedAt: Date }[] = [];
  try {
    products = await prisma.product.findMany({ select: { slug: true, updatedAt: true } });
  } catch {
    products = [];
  }

  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/collections/all`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/collections/men`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/collections/women`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/orders/track`, changeFrequency: "monthly", priority: 0.3 },
    ...products.map((product) => ({
      url: `${base}/products/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
