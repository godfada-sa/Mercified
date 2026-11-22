"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { cn, formatPrice, SIZES } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";
import type { ProductView } from "@/lib/products";

type Slot = {
  x: number;
  y: number;
  scale: number;
  blur: number;
  opacity: number;
  rotate: number;
  z: number;
};

/**
 * Triangular orbital stage. Index 0 is the crisp foreground slot; the others
 * queue behind and to the right with depth-of-field blur.
 */
const SLOTS: Slot[] = [
  { x: -0.1, y: 0.0, scale: 1, blur: 0, opacity: 1, rotate: -1.5, z: 30 },
  { x: 0.24, y: -0.14, scale: 0.62, blur: 6, opacity: 0.85, rotate: 3, z: 20 },
  { x: 0.34, y: 0.16, scale: 0.46, blur: 9, opacity: 0.55, rotate: 6, z: 10 },
  { x: -0.3, y: 0.16, scale: 0.5, blur: 8, opacity: 0.42, rotate: -5, z: 10 },
];

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const blendSlot = (from: Slot, to: Slot, t: number): Slot => ({
  x: lerp(from.x, to.x, t),
  y: lerp(from.y, to.y, t),
  scale: lerp(from.scale, to.scale, t),
  blur: lerp(from.blur, to.blur, t),
  opacity: lerp(from.opacity, to.opacity, t),
  rotate: lerp(from.rotate, to.rotate, t),
  z: t < 0.5 ? from.z : to.z,
});

/** Shortest signed distance between two colourways, so the queue wraps around. */
const wrapDelta = (delta: number, count: number) => {
  const half = count / 2;
  return (((delta + half) % count) + count) % count - half;
};

/**
 * Where a colourway sits in the orbit for a (fractional) distance from the
 * front. Continuous, so the mobile stage follows the swipe frame by frame.
 */
const slotFor = (delta: number): Slot => {
  const last = SLOTS.length - 1;
  const distance = Math.abs(delta);
  if (distance <= 1) {
    return blendSlot(SLOTS[0], delta >= 0 ? SLOTS[1] : SLOTS[last], distance);
  }
  if (distance <= 2) {
    return blendSlot(delta >= 0 ? SLOTS[1] : SLOTS[last], SLOTS[2], distance - 1);
  }
  return SLOTS[2];
};

