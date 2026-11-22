import type { Metadata } from "next";
import OrdersTable from "@/components/admin/OrdersTable";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-6">
        <div>
          <p className="eyebrow text-obsidian/40">Fulfilment</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            Orders
          </h1>
          <p className="mt-2 text-xs text-obsidian/45">
            {orders.length} total · {orders.filter((order) => order.status === "PENDING").length} awaiting
            action
          </p>
        </div>
      </header>

      <div className="mt-6">
        <OrdersTable
          orders={orders.map((order) => ({
            ...order,
            createdAt: order.createdAt.toISOString(),
          }))}
        />
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-obsidian/40">
        Status changes are written to the database immediately and reflected on the customer's order
        tracking page.
      </p>
    </div>
  );
}
