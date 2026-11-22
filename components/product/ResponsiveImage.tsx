"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import manifest from "@/lib/responsive-images.json";

type Source = { url: string; width: number; height: number };
type Entry = { width: number; height: number; sources: Source[] };

const IMAGES = manifest as Record<string, Entry>;

const FALLBACK_WIDTH = 879;
const FALLBACK_HEIGHT = 996;

export type ResponsiveImageProps = {
  src: string;
  alt: string;
  /** Layout hint for the browser's srcSet choice. Defaults to full width. */
  sizes?: string;
  width?: number;
  height?: number;
  /** Above-the-fold images: eager + high fetch priority. */
  priority?: boolean;
  className?: string;
  /** Colour of the placeholder shown until the file arrives. */
  skeletonClassName?: string;
  /** Set false where a separate loading screen covers the artwork. */
  skeleton?: boolean;
  style?: CSSProperties;
  draggable?: boolean;
  ariaHidden?: boolean;
};

/**
 * Intrinsic size + srcSet for a product cutout.
 *
 * Widths come from `npm run assets:responsive` (lib/responsive-images.json).
 * Images added through the admin panel have no generated variants, so they
 * render as a plain `src` with the original 879×996 intrinsic box.
 */
export function imageProps({
  src,
  alt,
  sizes = "100vw",
  width,
  height,
  priority = false,
}: ResponsiveImageProps) {
  const entry = IMAGES[src];
  const srcSet = entry?.sources.length
    ? entry.sources.map((source) => `${source.url} ${source.width}w`).join(", ")
    : undefined;

  return {
    src,
    alt,
    srcSet,
    sizes: srcSet ? sizes : undefined,
    width: width ?? entry?.width ?? FALLBACK_WIDTH,
    height: height ?? entry?.height ?? FALLBACK_HEIGHT,
    loading: (priority ? "eager" : "lazy") as "eager" | "lazy",
    fetchPriority: (priority ? "high" : "auto") as "high" | "auto",
    decoding: "async" as const,
  };
}

/**
 * Product image with responsive sources, intrinsic size and a pulsing skeleton
 * until the bytes land. The placeholder is painted on the <img> itself, so no
 * extra wrapper is introduced and existing layouts keep their exact geometry.
 */
export default function ResponsiveImage(props: ResponsiveImageProps) {
  const { className, style, draggable, ariaHidden, skeletonClassName, skeleton = true } = props;
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Images served from cache finish before hydration, so onLoad never fires
  // for them — check `complete` once on mount instead of pulsing forever.
  useEffect(() => {
    if (ref.current?.complete) setLoaded(true);
  }, []);

  return (
    <img
      ref={ref}
      {...imageProps(props)}
      data-loaded={loaded || undefined}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={cn(
        className,
        "transition-[background-color] duration-500",
        skeleton &&
          !loaded &&
          cn("animate-pulse", skeletonClassName ?? "bg-obsidian/[0.06]")
      )}
      style={style}
      draggable={draggable}
      aria-hidden={ariaHidden || undefined}
    />
  );
}
