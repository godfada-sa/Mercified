"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";

type SearchResult = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  colorName: string;
  category: string;
};

const SUGGESTIONS = ["Mercified Stretch", "Emerald", "Lab coat", "Scrub set", "Cargo pants"];

export default function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(timer);
    }
    setQuery("");
    setResults([]);
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults(data.results ?? []);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-[80] flex flex-col bg-obsidian/95 text-white backdrop-blur-2xl"
        >
          <div className="container-x flex h-20 items-center justify-between border-b border-white/10">
            <span className="eyebrow text-white/50">Search the collection</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="grid h-10 w-10 place-items-center transition-opacity hover:opacity-60"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="container-x w-full flex-1 overflow-y-auto pb-20">
            <div className="flex items-center gap-4 border-b border-white/15 py-8">
              <Search className="h-6 w-6 shrink-0 text-white/40" strokeWidth={1.5} />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search scrubs, sets, lab coats…"
                className="w-full bg-transparent font-display text-3xl font-semibold tracking-tight text-white placeholder:text-white/25 focus:outline-none sm:text-5xl"
              />
              {loading && <Loader2 className="h-5 w-5 animate-spin text-white/40" />}
            </div>

            {query.trim().length < 2 ? (
              <div className="mt-10">
                <p className="eyebrow text-white/40">Trending now</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setQuery(suggestion)}
                      className="border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-white hover:text-white"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-8">
                {results.length === 0 && !loading ? (
                  <p className="py-10 text-sm text-white/50">
                    No clinical matches for “{query}”. Try “scrub”, “emerald” or “lab coat”.
                  </p>
                ) : (
                  <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((result, index) => (
                      <motion.li
                        key={result.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03, duration: 0.35 }}
                      >
                        <Link
                          href={`/products/${result.slug}`}
                          onClick={onClose}
                          className="group flex items-center gap-4 border border-white/10 bg-white/[0.03] p-3 transition-colors hover:border-white/30"
                        >
                          <div className="grid h-20 w-16 shrink-0 place-items-center bg-white/5">
                            <ResponsiveImage
                              src={result.image}
                              alt={result.name}
                              sizes="64px"
                              skeletonClassName="bg-white/10"
                              className="h-full w-full object-contain p-1 transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-semibold uppercase tracking-wide">
                              {result.name}
                            </p>
                            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-white/45">
                              {result.colorName}
                            </p>
                            <p className="mt-1.5 text-sm tabular text-white/80">
                              {formatPrice(result.price)}
                            </p>
                          </div>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
