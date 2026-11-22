import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import type { ProductView } from "@/lib/products";

export default function CollectionRail({
  products,
  title = "The current roster",
  eyebrow = "New in",
  href = "/collections/all",
}: {
  products: ProductView[];
  title?: string;
  eyebrow?: string;
  href?: string;
}) {
  if (!products.length) return null;

  return (
    <section className="bg-bone pb-14 pt-4 sm:pb-20">
      <div className="container-x flex flex-wrap items-end justify-between gap-4 py-8 sm:py-10">
        <div>
          <p className="eyebrow text-obsidian/45">{eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] sm:text-4xl">
            {title}
          </h2>
        </div>
        <Link
          href={href}
          className="tap-target group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian/60 transition-colors hover:text-obsidian"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="container-x grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 2} />
        ))}
      </div>
    </section>
  );
}
