import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Package, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { addressLines, formatDate, formatPrice, parseJson, type ShippingAddress } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmed",
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const orderNumber = (searchParams.order ?? "").trim().toUpperCase();
  const order = orderNumber
    ? await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } })
    : null;

  if (!order) {
    return (
      <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-32 text-center">
        <Package className="h-10 w-10 text-obsidian/20" strokeWidth={1.2} />
        <h1 className="mt-6 font-display text-3xl font-extrabold uppercase tracking-tight">
          No order to display
        </h1>
        <p className="mt-2 max-w-sm text-sm text-obsidian/50">
          If you've just placed an order, check your email for the confirmation. You can also look it
          up with your order number.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/orders/track" className="btn-primary">
            Track an order
          </Link>
          <Link href="/collections/all" className="btn-ghost border-obsidian/20">
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  const address = parseJson<ShippingAddress>(order.shippingAddress, {});

  return (
    <div className="container-x max-w-5xl pb-24 pt-32">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-clinical" strokeWidth={1.6} />
        <p className="eyebrow text-obsidian/45">Order confirmed</p>
      </div>

      <h1 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.03em] sm:text-6xl">
        Thank you,
        <br />
        {order.customerName.split(" ")[0]}.
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-obsidian/55">
        Your set is being prepared in our clinical facility. A confirmation has been sent to{" "}
        <span className="font-medium text-obsidian">{order.customerEmail}</span>. Express orders are
        packed within one working day.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Order number", value: order.orderNumber },
          { label: "Placed", value: formatDate(order.createdAt) },
          { label: "Total", value: formatPrice(order.totalAmount) },
        ].map((item) => (
          <div key={item.label} className="border border-obsidian/10 bg-white p-4">
            <p className="eyebrow text-obsidian/40">{item.label}</p>
            <p className="mt-2 font-display text-lg font-bold tracking-tight">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em]">
            In this order
          </h2>
          <ul className="mt-4 divide-y divide-obsidian/10 border-y border-obsidian/10">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 py-5">
                <div className="grid h-24 w-20 shrink-0 place-items-center bg-white">
                  <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-contain p-1" />
                </div>
                <div className="flex flex-1 items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-[13px] font-bold uppercase tracking-[0.04em]">
                      {item.productName}
                    </p>
                    <p className="mt-1.5 text-[11px] uppercase tracking-[0.12em] text-obsidian/45">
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

          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-obsidian/55">Subtotal</dt>
              <dd className="tabular">{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-obsidian/55">Shipping</dt>
              <dd className="tabular">
                {order.shippingAmount === 0 ? "Complimentary" : formatPrice(order.shippingAmount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-obsidian/10 pt-2">
              <dt className="font-display text-sm font-bold uppercase tracking-[0.14em]">Total</dt>
              <dd className="font-display text-lg font-bold tabular">
                {formatPrice(order.totalAmount)}
              </dd>
            </div>
          </dl>
        </div>

        <aside className="space-y-6">
          <div className="border border-obsidian/10 bg-white p-5">
            <p className="eyebrow flex items-center gap-2 text-obsidian/40">
              <Truck className="h-3.5 w-3.5" /> Shipping to
            </p>
            <address className="mt-3 text-sm not-italic leading-relaxed text-obsidian/65">
              {order.customerName}
              {addressLines(address).map((line) => (
                <span key={line}>
                  <br />
                  {line}
                </span>
              ))}
            </address>
          </div>

          <div className="border border-obsidian/10 bg-obsidian p-5 text-white">
            <p className="eyebrow text-white/45">Status</p>
            <p className="mt-2 font-display text-lg font-bold uppercase tracking-wide">
              {order.status.toLowerCase()}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-white/50">
              We'll email you the moment your parcel is handed to the courier.
            </p>
            <Link
              href={`/orders/track?order=${order.orderNumber}&email=${encodeURIComponent(order.customerEmail)}`}
              className="mt-5 inline-flex w-full items-center justify-center border border-white/25 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors hover:bg-white hover:text-obsidian"
            >
              Track this order
            </Link>
          </div>

          <Link href="/collections/all" className="btn-ghost w-full border-obsidian/20">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
