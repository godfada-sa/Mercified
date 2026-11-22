import type { Metadata } from "next";
import Link from "next/link";
import CollectionFilters from "@/components/product/CollectionFilters";
import ProductCard from "@/components/product/ProductCard";
import { listProducts } from "@/lib/products";

// Filters live in the query string, so this route renders per request; the
// product queries underneath stay cached by the store layout change.
const COPY: Record<string, { eyebrow: string; title: string; blurb: string }> = {
  men: {
    eyebrow: "Men's clinical",
    title: "Built for the floor",
    blurb:
      "Straight-cut sets, cargo pants and structured lab coats. Engineered with the same antimicrobial twill across every piece.",
  },
  women: {
    eyebrow: "Women's clinical",
    title: "Sculpted for the shift",
    blurb:
      "Sculpted V-necks, tapered joggers and longline coats. Cut to move through a twelve-hour rotation without losing its line.",
  },
  all: {
    eyebrow: "The complete roster",
    title: "All collections",
    blurb:
      "Every Mercified piece in one place — scrub sets, performance tops, jogger pants and lab coats in four clinical colourways.",
  },
};

export function generateMetadata({ params }: { params: { gender: string } }): Metadata {
  const copy = COPY[params.gender] ?? COPY.all;
  return {
    title: `${copy.eyebrow} — ${copy.title}`,
    description: copy.blurb,
  };
}

export default async function CollectionsPage({
  params,
  searchParams,
}: {
  params: { gender: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const gender = ["men", "women"].includes(params.gender) ? params.gender : "all";
  const copy = COPY[gender] ?? COPY.all;

  const category = typeof searchParams.category === "string" ? searchParams.category : "all";
  const color = typeof searchParams.color === "string" ? searchParams.color : "all";
  const size = typeof searchParams.size === "string" ? searchParams.size : "all";
  const sort = typeof searchParams.sort === "string" ? searchParams.sort : "featured";

  const products = await listProducts({
    gender,
    category,
    color,
    size,
  });

  const sorted = products.slice().sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return Number(b.featured) - Number(a.featured);
  });

  const colorMap = new Map<string, string>();
  products.forEach((product) =>
    product.variants.forEach((variant) => colorMap.set(variant.colorHex, variant.colorName))
  );
  const colors = [...colorMap.entries()].map(([hex, name]) => ({ hex, name }));

  return (
    <>
      <section className="bg-bone pb-4 pt-24 sm:pt-28">
        <div className="container-x">
          <nav className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-obsidian/40">
            <Link href="/" className="hover:text-obsidian">
              Home
            </Link>
            <span>/</span>
            <span className="text-obsidian/70">{copy.eyebrow}</span>
          </nav>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-obsidian/10 pb-4">
            <h1 className="font-display text-[8vw] font-extrabold uppercase leading-none tracking-[-0.03em] sm:text-4xl">
              {copy.title}
            </h1>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Men", href: "/collections/men" },
                { label: "Women", href: "/collections/women" },
                { label: "All", href: "/collections/all" },
              ].map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    gender === tab.label.toLowerCase()
                      ? "border-obsidian bg-obsidian text-white"
                      : "border-obsidian/20 text-obsidian/60 hover:border-obsidian/50 hover:text-obsidian"
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CollectionFilters colors={colors} total={sorted.length} />

      <section className="bg-bone pb-24 pt-10">
        <div className="container-x">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-obsidian/10 py-24 text-center">
              <p className="font-display text-2xl font-bold uppercase tracking-tight">
                No pieces match that filter
              </p>
              <p className="mt-2 max-w-sm text-sm text-obsidian/50">
                Try a different colourway or size — the full roster is always in stock somewhere.
              </p>
              <Link href="/collections/all" className="btn-primary mt-8">
                Reset filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
              {sorted.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
