"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Long enough for the logo to finish drawing itself before the curtain lifts. */
const MIN_VISIBLE = 1850;
/** Failsafe: never hold the site hostage if something stalls. */
const MAX_VISIBLE = 4500;
const FADE = 480;

type Phase = "loading" | "leaving" | "done";

/** The cross and caduceus from public/logo.svg, in their own coordinate space. */
const MARKVIEW = { x: 28, y: 2, w: 172, h: 170 } as const;

const CROSS =
  "M96 8h36a10 10 0 0 1 10 10v40h40a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10h-40v40a10 10 0 0 1-10 10H96a10 10 0 0 1-10-10v-40H46a10 10 0 0 1-10-10V68a10 10 0 0 1 10-10h40V18A10 10 0 0 1 96 8Z";

const CADUCEUS = [
  "M114 48v82",
  "M112 50c-13-8-26-11-37-7 9 3 15 8 19 14 7-3 12-3 18-1",
  "M116 50c13-8 26-11 37-7-9 3-15 8-19 14-7-3-12-3-18-1",
  "M114 74c-16 6 16 12 0 18s16 12 0 18c-8 3-13 6-15 11",
  "M114 74c16 6-16 12 0 18s-16 12 0 18c8 3 13 6 15 11",
];

/**
 * Opening curtain. It sits on top of the page from the first paint, so the
 * hero's colourway frames are decoded and the fonts are ready before anyone
 * sees them — which matters most on the phones this site is built for. While
 * that happens, the logo draws itself in stroke by stroke.
 */
export default function Preloader() {
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    const started = performance.now();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      const remaining = Math.max(0, MIN_VISIBLE - (performance.now() - started));
      window.setTimeout(() => {
        setPhase("leaving");
        window.setTimeout(() => setPhase("done"), FADE);
      }, remaining);
    };

    // Only frames the visitor can actually see: the other half of the hero
    // (the desktop stage on a phone, and vice versa) is hidden and lazy, so
    // waiting on it would hold the curtain for nothing.
    const heroFrames = Array.from(document.querySelectorAll<HTMLImageElement>("#showcase img")).filter(
      (image) => image.getBoundingClientRect().width > 0
    );

    const decoded = heroFrames.map((image) =>
      image.complete
        ? image.decode().catch(() => undefined)
        : new Promise<void>((resolve) => {
            image.addEventListener("load", () => resolve(), { once: true });
            image.addEventListener("error", () => resolve(), { once: true });
          })
    );

    const fonts = typeof document !== "undefined" && document.fonts ? document.fonts.ready : Promise.resolve();

    // Decode is a nicety, not a blocker: a slow connection still gets through.
    const heroReady = Promise.race([
      Promise.allSettled(decoded),
      new Promise((resolve) => window.setTimeout(resolve, 1800)),
    ]);

    Promise.allSettled([fonts, heroReady]).then(finish);
    const failsafe = window.setTimeout(finish, MAX_VISIBLE);

    return () => window.clearTimeout(failsafe);
  }, []);

  useEffect(() => {
    if (phase !== "loading") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Mercified"
      className={cn(
        "fixed inset-0 z-[120] flex flex-col items-center justify-center bg-obsidian text-white transition-opacity duration-500 ease-out",
        phase === "leaving" && "pointer-events-none opacity-0"
      )}
    >
      <div className="relative flex flex-col items-center px-8">
        <svg
          aria-hidden
          viewBox={`${MARKVIEW.x} ${MARKVIEW.y} ${MARKVIEW.w} ${MARKVIEW.h}`}
          className="h-24 w-24 sm:h-28 sm:w-28"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outline of the cross, drawn first and left in the background. */}
          <path
            className="pl-draw pl-draw-cross"
            pathLength={1}
            d={CROSS}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={2.5}
          />

          <g stroke="currentColor" strokeWidth={4.5}>
            {CADUCEUS.map((d, index) => (
              <path
                key={d}
                className={cn("pl-draw", `pl-draw-${index + 1}`)}
                pathLength={1}
                d={d}
              />
            ))}
          </g>

          <circle className="pl-dot" cx="114" cy="45" r="6" fill="currentColor" />
        </svg>

        <p className="pl-reveal mt-5 font-display text-3xl font-extrabold uppercase tracking-[0.06em] sm:text-4xl">
          Mercified
        </p>
        <p className="pl-reveal pl-reveal-2 mt-2 text-[9px] font-medium uppercase tracking-[0.5em] text-white/45 sm:text-[10px]">
          Medical Apparel
        </p>
      </div>

      <span className="sr-only">Loading</span>
    </div>
  );
}
