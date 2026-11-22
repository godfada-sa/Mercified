"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, Lock, ShoppingBag } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, cartSubtotal, useCart } from "@/lib/store/cart";
import { cn, formatPrice } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";

const SHIPPING_FEE = 12;

const GHANA_REGIONS = [
  "Greater Accra",
  "Ashanti",
  "Central",
  "Eastern",
  "Western",
  "Western North",
  "Volta",
  "Oti",
  "Northern",
  "Savannah",
  "North East",
  "Upper East",
  "Upper West",
  "Bono",
  "Bono East",
  "Ahafo",
];

type Props = {
  user: { name: string; email: string } | null;
};

export default function CheckoutView({ user }: Props) {
  const router = useRouter();
  const { items, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    email: user?.email ?? "",
    name: user?.name ?? "",
    hseNumber: "",
    city: "",
    region: "Greater Accra",
    country: "Ghana",
    phone: "",
    notes: "",
    card: "",
    expiry: "",
    cvc: "",
  });

  useEffect(() => setMounted(true), []);

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const summary = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        lineTotal: item.price * item.quantity,
      })),
    [items]
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!items.length) {
      setError("Your bag is empty.");
      return;
    }
    if (form.card.replace(/\s/g, "").length < 12) {
      setError("Enter a demo card number of at least 12 digits (no payment is taken).");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          customerEmail: form.email,
          shippingAddress: {
            hseNumber: form.hseNumber.trim(),
            city: form.city.trim(),
            region: form.region,
            country: form.country,
            phone: form.phone.trim(),
          },
          notes: form.notes.trim() || null,
          items: items.map((item) => ({
            productId: item.productId,
            colorName: item.colorName,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "We could not place your order. Try again.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      clear();
      router.push(`/checkout/success?order=${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setError("Network error — check your connection and try again.");
      setSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <div className="container-x pb-24 pt-32">
        <div className="h-64 animate-pulse border border-obsidian/10 bg-white/40" />
      </div>
    );
  }

  if (!items.length && !submitted) {
    return (
      <div className="container-x pb-24 pt-32">
        <div className="flex flex-col items-center border border-obsidian/10 px-6 py-24 text-center">
          <ShoppingBag className="h-10 w-10 text-obsidian/20" strokeWidth={1.1} />
          <h1 className="mt-6 font-display text-3xl font-extrabold uppercase tracking-tight">
            Nothing to check out
          </h1>
          <p className="mt-2 max-w-sm text-sm text-obsidian/50">
            Add a set to your bag and the checkout will be ready.
          </p>
          <Link href="/collections/all" className="btn-primary mt-8">
            Shop the collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x pb-24 pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-7">
        <div>
          <p className="eyebrow text-obsidian/45">Secure checkout</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.03em] sm:text-5xl">
            Complete your order
          </h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian/55 hover:text-obsidian"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to bag
        </Link>
      </div>

      <form onSubmit={submit} className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
        <div className="space-y-10">
          <section>
            <div className="flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full border border-obsidian/20 text-[10px] font-bold tabular">
                01
              </span>
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">Contact</h2>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="email" className="eyebrow mb-2 block text-obsidian/45">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={set("email")}
                  placeholder="you@hospital.org"
                  className="field"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="name" className="eyebrow mb-2 block text-obsidian/45">
                  Full name
                </label>
                <input
                  id="name"
                  required
                  value={form.name}
                  onChange={set("name")}
                  placeholder="Dr. Amara Osei"
                  className="field"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full border border-obsidian/20 text-[10px] font-bold tabular">
                02
              </span>
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">
                Shipping address
              </h2>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="hseNumber" className="eyebrow mb-2 block text-obsidian/45">
                  HSE number
                </label>
                <input
                  id="hseNumber"
                  required
                  value={form.hseNumber}
                  onChange={set("hseNumber")}
                  placeholder="HSE 12 / Plot 4B"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="city" className="eyebrow mb-2 block text-obsidian/45">
                  Town / City
                </label>
                <input
                  id="city"
                  required
                  value={form.city}
                  onChange={set("city")}
                  placeholder="Accra"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="region" className="eyebrow mb-2 block text-obsidian/45">
                  Region
                </label>
                <select
                  id="region"
                  required
                  value={form.region}
                  onChange={set("region")}
                  className="field"
                >
                  {GHANA_REGIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="country" className="eyebrow mb-2 block text-obsidian/45">
                  Country
                </label>
                <select id="country" value={form.country} onChange={set("country")} className="field">
                  <option value="Ghana">Ghana</option>
                </select>
              </div>
              <div>
                <label htmlFor="phone" className="eyebrow mb-2 block text-obsidian/45">
                  Phone
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={set("phone")}
                  placeholder="+233 24 000 0000"
                  className="field"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="notes" className="eyebrow mb-2 block text-obsidian/45">
                  Delivery notes (optional)
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={form.notes}
                  onChange={set("notes")}
                  placeholder="Landmark, gate colour, best time to deliver"
                  className="field resize-none"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full border border-obsidian/20 text-[10px] font-bold tabular">
                03
              </span>
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">Delivery</h2>
            </div>
            <div className="mt-5 border border-obsidian/20 bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-4 w-4 place-items-center rounded-full border border-obsidian">
                    <span className="h-2 w-2 rounded-full bg-obsidian" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Express delivery
                    </p>
                    <p className="mt-1 text-xs text-obsidian/50">
                      1–2 working days · tracked · signature on delivery
                    </p>
                  </div>
                </div>
                <span className="text-sm font-medium tabular">
                  {shipping === 0 ? "Free" : formatPrice(shipping)}
                </span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-obsidian/40">
              Complimentary on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full border border-obsidian/20 text-[10px] font-bold tabular">
                04
              </span>
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">Payment</h2>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-obsidian/15 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-obsidian/45">
                <Lock className="h-2.5 w-2.5" /> Demo — no charge
              </span>
            </div>
            <div className="mt-5 grid gap-4 border border-obsidian/10 bg-white p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="card" className="eyebrow mb-2 block text-obsidian/45">
                  Card number
                </label>
                <input
                  id="card"
                  inputMode="numeric"
                  value={form.card}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      card: event.target.value
                        .replace(/[^\d]/g, "")
                        .slice(0, 16)
                        .replace(/(\d{4})(?=\d)/g, "$1 "),
                    }))
                  }
                  placeholder="4242 4242 4242 4242"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="expiry" className="eyebrow mb-2 block text-obsidian/45">
                  Expiry
                </label>
                <input
                  id="expiry"
                  value={form.expiry}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      expiry: event.target.value
                        .replace(/[^\d]/g, "")
                        .slice(0, 4)
                        .replace(/(\d{2})(?=\d)/, "$1/"),
                    }))
                  }
                  placeholder="12/28"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="cvc" className="eyebrow mb-2 block text-obsidian/45">
                  CVC
                </label>
                <input
                  id="cvc"
                  inputMode="numeric"
                  value={form.cvc}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      cvc: event.target.value.replace(/[^\d]/g, "").slice(0, 4),
                    }))
                  }
                  placeholder="123"
                  className="field"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="h-fit border border-obsidian/10 bg-white p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">Order summary</h2>

          <ul className="mt-5 divide-y divide-obsidian/10 border-y border-obsidian/10">
            {summary.map((item) => (
              <li key={item.key} className="flex gap-4 py-4">
                <div className="grid h-20 w-16 shrink-0 place-items-center bg-bone-200">
                  <ResponsiveImage
                    src={item.imageUrl}
                    alt={item.name}
                    sizes="64px"
                    className="h-full w-full object-contain p-1"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[12px] font-bold uppercase tracking-[0.04em]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-obsidian/45">
                    {item.colorName} / {item.size} · Qty {item.quantity}
                  </p>
                  <p className="mt-1 text-xs tabular text-obsidian/60">{formatPrice(item.lineTotal)}</p>
                </div>
              </li>
            ))}
          </ul>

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

          {error && (
            <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={cn(
              "btn-primary mt-5 w-full",
              submitting && "cursor-wait opacity-70 hover:bg-obsidian hover:text-white"
            )}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Placing order
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" /> Place order — {formatPrice(total)}
              </>
            )}
          </button>

          <div className="mt-4 space-y-1.5 text-[10px] uppercase tracking-[0.12em] text-obsidian/40">
            <p className="flex items-center gap-2">
              <Check className="h-3 w-3" /> 30-day returns
            </p>
            <p className="flex items-center gap-2">
              <Check className="h-3 w-3" /> 2-year seam warranty
            </p>
            <p className="flex items-center gap-2">
              <Check className="h-3 w-3" /> Secure encrypted checkout
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
