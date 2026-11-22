"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { cn, formatPrice, SIZES } from "@/lib/utils";
import type { ProductView } from "@/lib/products";
import SizeGuideModal from "@/components/product/SizeGuideModal";
import ResponsiveImage, { imageProps } from "@/components/product/ResponsiveImage";

export default function ProductDetail({ product }: { product: ProductView }) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string>(SIZES[2]);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("fabric");
  const [guideOpen, setGuideOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [galleryLoaded, setGalleryLoaded] = useState(false);
  const addItem = useCart((state) => state.addItem);

  const variant = product.variants[active];
  const stock = variant?.sizes?.[size] ?? 0;
  const max = Math.max(1, stock);

  useEffect(() => {
    setQuantity(1);
  }, [active, size]);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2200);
    return () => clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    setGalleryLoaded(false);
  }, [active]);

  const gradients = useMemo(
    () =>
      product.variants.map((item) => ({
        id: item.id,
        backgroundImage: `linear-gradient(150deg, ${item.gradientStart} 0%, ${item.gradientEnd} 100%)`,
      })),
    [product.variants]
  );

  if (!variant) return null;

  const handleAdd = () => {
    if (stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
      size,
      price: product.price,
      imageUrl: variant.imageUrl,
      quantity,
      maxQuantity: stock,
    });
    setAdded(true);
  };

  const accordions = [
    {
      id: "fabric",
      title: "Fabric & care",
      body: `${product.fabric}. Machine wash cold with like colours, tumble dry low, warm iron if needed. Do not bleach. Colour-locked to 60 industrial washes.`,
    },
    {
      id: "fit",
      title: "Fit & sizing",
      body: `${product.name} is cut ${product.fit.toLowerCase()}. The model is 5'10" wearing a size M. Between sizes? Size up for a relaxed drape, down for a sculpted line.`,
    },
    {
      id: "shipping",
      title: "Shipping & returns",
      body: "Complimentary express shipping on orders over GH₵150. Otherwise a GH₵12 flat rate with 1–2 working-day delivery. Unworn pieces can be returned within 30 days with a free label.",
    },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-obsidian text-white">
        <div className="absolute inset-0 -z-10">
          {gradients.map((layer, index) => (
            <div
              key={layer.id}
              className="absolute inset-0 transition-opacity duration-800 ease-out"
              style={{ backgroundImage: layer.backgroundImage, opacity: index === active ? 1 : 0 }}
            />
          ))}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(255,255,255,0.08)_0%,transparent_55%)]" />
          <div className="grain absolute inset-0" />
        </div>

        <div className="container-x grid gap-10 pb-28 pt-28 lg:grid-cols-2 lg:gap-16 lg:pb-20 lg:pt-32">
          {/* Gallery */}
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/40">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span>/</span>
              <Link href={`/collections/${product.gender.toLowerCase()}`} className="hover:text-white">
                {product.gender === "UNISEX" ? "All" : product.gender.toLowerCase()}
              </Link>
              <span>/</span>
              <span className="text-white/70">{product.name}</span>
            </div>

            <div className="relative mt-8 aspect-square w-full overflow-hidden">
              <div className="pointer-events-none absolute inset-x-[14%] bottom-[6%] h-8 rounded-[50%] bg-black/40 blur-2xl" />
              {!galleryLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-[6%] animate-pulse bg-white/[0.06]"
                />
              )}
              <AnimatePresence mode="wait">
                <motion.img
                  key={variant.id}
                  {...imageProps({
                    src: variant.imageUrl,
                    alt: `${product.name} — ${variant.colorName}`,
                    sizes: "(min-width: 1024px) 45vw, 92vw",
                    priority: true,
                  })}
                  onLoad={() => setGalleryLoaded(true)}
                  onError={() => setGalleryLoaded(true)}
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.02, y: -8 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full w-full object-contain drop-shadow-[0_50px_70px_rgba(0,0,0,0.5)]"
                />
              </AnimatePresence>

              <span className="absolute left-0 top-0 border border-white/20 px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-white/60">
                {String(active + 1).padStart(2, "0")} / {String(product.variants.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-6 flex gap-3">
              {product.variants.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`View ${item.colorName}`}
                  aria-pressed={index === active}
                  className={cn(
                    "grid h-20 w-16 place-items-center border bg-white/5 transition-all",
                    index === active ? "border-white" : "border-white/15 hover:border-white/50"
                  )}
                >
                  <ResponsiveImage
                    src={item.imageUrl}
                    alt=""
                    sizes="80px"
                    skeletonClassName="bg-white/10"
                    className="h-full w-full object-contain p-1"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Buy panel */}
          <div className="lg:pt-10">
            {/* Name kept for screen readers and SEO only — the buy panel leads with price */}
            <h1 className="sr-only">{product.name}</h1>

            <div className="flex items-center gap-3">
              <span className="eyebrow text-white/45">
                {product.gender === "UNISEX" ? "Unisex" : product.gender === "MEN" ? "Men" : "Women"} /{" "}
                {product.category.replace("_", " ").toLowerCase()}
              </span>
              {product.rating && (
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-white/55">
                  <Star className="h-3 w-3 fill-current" /> {product.rating.toFixed(1)} ·{" "}
                  {product.reviewCount} reviews
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-4">
              <span className="font-display text-2xl font-bold tabular">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-sm tabular text-white/40 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-white/55">
                {variant.colorName}
              </span>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-white/45">Colour — {variant.colorName}</p>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="tap-target inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-white/45 hover:text-white"
                >
                  <Ruler className="h-3 w-3" /> Size guide
                </button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                {product.variants.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Select ${item.colorName}`}
                    aria-pressed={index === active}
                    className={cn(
                      "tap-target grid h-10 w-10 place-items-center rounded-full border transition-all",
                      index === active ? "border-white" : "border-white/25 hover:border-white/60"
                    )}
                  >
                    <span
                      className="h-7 w-7 rounded-full ring-1 ring-black/20"
                      style={{
                        backgroundColor: item.colorHex,
                        backgroundImage: `linear-gradient(140deg, ${item.gradientEnd} 0%, ${item.colorHex} 50%, ${item.gradientStart} 100%)`,
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-white/45">Size</p>
                {stock > 0 && stock <= 5 && (
                  <span className="text-[10px] uppercase tracking-[0.14em] text-amber-200/80">
                    Only {stock} left
                  </span>
                )}
              </div>
              <div className="mt-3 grid grid-cols-6 gap-1.5">
                {SIZES.map((option) => {
                  const available = variant.sizes[option] ?? 0;
                  const selected = size === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={available <= 0}
                      onClick={() => setSize(option)}
                      className={cn(
                        "h-11 border text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors",
                        selected
                          ? "border-white bg-white text-obsidian"
                          : "border-white/20 text-white/70 hover:border-white/60 hover:text-white",
                        available <= 0 && "cursor-not-allowed border-white/10 text-white/20 line-through"
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="eyebrow mt-6 text-white/45">Quantity</p>
            <div className="mt-2.5 flex items-stretch gap-3">
              <div className="flex items-center border border-white/20">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                  className="grid h-full w-11 place-items-center transition-colors hover:bg-white/10"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-9 text-center text-sm tabular">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(max, value + 1))}
                  aria-label="Increase quantity"
                  className="grid h-full w-11 place-items-center transition-colors hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={stock <= 0}
                className={cn(
                  "group flex flex-1 items-center justify-center gap-3 px-8 py-4 text-[0.7rem] font-bold uppercase tracking-[0.2em] transition-all duration-300",
                  stock <= 0
                    ? "cursor-not-allowed bg-white/20 text-white/50"
                    : added
                      ? "bg-emerald-clinical text-white"
                      : "bg-white text-obsidian hover:bg-obsidian hover:text-white hover:ring-1 hover:ring-white/40"
                )}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" /> Added to bag
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                    {stock <= 0 ? "Sold out" : "Add to bag"}
                  </>
                )}
              </button>
            </div>

            <div className="mt-7 max-w-lg border-t border-white/10 pt-6">
              <p className="text-sm leading-relaxed text-white/65">{product.description}</p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {product.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-[11px] uppercase tracking-[0.08em] text-white/55"
                  >
                    <Check className="mt-px h-3.5 w-3.5 shrink-0 text-white/80" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-[10px] uppercase tracking-[0.12em] text-white/45">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-3.5 w-3.5" strokeWidth={1.5} /> Free express over GH₵150
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} /> 2-year seam warranty
              </span>
            </div>

            <div className="mt-8 border-t border-white/10">
              {accordions.map((item) => (
                <div key={item.id} className="border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion((current) => (current === item.id ? null : item.id))}
                    className="flex w-full items-center justify-between py-4 text-[11px] font-semibold uppercase tracking-[0.14em]"
                    aria-expanded={openAccordion === item.id}
                  >
                    {item.title}
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-300",
                        openAccordion === item.id && "rotate-180"
                      )}
                      strokeWidth={1.5}
                    />
                  </button>
                  <div
                    className={cn(
                      "grid overflow-hidden transition-[grid-template-rows,opacity] duration-300",
                      openAccordion === item.id ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <p className="min-h-0 pb-4 text-xs leading-relaxed text-white/55">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/collections/all"
              className="mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/45 hover:text-white"
            >
              Continue shopping <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile buy bar — Add to bag within thumb reach, no scrolling required */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-obsidian/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-lg lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] uppercase tracking-[0.14em] text-white/55">
              {variant.colorName} · {size}
            </p>
            <p className="mt-0.5 font-display text-base font-bold tabular">
              {formatPrice(product.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={stock <= 0}
            className={cn(
              "inline-flex shrink-0 items-center justify-center gap-2 px-6 py-3.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] transition-colors",
              stock <= 0
                ? "cursor-not-allowed bg-white/20 text-white/50"
                : added
                  ? "bg-emerald-clinical text-white"
                  : "bg-white text-obsidian active:bg-white/80"
            )}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added
              </>
            ) : stock <= 0 ? (
              "Sold out"
            ) : (
              "Add to bag"
            )}
          </button>
        </div>
      </div>

      <SizeGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </>
  );
}