export default function OrbitalShowcase({ product }: { product: ProductView }) {
  const variants = product.variants;
  const count = variants.length;
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string>("M");
  const [paused, setPaused] = useState(false);
  const [dims, setDims] = useState({ w: 700, h: 420 });
  /** Fractional colourway the mobile track is scrolled to (may sit on a clone). */
  const [progress, setProgress] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /**
   * Raw slide the track sits on. The track carries a clone of the last
   * colourway at position 0 and a clone of the first at position count + 1, so
   * the strip always has a slide in either direction: that is what lets the
   * carousel roll from the last colourway straight on to the first.
   */
  const rawRef = useRef(1);
  const reduced = useReducedMotion();
  const addItem = useCart((state) => state.addItem);

  const variant = variants[active];
  const available = variant?.sizes?.[size] ?? 0;
  // Keep the queue inside the stage on narrow screens.
  const spread = dims.w < 560 ? 0.62 : 1;

  /** Latest index, readable from timers and scroll handlers without re-binding. */
  const activeRef = useRef(0);

  /**
   * Set while a programmatic scroll is in flight. Mid-sweep scroll positions
   * are ignored so each colourway the track happens to pass doesn't get
   * promoted to state (which flashed its gradient through the background).
   */
  const scrollTargetRef = useRef<number | null>(null);
  const scrollLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lockScroll = useCallback((index: number) => {
    scrollTargetRef.current = index;
    if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current);
    scrollLockTimer.current = setTimeout(() => {
      scrollTargetRef.current = null;
    }, 1200);
  }, []);

  /** The finger wins: drop any programmatic target so swiping tracks live. */
  const releaseScrollLock = useCallback(() => {
    scrollTargetRef.current = null;
    if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current);
  }, []);

  useEffect(
    () => () => {
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current);
      if (settleTimer.current) clearTimeout(settleTimer.current);
    },
    []
  );

  /** Park the track on the first real slide (not on the clone before it). */
  useEffect(() => {
    const el = carouselRef.current;
    if (!el || count < 2) return;
    el.scrollLeft = el.clientWidth;
    rawRef.current = 1;

    // A width change (rotate, desktop → phone) invalidates the pixel offset.
    const repark = () => {
      el.scrollLeft = el.clientWidth * rawRef.current;
    };
    window.addEventListener("resize", repark);
    return () => window.removeEventListener("resize", repark);
  }, [count]);

  /**
   * Once the strip comes to rest on a clone, swap the track to the equivalent
   * real slide. The orbit is unchanged by the swap, so nothing visibly moves.
   */
  const settleCarousel = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;
    const width = Math.max(el.clientWidth, 1);
    let raw = Math.round(el.scrollLeft / width);

    if (raw <= 0) {
      raw = count;
      el.scrollLeft = width * count;
    } else if (raw >= count + 1) {
      raw = 1;
      el.scrollLeft = width;
    }

    rawRef.current = raw;
    const index = raw - 1;
    setProgress(index);
    if (index !== activeRef.current) {
      activeRef.current = index;
      setActive(index);
    }
  }, [count]);

  /**
   * Single entry point for changing colourway: state, the mobile snap carousel
   * and the desktop orbit all follow it.
   */
  const goTo = useCallback(
    (index: number) => {
      const el = carouselRef.current;

      // Take the short way round: from the last colourway, "next" is one slide
      // forward on to the clone, not all the way back through the strip.
      let delta = ((index - activeRef.current) % count + count) % count;
      if (delta > count / 2) delta -= count;

      activeRef.current = index;
      setActive(index);
      if (!el) return;

      let target = rawRef.current + delta;
      if (target < 0) target += count;
      if (target > count + 1) target -= count;

      // Guard the travel: while the track moves the scroll handler stays quiet,
      // so the background cross-fades once, straight to the target.
      lockScroll(target - 1);
      el.scrollTo({ left: el.clientWidth * target, behavior: reduced ? "auto" : "smooth" });
    },
    [count, reduced, lockScroll]
  );

  /** The carousel is the source of truth while the finger is on it. */
  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const width = Math.max(el.clientWidth, 1);
    // Offset by the leading clone: raw 1 is colourway 0.
    const position = el.scrollLeft / width - 1;

    setProgress(position);

    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(settleCarousel, 140);

    const target = scrollTargetRef.current;
    if (target !== null && Math.abs(position - target) > 0.05) return;

    const index = ((Math.round(position) % count) + count) % count;
    if (index !== activeRef.current) {
      activeRef.current = index;
      setActive(index);
    }
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setDims({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || reduced || count < 2) return;
    const timer = setInterval(
      () => goTo((activeRef.current + 1) % count),
      6500
    );
    return () => clearInterval(timer);
  }, [paused, reduced, variants.length, goTo]);

  const advance = (direction: 1 | -1) =>
    goTo((activeRef.current + direction + variants.length) % variants.length);

  const handleAdd = () => {
    if (!variant || available <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
      size,
      price: product.price,
      imageUrl: variant.imageUrl,
      quantity: 1,
      maxQuantity: available,
    });
  };

  const gradientLayers = useMemo(
    () =>
      variants.map((item) => ({
        id: item.id,
        backgroundImage: `linear-gradient(135deg, ${item.gradientStart} 0%, ${item.gradientEnd} 100%)`,
      })),
    [variants]
  );

  if (!variant) return null;

  return (
    <section
      id="showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") advance(1);
        if (event.key === "ArrowLeft") advance(-1);
      }}
      className="relative isolate min-h-[100svh] overflow-hidden bg-obsidian text-white"
      aria-label="Mercified colourway showcase"
    >
      {/* Ambient gradient stack — one layer per colourway, cross-fading in lockstep */}
      <div className="absolute inset-0 -z-10">
        {gradientLayers.map((layer, index) => (
          <div
            key={layer.id}
            className="absolute inset-0 transition-opacity duration-800 ease-out"
            style={{ backgroundImage: layer.backgroundImage, opacity: index === active ? 1 : 0 }}
          />
        ))}
        <motion.div
          key={`glow-${variant.id}`}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 0.55, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-[6%] top-1/2 h-[62vw] w-[62vw] max-h-[760px] max-w-[760px] -translate-y-1/2 rounded-full blur-[130px]"
          style={{ backgroundColor: variant.colorHex }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,transparent_0%,rgba(0,0,0,0.35)_78%)]" />
        <div className="grain absolute inset-0" />
      </div>

      <div className="container-x relative grid min-h-[100svh] grid-cols-1 gap-y-2 pb-5 pt-24 sm:gap-y-5 sm:pb-12 sm:pt-32 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-x-8 lg:pb-16 lg:pt-32">
        {/* ── Headline ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 max-w-xl self-end pt-2 lg:col-start-1 lg:row-start-1"
        >
          <div className="hidden items-center gap-3 sm:flex">
            <span className="h-px w-8 bg-white/40" />
            <p className="eyebrow text-white/60">Unisex fit — XS to XXL</p>
          </div>

          <h1 className="font-display text-[15vw] font-extrabold uppercase leading-[0.85] tracking-[-0.04em] sm:mt-5 sm:text-7xl lg:text-[4.8rem] xl:text-[5.6rem]">
            Scrub wear
          </h1>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70 sm:mt-5 sm:text-[15px]">
            Professional and comfortable
          </p>
        </motion.div>

        {/* ── Colourway stage ──────────────────────────────────── */}
        <div className="relative -mx-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:self-center">
          {/*
            Mobile: the same orbital stage as the desktop, driven by a native
            scroll-snap track. The browser owns the gesture (it scrolls on the
            very first touch, before hydration) and the colourway positions are
            read from that scroll offset frame by frame, so swiping orbits the
            images through the queue exactly like the desktop drag does.
          */}
          <div className="relative lg:hidden">
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              onPointerDown={() => {
                releaseScrollLock();
                setPaused(true);
              }}
              role="group"
              aria-label="Colourways — swipe to browse"
              className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain no-scrollbar"
            >
              {[variants[count - 1], ...variants, variants[0]].map((item, slot) => (
                <div
                  key={`${item?.id}-${slot}`}
                  aria-hidden
                  className="h-[330px] w-full shrink-0 snap-center sm:h-[460px]"
                />
              ))}
            </div>

            <div aria-hidden className="pointer-events-none absolute inset-0">
              {variants.map((item, index) => {
                const slot = slotFor(wrapDelta(index - progress, variants.length));
                const front = Math.abs(wrapDelta(index - progress, variants.length)) < 0.5;
                return (
                  <div
                    key={item.id}
                    className="absolute"
                    style={{
                      left: `calc(50% + ${slot.x * 100}%)`,
                      top: `calc(50% + ${slot.y * 100}%)`,
                      transform: `translate(-50%, -50%) scale(${slot.scale}) rotate(${slot.rotate}deg)`,
                      filter: slot.blur > 0.25 ? `blur(${slot.blur}px)` : undefined,
                      opacity: slot.opacity,
                      zIndex: slot.z,
                    }}
                  >
                    {front && (
                      <span className="pointer-events-none absolute inset-x-[12%] bottom-[2%] h-6 rounded-[50%] bg-black/45 blur-2xl" />
                    )}
                    <ResponsiveImage
                      src={item.imageUrl}
                      alt={`${product.name} in ${item.colorName}`}
                      sizes="(min-width: 640px) 52vw, 78vw"
                      priority={index === 0}
                      skeleton={false}
                      draggable={false}
                      className="relative h-[300px] w-auto max-w-[86vw] select-none sm:h-[430px]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop: the 3D orbital stage. */}
          <div
            ref={stageRef}
            className="relative hidden h-[600px] w-full lg:block"
            style={{ perspective: 1400 }}
          >
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.14}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60 || info.velocity.x < -320) advance(1);
                else if (info.offset.x > 60 || info.velocity.x > 320) advance(-1);
              }}
              className="absolute inset-0 cursor-grab active:cursor-grabbing"
            >
              {variants.map((item, index) => {
                const relative = (index - active + variants.length) % variants.length;
                const slot = SLOTS[relative];
                return (
                  <div
                    key={item.id}
                    className="absolute left-1/2 top-1/2 w-[72%] max-w-[480px] -translate-x-1/2 -translate-y-1/2 sm:w-[64%] lg:w-[70%]"
                    style={{ zIndex: slot.z }}
                  >
                    <motion.button
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`Orbit ${item.colorName} to front`}
                      aria-current={relative === 0}
                      initial={false}
                      animate={{
                        x: slot.x * dims.w * spread,
                        y: slot.y * dims.h,
                        scale: slot.scale,
                        rotate: slot.rotate,
                        opacity: slot.opacity,
                        filter: `blur(${slot.blur}px)`,
                      }}
                      transition={{
                        duration: reduced ? 0.01 : 0.78,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative block w-full cursor-grab active:cursor-grabbing"
                    >
                      {/* Shadows only on the crisp front slot: on the blurred back
                          slots the blur clips them into dark rectangles. */}
                      {relative === 0 && (
                        <span className="pointer-events-none absolute inset-x-[12%] bottom-[2%] h-6 rounded-[50%] bg-black/45 blur-2xl" />
                      )}
                      <ResponsiveImage
                        src={item.imageUrl}
                        alt={`${product.name} in ${item.colorName}`}
                        sizes="(min-width: 1024px) 40vw, 72vw"
                        priority={relative === 0}
                        skeleton={false}
                        draggable={false}
                        className={cn(
                          "relative h-auto w-full select-none",
                          relative === 0 && "drop-shadow-[0_40px_60px_rgba(0,0,0,0.45)]"
                        )}
                      />
                    </motion.button>
                  </div>
                );
              })}
            </motion.div>

          </div>

          <div className="absolute bottom-0 right-2 z-40 flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.18em] text-white/45 tabular">
              {String(active + 1).padStart(2, "0")}
              <span className="text-white/20"> / {String(variants.length).padStart(2, "0")}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => advance(-1)}
                aria-label="Previous colourway"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white/70 transition-colors hover:border-white hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => advance(1)}
                aria-label="Next colourway"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white/70 transition-colors hover:border-white hover:text-white"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Purchase controls ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 lg:col-start-1 lg:row-start-2 lg:self-start"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <span className="font-display text-2xl font-bold tabular tracking-tight sm:text-3xl">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-sm tabular text-white/40 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
            <span className="hidden rounded-full border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-white/55 sm:inline-block">
              {variant.colorName}
            </span>
          </div>

          {/* Colour swatches */}
          <div className="mt-5 flex items-center justify-between sm:mt-6">
            <div className="flex items-center gap-3">
              {variants.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Select ${item.colorName}`}
                  aria-pressed={index === active}
                  className={cn(
                    "group relative grid h-11 w-11 place-items-center rounded-full border transition-all duration-300",
                    index === active
                      ? "border-white/90"
                      : "border-white/25 hover:border-white/60"
                  )}
                >
                  <span
                    className="h-8 w-8 rounded-full shadow-inner ring-1 ring-black/20 transition-transform duration-300 group-hover:scale-95"
                    style={{
                      backgroundColor: item.colorHex,
                      backgroundImage: `linear-gradient(140deg, ${item.gradientEnd} 0%, ${item.colorHex} 45%, ${item.gradientStart} 100%)`,
                    }}
                  />
                </button>
              ))}
            </div>
            <span className="hidden text-[10px] uppercase tracking-[0.18em] text-white/35 tabular sm:block">
              {String(active + 1).padStart(2, "0")} / {String(variants.length).padStart(2, "0")}
            </span>
          </div>

          {/* Size */}
          <div className="mt-5 flex items-center justify-between sm:mt-6">
            <p className="eyebrow text-white/45">Size</p>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SIZES.map((option) => {
              const stock = variant.sizes[option] ?? 0;
              const selected = size === option;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={stock <= 0}
                  onClick={() => setSize(option)}
                  className={cn(
                    "h-11 min-w-[3rem] flex-1 border px-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 sm:flex-none sm:px-3",
                    selected
                      ? "border-white bg-white text-obsidian"
                      : "border-white/25 text-white/75 hover:border-white/70 hover:text-white",
                    stock <= 0 && "cursor-not-allowed border-white/10 text-white/20 line-through"
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleAdd}
              disabled={available <= 0}
              className={cn(
                "group inline-flex flex-1 items-center justify-center gap-2.5 bg-white px-5 py-4 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-obsidian transition-all duration-300 sm:text-[0.7rem] sm:tracking-[0.2em]",
                available <= 0
                  ? "cursor-not-allowed opacity-40"
                  : "hover:bg-obsidian hover:text-white hover:ring-1 hover:ring-white/40"
              )}
            >
              <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" strokeWidth={2} />
              {available > 0 ? "Add to bag" : "Sold out"}
            </button>
            <Link
              href="/collections/all"
              className="group inline-flex flex-1 items-center justify-center gap-2 border border-white/30 px-5 py-4 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-white hover:bg-white hover:text-obsidian sm:text-[0.7rem] sm:tracking-[0.2em]"
            >
              Explore
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <p className="sr-only">{available > 0 ? `${available} in stock` : "Restocking soon"}</p>
        </motion.div>
      </div>
    </section>
  );
}
