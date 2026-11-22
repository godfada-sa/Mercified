import "server-only";
import { prisma } from "@/lib/prisma";
import { parseJson } from "@/lib/utils";
import type { Category, Gender } from "@/lib/utils";

export type VariantView = {
  id: string;
  colorName: string;
  colorHex: string;
  gradientStart: string;
  gradientEnd: string;
  imageUrl: string;
  sizes: Record<string, number>;
  stock: number;
  sortOrder: number;
};

export type ProductView = {
  id: string;
  name: string;
  slug: string;
  description: string;
  features: string[];
  price: number;
  compareAtPrice: number | null;
  gender: Gender;
  category: Category;
  fit: string;
  fabric: string;
  featured: boolean;
  createdAt: string;
  variants: VariantView[];
  reviewCount?: number;
  rating?: number;
};

type DbProduct = Awaited<ReturnType<typeof prisma.product.findFirst>>;

export function toProductView(
  product: NonNullable<DbProduct> & {
    variants: {
      id: string;
      colorName: string;
      colorHex: string;
      gradientStart: string;
      gradientEnd: string;
      imageUrl: string;
      sizesJson: string;
      sortOrder: number;
    }[];
    reviews?: { rating: number }[];
  }
): ProductView {
  const variants = product.variants
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((variant) => {
      const sizes = parseJson<Record<string, number>>(variant.sizesJson, {});
      return {
        id: variant.id,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        gradientStart: variant.gradientStart,
        gradientEnd: variant.gradientEnd,
        imageUrl: variant.imageUrl,
        sizes,
        stock: Object.values(sizes).reduce((sum, n) => sum + (Number(n) || 0), 0),
        sortOrder: variant.sortOrder,
      };
    });

  const reviews = product.reviews ?? [];

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    features: parseJson<string[]>(product.featuresJson, []),
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? null,
    gender: product.gender as Gender,
    category: product.category as Category,
    fit: product.fit,
    fabric: product.fabric,
    featured: product.featured,
    createdAt: product.createdAt.toISOString(),
    variants,
    reviewCount: reviews.length || undefined,
    rating: reviews.length
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : undefined,
  };
}

const include = {
  variants: {
    select: {
      id: true,
      colorName: true,
      colorHex: true,
      gradientStart: true,
      gradientEnd: true,
      imageUrl: true,
      sizesJson: true,
      sortOrder: true,
    },
  },
  reviews: { select: { rating: true } },
} as const;

export async function listProducts(filters?: {
  gender?: string;
  category?: string;
  color?: string;
  size?: string;
  maxPrice?: number;
}): Promise<ProductView[]> {
  const products = await prisma.product.findMany({
    where: {
      ...(filters?.gender && filters.gender !== "all"
        ? { gender: filters.gender.toUpperCase() }
        : {}),
      ...(filters?.category && filters.category !== "all"
        ? { category: filters.category }
        : {}),
    },
    include,
    orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
  });

  let views = products.map(toProductView);

  if (filters?.color && filters.color !== "all") {
    views = views.filter((product) =>
      product.variants.some((variant) => variant.colorHex.toLowerCase() === filters.color!.toLowerCase())
    );
  }

  if (filters?.size && filters.size !== "all") {
    views = views.filter((product) =>
      product.variants.some((variant) => (variant.sizes[filters.size!] ?? 0) > 0)
    );
  }

  if (filters?.maxPrice && filters.maxPrice > 0) {
    views = views.filter((product) => product.price <= filters.maxPrice!);
  }

  return views;
}

export async function getProductBySlug(slug: string): Promise<ProductView | null> {
  const product = await prisma.product.findUnique({ where: { slug }, include });
  return product ? toProductView(product) : null;
}

export async function getProductById(id: string): Promise<ProductView | null> {
  const product = await prisma.product.findUnique({ where: { id }, include });
  return product ? toProductView(product) : null;
}

export async function getFeaturedProduct(): Promise<ProductView | null> {
  const product =
    (await prisma.product.findFirst({ where: { featured: true }, include })) ??
    (await prisma.product.findFirst({ include }));
  return product ? toProductView(product) : null;
}

export async function getProductsByIds(ids: string[]): Promise<ProductView[]> {
  if (!ids.length) return [];
  const products = await prisma.product.findMany({ where: { id: { in: ids } }, include });
  return products.map(toProductView);
}

export async function getRelatedProducts(slug: string, gender: string): Promise<ProductView[]> {
  const products = await prisma.product.findMany({
    where: { slug: { not: slug }, gender: { in: [gender, "UNISEX"] } },
    include,
    take: 4,
    orderBy: { createdAt: "asc" },
  });
  return products.map(toProductView);
}

export async function getReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
}

export async function getStorefrontStats() {
  const [revenue, orderCount, pending, lowStockVariants, products] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { totalAmount: true },
    }),
    prisma.order.count({ where: { status: { not: "CANCELLED" } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.productVariant.findMany({
      select: { id: true, colorName: true, sizesJson: true, product: { select: { name: true, slug: true } } },
    }),
    prisma.product.count(),
  ]);

  const lowStock = lowStockVariants
    .map((variant) => {
      const sizes = parseJson<Record<string, number>>(variant.sizesJson, {});
      const total = Object.values(sizes).reduce((sum, n) => sum + (Number(n) || 0), 0);
      return {
        id: variant.id,
        product: variant.product.name,
        slug: variant.product.slug,
        color: variant.colorName,
        total,
      };
    })
    .filter((item) => item.total <= 12)
    .sort((a, b) => a.total - b.total);

  return {
    revenue: revenue._sum.totalAmount ?? 0,
    orderCount,
    pending,
    productCount: products,
    lowStock,
  };
}
