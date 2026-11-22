"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CircleCheck, ClipboardList, Home, Loader2, PackageSearch, Truck, XCircle } from "lucide-react";
import { addressLines, formatDate, formatPrice, type ShippingAddress } from "@/lib/utils";
import ResponsiveImage from "@/components/product/ResponsiveImage";

type TrackedOrder = {
  orderNumber: string;
  status: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: {
    line1?: string;
    line2?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    country?: string;
  };
  subtotal: number;
  shippingAmount: number;
  totalAmount: number;
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    size: string;
    unitPrice: number;
    quantity: number;
    imageUrl: string;
  }[];
};

const STEPS = [
  { key: "PENDING", label: "Order received", icon: ClipboardList },
  { key: "PROCESSING", label: "In preparation", icon: PackageSearch },
  { key: "SHIPPED", label: "In transit", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: Home },
];

export default function OrderTracker() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") ?? "");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const autoRan = useRef(false);

  const lookup = useCallback(async (number: string, mail: string) => {
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const response = await fetch(
        `/api/orders/track?order=${encodeURIComponent(number)}&email=${encodeURIComponent(mail)}`
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Order not found.");
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Network error — try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoRan.current) return;
    const initialOrder = searchParams.get("order");
    const initialEmail = searchParams.get("email");
    if (initialOrder && initialEmail) {
      autoRan.current = true;
      lookup(initialOrder, initialEmail);
    }
  }, [searchParams, lookup]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    lookup(orderNumber.trim(), email.trim());
  };

  const activeIndex = order ? STEPS.findIndex((step) => step.key === order.status) : -1;
  const cancelled = order?.status === "CANCELLED";

  return (
    <div className="container-x max-w-4xl pb-24 pt-32">
      <p className="eyebrow text-obsidian/45">Client care</p>
      <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.03em] sm:text-6xl">
        Track your order
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-obsidian/55">
        Enter the order number from your confirmation email and the email used at checkout. Guest and
        account orders are both searchable.
      </p>

      <form onSubmit={submit} className="mt-8 grid gap-3 border border-obsidian/10 bg-white p-5 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="orderNumber" className="eyebrow mb-2 block text-obsidian/45">
            Order number
          </label>
          <input
            id="orderNumber"
            required
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value.toUpperCase())}
            placeholder="MCF-8H2K4A"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="trackEmail" className="eyebrow mb-2 block text-obsidian/45">
            Email
          </label>
          <input
            id="trackEmail"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@hospital.org"
            className="field"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary mt-auto h-[46px] px-6">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Track"}
        </button>
      </form>

      {error && (
        <p className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {order && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-5">
            <div>
              <p className="eyebrow text-obsidian/40">{order.orderNumber}</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight">
                {cancelled ? "Order cancelled" : `Status — ${order.status.toLowerCase()}`}
              </h2>
              <p className="mt-1 text-xs text-obsidian/45">Placed {formatDate(order.createdAt)}</p>
            </div>
            <p className="font-display text-xl font-bold tabular">{formatPrice(order.totalAmount)}</p>
          </div>

          {cancelled ? (
            <div className="mt-6 flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              This order was cancelled. If this is unexpected, contact care@mercified.com and we'll
              sort it within one working day.
            </div>
          ) : (
            <ol className="mt-8 grid gap-4 sm:grid-cols-4">
              {STEPS.map((step, index) => {
                const complete = index <= activeIndex;
                return (
                  <li key={step.key} className="relative">
                    <div
                      className={`flex items-center gap-2 border-t-2 pt-3 ${
                        complete ? "border-emerald-clinical" : "border-obsidian/15"
                      }`}
                    >
                      {complete ? (
                        <CircleCheck className="h-4 w-4 text-emerald-clinical" strokeWidth={1.8} />
                      ) : (
                        <step.icon className="h-4 w-4 text-obsidian/30" strokeWidth={1.5} />
                      )}
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
                          complete ? "text-obsidian" : "text-obsidian/35"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
            <ul className="divide-y divide-obsidian/10 border-y border-obsidian/10">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="grid h-20 w-16 shrink-0 place-items-center bg-white">
                    <ResponsiveImage
                      src={item.imageUrl}
                      alt={item.productName}
                      sizes="64px"
                      className="h-full w-full object-contain p-1"
                    />
                  </div>
                  <div className="flex flex-1 items-start justify-between gap-4">
                    <div>
                      <p className="font-display text-[12px] font-bold uppercase tracking-[0.04em]">
                        {item.productName}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-obsidian/45">
                        {item.variantLabel.split(" / ")[0]} / {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm tabular">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border border-obsidian/10 bg-white p-5">
              <p className="eyebrow text-obsidian/40">Delivery to</p>
              <address className="mt-3 text-sm not-italic leading-relaxed text-obsidian/60">
                {order.customerName}
                {addressLines(order.shippingAddress as ShippingAddress).map((line) => (
                  <span key={line}>
                    <br />
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
