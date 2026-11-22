import { cn } from "@/lib/utils";

type MercifiedLogoProps = {
  className?: string;
  /** Render the wordmark next to the emblem. */
  wordmark?: boolean;
  /** Mark-only lockup used in compact admin chrome. */
  markOnly?: boolean;
  subtitle?: string;
};

/**
 * MERCIFIED lockup — a caduceus carved into a clinical cross.
 * Drawn with `currentColor` so it flips between bone-white on cinematic
 * sections and obsidian on admin / checkout surfaces without a second asset.
 */
export function MercifiedLogo({
  className,
  wordmark = true,
  markOnly = false,
  subtitle = "MEDICAL APPAREL",
}: MercifiedLogoProps) {
  return (
    <span className={cn("inline-flex select-none items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className={cn("h-[1.9em] w-[1.9em] shrink-0", markOnly && "h-[1.6em] w-[1.6em]")}
      >
        <path
          d="M48 6h24a8 8 0 0 1 8 8v26h26a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8H80v26a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V80H14a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8h26V14a8 8 0 0 1 8-8Z"
          fill="currentColor"
          opacity="0.16"
        />
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M60 44v54" />
          <path d="M58 47c-11-7-22-9-31-6 8 2 13 7 16 12 6-2 10-2 15-1" />
          <path d="M62 47c11-7 22-9 31-6-8 2-13 7-16 12-6-2-10-2-15-1" />
          <path d="M60 66c-13 5 13 10 0 15s13 10 0 15c-7 3-11 5-12 9" />
          <path d="M60 66c13 5-13 10 0 15s-13 10 0 15c7 3 11 5 12 9" />
        </g>
        <circle cx="60" cy="39" r="6" fill="currentColor" />
      </svg>

      {!markOnly && wordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.05em] font-extrabold tracking-[0.08em]">
            MERCIFIED
          </span>
          {subtitle && (
            <span className="mt-[0.42em] text-[0.36em] font-medium tracking-[0.42em] opacity-70">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default MercifiedLogo;
