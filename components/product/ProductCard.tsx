import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";
import type { ProductView } from "@/lib/products";

export default function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: ProductView;
  priority?: boolean;
  className?: string;
}) {
  const primary = product.variants[0];
  const hover = product.variants[1] ?? product.variants[0];
  if (!primary) return null;

  return (
    <article className={cn("group", className)}>
      <Link href={`/products/${product.slug}`} className="block">
        <div
          className="relative aspect-[4/5] overflow-hidden bg-bone-200"
          style={{
            backgroundImage: `radial-gradient(ellipse at 50% 72%, ${primary.colorHex}22 0%, transparent 62%)`,
          }}
        >
          {product.featured && (
            <span className="absolute left-3 top-3 z-20 bg-obsidian px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white">
              Flagship
            </span>
          )}
          <span className="absolute right-3 top-3 z-20 rounded-full border border-obsidian/15 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-obsidian/55">
            {product.variants.length} colourways
          </span>

          <ResponsiveImage
            src={primary.imageUrl}
            alt={`${product.name} — ${primary.colorName}`}
            sizes="(min-width: 1024px) 25vw, 50vw"
            priority={priority}
            className="absolute inset-0 h-full w-full scale-[0.98] object-contain p-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-hover:opacity-0"
          />
          <ResponsiveImage
            src={hover.imageUrl}
            alt=""
            ariaHidden
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="absolute inset-0 h-full w-full scale-[1.04] object-contain p-6 opacity-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1] group-hover:opacity-100"
          />

          <span className="absolute inset-x-0 bottom-0 z-20 flex translate-y-full items-center justify-between bg-obsidian px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
            View product
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-display text-[13px] font-bold uppercase leading-snug tracking-[0.06em]">
              {product.name}
            </h3>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-obsidian/45">
              {product.gender === "UNISEX" ? "Unisex" : product.gender === "MEN" ? "Men" : "Women"} ·{" "}
              {primary.colorName}
            </p>
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="text-sm font-medium tabular">{formatPrice(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-[11px] tabular text-obsidian/35 line-through">
                {formatPrice(product.compareAtPrice)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          {product.variants.map((variant) => (
            <span
              key={variant.id}
              className="h-2.5 w-2.5 rounded-full ring-1 ring-obsidian/10"
              style={{ backgroundColor: variant.colorHex }}
              title={variant.colorName}
            />
          ))}
          {product.rating && (
            <span className="ml-auto text-[10px] uppercase tracking-[0.12em] text-obsidian/40">
              ★ {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}
