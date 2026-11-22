"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import {
  addressLines,
  cn,
  formatDateTime,
  formatPrice,
  parseJson,
  STATUS_FLOW,
  type ShippingAddress,
} from "@/lib/utils";

type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  createdAt: string;
  subtotal: number;
  shippingAmount: number;
  totalAmount: number;
  shippingAddress: string;
  notes: string | null;
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    size: string;
    quantity: number;
    unitPrice: number;
    imageUrl: string;
  }[];
};

const FILTERS = ["ALL", ...STATUS_FLOW] as const;

export default function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(orders[0]?.id ?? null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      orders.filter((order) => {
        const matchesFilter = filter === "ALL" || order.status === filter;
        const term = query.trim().toLowerCase();
        const matchesQuery =
          !term ||
          order.orderNumber.toLowerCase().includes(term) ||
          order.customerName.toLowerCase().includes(term) ||
          order.customerEmail.toLowerCase().includes(term);
        return matchesFilter && matchesQuery;
      }),
    [orders, filter, query]
  );

  const updateStatus = async (order: AdminOrder, status: string) => {
    setUpdating(order.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not update the order.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error — try again.");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border border-obsidian/10 bg-white p-3">
        <div className="flex flex-wrap items-center gap-1">
          {FILTERS.map((option) => {
            const count =
              option === "ALL" ? orders.length : orders.filter((order) => order.status === option).length;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={cn(
                  "px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors",
                  filter === option
                    ? "bg-obsidian text-white"
                    : "text-obsidian/50 hover:bg-bone hover:text-obsidian"
                )}
              >
                {option.toLowerCase()} <span className="tabular opacity-50">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-obsidian/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order, name or email"
            className="field py-2.5 pl-9 text-xs"
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">{error}</p>
      )}

      <div className="mt-4 border border-obsidian/10 bg-white">
        {filtered.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-obsidian/40">
            No orders match that view.
          </p>
        ) : (
          <ul className="divide-y divide-obsidian/10">
            {filtered.map((order) => {
              const address = parseJson<ShippingAddress>(order.shippingAddress, {});
              const isOpen = expanded === order.id;
              const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

              return (
                <li key={order.id}>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[1.1fr_1.2fr_auto_auto_auto_auto] sm:px-5">
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : order.id)}
                      className="flex items-center gap-2 text-left"
                    >
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 text-obsidian/30 transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                      <span>
                        <span className="block font-mono text-[11px] font-semibold">
                          {order.orderNumber}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-obsidian/40">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </span>
                    </button>

                    <div className="hidden min-w-0 sm:block">
                      <p className="truncate text-[11px] font-semibold uppercase tracking-[0.06em]">
                        {order.customerName}
                      </p>
                      <p className="truncate text-[10px] text-obsidian/40">{order.customerEmail}</p>
                    </div>

                    <span className="hidden text-[11px] tabular text-obsidian/50 sm:block">
                      {units} {units === 1 ? "unit" : "units"}
                    </span>

                    <StatusBadge status={order.status} />

                    <span className="text-right text-[12px] font-medium tabular">
                      {formatPrice(order.totalAmount)}
                    </span>

                    <div className="flex items-center gap-2">
                      {updating === order.id && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-obsidian/40" />
                      )}
                      <select
                        value={order.status}
                        onChange={(event) => updateStatus(order, event.target.value)}
                        disabled={updating === order.id}
                        aria-label={`Update status for ${order.orderNumber}`}
                        className="border border-obsidian/15 bg-white px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] focus:outline-none"
                      >
                        {STATUS_FLOW.map((status) => (
                          <option key={status} value={status}>
                            {status.toLowerCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="grid gap-5 border-t border-obsidian/5 bg-bone/40 px-5 py-4 lg:grid-cols-[1.4fr_0.6fr]">
                      <div>
                        <p className="eyebrow mb-2 text-obsidian/35">Items</p>
                        <ul className="space-y-2">
                          {order.items.map((item) => (
                            <li key={item.id} className="flex items-center gap-3">
                              <div className="grid h-12 w-10 shrink-0 place-items-center bg-white">
                                <img
                                  src={item.imageUrl}
                                  alt=""
                                  className="h-full w-full object-contain p-0.5"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.04em]">
                                  {item.productName}
                                </p>
                                <p className="text-[10px] text-obsidian/45">
                                  {item.variantLabel.split(" / ")[0]} / {item.size} · qty{" "}
                                  {item.quantity}
                                </p>
                              </div>
                              <span className="text-[11px] tabular">
                                {formatPrice(item.unitPrice * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {order.notes && (
                          <p className="mt-3 text-[10px] uppercase tracking-[0.1em] text-obsidian/40">
                            Notes: <span className="normal-case tracking-normal">{order.notes}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="eyebrow mb-2 flex items-center gap-1.5 text-obsidian/35">
                          <MapPin className="h-3 w-3" /> Ship to
                        </p>
                        <address className="text-[11px] not-italic leading-relaxed text-obsidian/60">
                          {order.customerName}
                          {addressLines(address).map((line) => (
                            <span key={line}>
                              <br />
                              {line}
                            </span>
                          ))}
                        </address>
                        <dl className="mt-3 space-y-1 border-t border-obsidian/10 pt-2 text-[10px] text-obsidian/45">
                          <div className="flex justify-between">
                            <dt>Subtotal</dt>
                            <dd className="tabular">{formatPrice(order.subtotal)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>Shipping</dt>
                            <dd className="tabular">{formatPrice(order.shippingAmount)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
