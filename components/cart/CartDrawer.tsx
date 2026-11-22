"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, cartSubtotal, useCart } from "@/lib/store/cart";
import { cn, formatPrice } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";

export default function CartDrawer() {
  const { items, isOpen, close, setQuantity, removeItem } = useCart();
  const subtotal = cartSubtotal(items);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    if (isOpen) {
      window.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90]">
          <motion.button
            type="button"
            aria-label="Close bag"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={close}
            className="absolute inset-0 h-full w-full cursor-default bg-obsidian/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-bone text-obsidian shadow-2xl"
            aria-label="Shopping bag"
          >
            <div className="flex items-center justify-between border-b border-obsidian/10 px-6 py-5">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-sm font-bold uppercase tracking-[0.18em]">
                  Your bag
                </span>
                <span className="text-xs tabular text-obsidian/45">({count})</span>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close bag"
                className="grid h-9 w-9 place-items-center transition-opacity hover:opacity-60"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="border-b border-obsidian/10 px-6 py-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-obsidian/60">
                {remaining > 0 ? (
                  <>
                    <span className="font-semibold text-obsidian">{formatPrice(remaining)}</span>{" "}
                    away from complimentary express shipping
                  </>
                ) : (
                  <span className="font-semibold text-emerald-clinical">
                    Complimentary express shipping unlocked
                  </span>
                )}
              </p>
              <div className="mt-2.5 h-[3px] w-full bg-obsidian/10">
                <motion.div
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "h-full",
                    progress >= 100 ? "bg-emerald-clinical" : "bg-obsidian"
                  )}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-8 text-center">
                  <ShoppingBag className="h-8 w-8 text-obsidian/25" strokeWidth={1.2} />
                  <p className="mt-5 font-display text-lg font-semibold uppercase tracking-wide">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-[240px] text-sm leading-relaxed text-obsidian/50">
                    Build your shift kit from the Mercified collection.
                  </p>
                  <Link
                    href="/collections/all"
                    onClick={close}
                    className="btn-primary mt-7 w-full"
                  >
                    Shop the collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-obsidian/10">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 px-6 py-5">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={close}
                        className="grid h-[104px] w-[80px] shrink-0 place-items-center overflow-hidden bg-white"
                      >
                        <ResponsiveImage
                          src={item.imageUrl}
                          alt={item.name}
                          sizes="96px"
                          className="h-full w-full object-contain p-1"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={close}
                            className="font-display text-[13px] font-bold uppercase leading-snug tracking-wide hover:opacity-60"
                          >
                            {item.name}
                          </Link>
                          <span className="shrink-0 text-sm tabular">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                        <p className="mt-1.5 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-obsidian/50">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-obsidian/15"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          {item.colorName} / {item.size}
                        </p>

                        <div className="mt-auto flex items-center justify-between pt-4">
                          <div className="flex items-center border border-obsidian/15">
                            <button
                              type="button"
                              onClick={() => setQuantity(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="grid h-8 w-8 place-items-center transition-colors hover:bg-obsidian hover:text-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs tabular">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="grid h-8 w-8 place-items-center transition-colors hover:bg-obsidian hover:text-white"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="grid h-8 w-8 place-items-center text-obsidian/40 transition-colors hover:text-obsidian"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-obsidian/10 bg-bone px-6 py-5">
                <div className="flex items-baseline justify-between">
                  <span className="eyebrow text-obsidian/55">Subtotal</span>
                  <span className="font-display text-lg font-bold tabular">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-obsidian/45">
                  Taxes and shipping calculated at checkout.
                </p>
                <Link href="/checkout" onClick={close} className="btn-primary mt-4 w-full">
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={close}
                  className="mt-3 block w-full text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian/60 underline-offset-4 hover:text-obsidian hover:underline"
                >
                  View full bag
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
