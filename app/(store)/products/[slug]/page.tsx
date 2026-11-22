import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/product/ProductDetail";
import ReviewsSection from "@/components/product/ReviewsSection";
import CollectionRail from "@/components/home/CollectionRail";
import { getProductBySlug, getRelatedProducts, getReviews, listProducts } from "@/lib/products";

/** Static product pages, refreshed on a short TTL and on every write. */
export const revalidate = 60;

export async function generateStaticParams() {
  const products = await listProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} — ${product.variants[0]?.colorName ?? "Clinical"}`,
    description: product.description.slice(0, 180),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 180),
      images: [product.variants[0]?.imageUrl ?? "/logo.svg"],
    },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    getReviews(product.id),
    getRelatedProducts(product.slug, product.gender),
  ]);

  return (
    <>
      <ProductDetail product={product} />
      <ReviewsSection reviews={reviews} rating={product.rating} />
      <CollectionRail
        products={related}
        eyebrow="Pairs with"
        title="Complete the kit"
        href="/collections/all"
      />
    </>
  );
}
