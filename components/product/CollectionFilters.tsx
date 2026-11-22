"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn, CATEGORY_LABELS, SIZES } from "@/lib/utils";
import type { Category } from "@/lib/utils";

type ColorOption = { name: string; hex: string };

const CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  ...(Object.keys(CATEGORY_LABELS) as Category[]).map((key) => ({
    value: key,
    label: CATEGORY_LABELS[key],
  })),
];

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
];

export default function CollectionFilters({
  colors,
  total,
}: {
  colors: ColorOption[];
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const category = searchParams.get("category") ?? "all";
  const color = searchParams.get("color") ?? "all";
  const size = searchParams.get("size") ?? "all";
  const sort = searchParams.get("sort") ?? "featured";
  const activeCount = [category, color, size].filter((value) => value !== "all").length;

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const clearAll = () => router.push(pathname, { scroll: false });

  return (
    <div className="sticky top-0 z-40 border-b border-obsidian/10 bg-bone">
      <div className="container-x flex items-center justify-between gap-4 py-3.5">
        <div className="hidden items-center gap-1 md:flex">
          {CATEGORIES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setParam("category", item.value)}
              className={cn(
                "px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors",
                category === item.value
                  ? "bg-obsidian text-white"
                  : "text-obsidian/55 hover:text-obsidian"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] md:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters {activeCount > 0 && `(${activeCount})`}
        </button>

        <div className="flex items-center gap-4">
          <span className="hidden text-[10px] uppercase tracking-[0.16em] text-obsidian/40 sm:inline">
            {total} {total === 1 ? "piece" : "pieces"}
          </span>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="sr-only">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => setParam("sort", event.target.value)}
              className="border border-obsidian/15 bg-transparent px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] focus:outline-none"
            >
              {SORTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "container-x overflow-hidden border-t border-obsidian/10 transition-[max-height,opacity] duration-500 md:max-h-none md:overflow-visible md:border-0 md:opacity-100",
          open ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="grid gap-5 py-5 md:grid-cols-[1fr_auto_auto] md:items-end md:gap-8">
          <div>
            <p className="eyebrow mb-2.5 text-obsidian/40">Colourway</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setParam("color", "all")}
                className={cn(
                  "border px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors",
                  color === "all" ? "border-obsidian bg-obsidian text-white" : "border-obsidian/15 text-obsidian/60"
                )}
              >
                Any
              </button>
              {colors.map((option) => (
                <button
                  key={option.hex}
                  type="button"
                  onClick={() => setParam("color", option.hex)}
                  title={option.name}
                  aria-label={option.name}
                  aria-pressed={color === option.hex}
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-full border transition-all",
                    color === option.hex ? "border-obsidian" : "border-transparent hover:border-obsidian/30"
                  )}
                >
                  <span
                    className="h-6 w-6 rounded-full ring-1 ring-obsidian/10"
                    style={{ backgroundColor: option.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-2.5 text-obsidian/40">Size</p>
            <div className="flex flex-wrap gap-1.5">
              {["all", ...SIZES].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setParam("size", option)}
                  className={cn(
                    "min-w-[2.6rem] border px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors",
                    size === option
                      ? "border-obsidian bg-obsidian text-white"
                      : "border-obsidian/15 text-obsidian/60 hover:border-obsidian/40"
                  )}
                >
                  {option === "all" ? "Any" : option}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-obsidian/50 hover:text-obsidian"
              >
                <X className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-4 md:hidden">
          {CATEGORIES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setParam("category", item.value)}
              className={cn(
                "shrink-0 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]",
                category === item.value ? "bg-obsidian text-white" : "text-obsidian/55"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
