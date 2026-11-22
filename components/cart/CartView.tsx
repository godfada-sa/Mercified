"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, cartSubtotal, useCart } from "@/lib/store/cart";
import { cn, formatPrice } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";

const SHIPPING_FEE = 12;

export default function CartView() {
  const { items, setQuantity, removeItem, open } = useCart();
  const [mounted, setMounted] = useState(false);
  const [promo, setPromo] = useState("");
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  if (!mounted) {
    return (
      <div className="container-x pb-24 pt-32">
        <div className="h-8 w-40 animate-pulse bg-obsidian/10" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_0.8fr]">
          <div className="space-y-4">
            {[0, 1].map((index) => (
              <div key={index} className="h-36 animate-pulse border border-obsidian/10 bg-white/40" />
            ))}
          </div>
          <div className="h-64 animate-pulse border border-obsidian/10 bg-white/40" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-x pb-24 pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-7">
        <div>
          <p className="eyebrow text-obsidian/45">Checkout</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.03em] sm:text-5xl">
            Your bag
          </h1>
        </div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-obsidian/45">
          {count} {count === 1 ? "item" : "items"}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-obsidian/10 px-6 py-24 text-center">
          <ShoppingBag className="h-10 w-10 text-obsidian/20" strokeWidth={1.1} />
          <h2 className="mt-6 font-display text-2xl font-bold uppercase tracking-tight">
            Nothing in the bag yet
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-obsidian/50">
            Start with the flagship Mercified Stretch set — four colourways, seven pockets, one standard.
          </p>
          <Link href="/collections/all" className="btn-primary mt-8">
            Shop the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.55fr_0.75fr] lg:gap-14">
          <div>
            <div className="mb-4 hidden grid-cols-[1fr_auto_auto_auto] gap-6 border-b border-obsidian/10 pb-3 text-[9px] uppercase tracking-[0.18em] text-obsidian/40 sm:grid">
              <span>Product</span>
              <span className="w-28 text-center">Quantity</span>
              <span className="w-20 text-right">Total</span>
              <span className="w-6" />
            </div>

            <ul className="divide-y divide-obsidian/10 border-b border-obsidian/10">
              {items.map((item) => (
                <li key={item.key} className="grid grid-cols-[auto_1fr] gap-5 py-6 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
                  <div className="flex gap-5">
                    <Link
                      href={`/products/${item.slug}`}
                      className="grid h-32 w-24 shrink-0 place-items-center bg-white"
                    >
                      <ResponsiveImage
                        src={item.imageUrl}
                        alt={item.name}
                        sizes="112px"
                        className="h-full w-full object-contain p-2"
                      />
                    </Link>
                    <div className="flex flex-col justify-center">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-display text-sm font-bold uppercase tracking-[0.04em] hover:opacity-60"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-obsidian/50">
                        <span
                          className="h-2.5 w-2.5 rounded-full ring-1 ring-obsidian/15"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        {item.colorName}
                      </p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-obsidian/40">
                        Size {item.size}
                      </p>
                      <p className="mt-2 text-xs tabular text-obsidian/60 sm:hidden">
                        {formatPrice(item.price)} each
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="mt-3 inline-flex w-fit items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-obsidian/40 hover:text-obsidian sm:hidden"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="col-start-2 flex items-center sm:col-start-auto">
                    <div className="flex items-center border border-obsidian/15">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="grid h-9 w-9 place-items-center transition-colors hover:bg-obsidian hover:text-white"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-9 text-center text-xs tabular">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="grid h-9 w-9 place-items-center transition-colors hover:bg-obsidian hover:text-white"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="hidden w-20 text-right sm:block">
                    <p className="text-sm font-medium tabular">{formatPrice(item.price * item.quantity)}</p>
                    <p className="mt-1 text-[10px] tabular text-obsidian/35">
                      {formatPrice(item.price)} ea
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="hidden w-6 place-items-center text-obsidian/30 transition-colors hover:text-obsidian sm:grid"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/collections/all"
                className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian/55 hover:text-obsidian"
              >
                ← Continue shopping
              </Link>
              <button
                type="button"
                onClick={open}
                className="text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian/55 hover:text-obsidian"
              >
                Open quick bag
              </button>
            </div>
          </div>

          <aside className="h-fit border border-obsidian/10 bg-white p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">Summary</h2>

            <div className="mt-5 border-b border-obsidian/10 pb-4">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-obsidian/55">
                <span>{remaining > 0 ? `${formatPrice(remaining)} to free express` : "Free express shipping"}</span>
                <Truck className="h-3.5 w-3.5" strokeWidth={1.5} />
              </div>
              <div className="mt-2 h-[3px] w-full bg-obsidian/10">
                <div
                  className={cn("h-full transition-all duration-700", progress >= 100 ? "bg-emerald-clinical" : "bg-obsidian")}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-obsidian/55">Subtotal</dt>
                <dd className="tabular">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-obsidian/55">Shipping</dt>
                <dd className="tabular">{shipping === 0 ? "Complimentary" : formatPrice(shipping)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-obsidian/10 pt-3">
                <dt className="font-display text-sm font-bold uppercase tracking-[0.14em]">Total</dt>
                <dd className="font-display text-lg font-bold tabular">{formatPrice(total)}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <label htmlFor="promo" className="sr-only">
                Promo code
              </label>
              <div className="flex">
                <input
                  id="promo"
                  value={promo}
                  onChange={(event) => setPromo(event.target.value)}
                  placeholder="Promo code"
                  className="field border-r-0"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPromoMessage(
                      promo.trim().toUpperCase() === "CLINICAL10"
                        ? "Code recognised — applied at payment."
                        : "That code isn't active. Try CLINICAL10."
                    )
                  }
                  className="shrink-0 border border-obsidian/15 bg-obsidian px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white"
                >
                  Apply
                </button>
              </div>
              {promoMessage && <p className="mt-2 text-[11px] text-obsidian/50">{promoMessage}</p>}
            </div>

            <Link href="/checkout" className="btn-primary mt-5 w-full">
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="mt-5 space-y-2 border-t border-obsidian/10 pt-4 text-[10px] uppercase tracking-[0.12em] text-obsidian/45">
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} /> Secure encrypted checkout
              </p>
              <p className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5" strokeWidth={1.5} /> Express delivery 1–2 working days
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
