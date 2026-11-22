import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  DollarSign,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { prisma } from "@/lib/prisma";
import { getStorefrontStats } from "@/lib/products";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, recentOrders, weekOrders] = await Promise.all([
    getStorefrontStats(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { items: true },
    }),
    prisma.order.findMany({
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: new Date(Date.now() - 6 * 86_400_000) },
      },
      select: { createdAt: true, totalAmount: true },
    }),
  ]);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const total = weekOrders
      .filter((order) => order.createdAt.toISOString().slice(0, 10) === key)
      .reduce((sum, order) => sum + order.totalAmount, 0);
    return {
      key,
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      total,
    };
  });
  const peak = Math.max(1, ...days.map((day) => day.total));

  const cards = [
    {
      label: "Revenue",
      value: formatPrice(stats.revenue),
      hint: "Excluding cancelled",
      icon: DollarSign,
    },
    {
      label: "Active orders",
      value: String(stats.orderCount),
      hint: `${stats.pending} awaiting action`,
      icon: ShoppingBag,
    },
    {
      label: "Products live",
      value: String(stats.productCount),
      hint: "Across four categories",
      icon: Boxes,
    },
    {
      label: "Low stock",
      value: String(stats.lowStock.length),
      hint: "Colourways ≤ 12 units",
      icon: AlertTriangle,
    },
  ];

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-6">
        <div>
          <p className="eyebrow text-obsidian/40">Mercified operations</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            Overview
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[10px] uppercase tracking-[0.14em] text-obsidian/35 sm:inline">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              day: "2-digit",
              month: "long",
            })}
          </span>
          <Link href="/admin/products/new" className="btn-primary px-5 py-3">
            New product
          </Link>
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="border border-obsidian/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-obsidian/40">{card.label}</p>
              <card.icon className="h-4 w-4 text-obsidian/25" strokeWidth={1.5} />
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight tabular">{card.value}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-obsidian/35">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="border border-obsidian/10 bg-white p-6">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="eyebrow text-obsidian/40">Last 7 days</p>
              <h2 className="mt-1 font-display text-lg font-bold uppercase tracking-[0.06em]">
                Revenue pulse
              </h2>
            </div>
            <p className="font-display text-xl font-bold tabular">
              {formatPrice(days.reduce((sum, day) => sum + day.total, 0))}
            </p>
          </div>

          <div className="mt-8 flex h-44 items-end gap-2 sm:gap-4">
            {days.map((day) => (
              <div key={day.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[9px] tabular text-obsidian/30 opacity-0 transition-opacity group-hover:opacity-100">
                  {day.total > 0 ? formatPrice(day.total) : "—"}
                </span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full bg-obsidian/85 transition-colors group-hover:bg-emerald-clinical"
                    style={{ height: `${Math.max(3, (day.total / peak) * 100)}%` }}
                  />
                </div>
                <span className="text-[9px] uppercase tracking-[0.14em] text-obsidian/35">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-obsidian/10 bg-white p-6">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="eyebrow text-obsidian/40">Fulfilment risk</p>
              <h2 className="mt-1 font-display text-lg font-bold uppercase tracking-[0.06em]">
                Low stock
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-[10px] uppercase tracking-[0.14em] text-obsidian/40 hover:text-obsidian"
            >
              Manage
            </Link>
          </div>

          {stats.lowStock.length === 0 ? (
            <p className="mt-6 text-sm text-obsidian/45">Every colourway is comfortably stocked.</p>
          ) : (
            <ul className="mt-5 divide-y divide-obsidian/10">
              {stats.lowStock.slice(0, 6).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em]">
                      {item.product}
                    </p>
                    <p className="text-[10px] text-obsidian/40">{item.color}</p>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold tabular ${
                      item.total <= 4 ? "text-red-600" : "text-amber-700"
                    }`}
                  >
                    {item.total} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 border border-obsidian/10 bg-white">
        <div className="flex items-center justify-between border-b border-obsidian/10 px-6 py-4">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em]">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-obsidian/40 hover:text-obsidian"
          >
            All orders <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-obsidian/10">
                {["Order", "Customer", "Items", "Placed", "Status", "Total"].map((head) => (
                  <th
                    key={head}
                    className="px-6 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-obsidian/40"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-obsidian/5 last:border-0 hover:bg-bone/40">
                  <td className="px-6 py-3.5 font-mono text-[11px] font-semibold">{order.orderNumber}</td>
                  <td className="px-6 py-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em]">
                      {order.customerName}
                    </p>
                    <p className="text-[10px] text-obsidian/40">{order.customerEmail}</p>
                  </td>
                  <td className="px-6 py-3.5 text-[11px] tabular text-obsidian/55">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </td>
                  <td className="px-6 py-3.5 text-[11px] text-obsidian/55">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-3.5 text-[11px] font-medium tabular">
                    {formatPrice(order.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
