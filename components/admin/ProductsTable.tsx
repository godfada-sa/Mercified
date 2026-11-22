"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Star, Trash2 } from "lucide-react";
import { CATEGORY_LABELS, formatPrice } from "@/lib/utils";
import type { ProductView } from "@/lib/products";

export default function ProductsTable({ products }: { products: ProductView[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remove = async (product: ProductView) => {
    if (!window.confirm(`Delete “${product.name}” and all of its colourways?`)) return;
    setDeleting(product.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not delete the product.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error — try again.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="border border-obsidian/10 bg-white">
      {error && (
        <p className="border-b border-red-200 bg-red-50 px-5 py-3 text-xs text-red-700">{error}</p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left">
          <thead>
            <tr className="border-b border-obsidian/10">
              {["Product", "Category", "Colourways", "Stock", "Price", ""].map((head, index) => (
                <th
                  key={`${head}-${index}`}
                  className="px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-obsidian/40"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
              return (
                <tr key={product.id} className="border-b border-obsidian/5 last:border-0 hover:bg-bone/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="grid h-14 w-11 shrink-0 place-items-center bg-bone-200">
                        {product.variants[0] && (
                          <img
                            src={product.variants[0].imageUrl}
                            alt=""
                            className="h-full w-full object-contain p-0.5"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="truncate font-display text-[12px] font-bold uppercase tracking-[0.04em] hover:underline"
                          >
                            {product.name}
                          </Link>
                          {product.featured && (
                            <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" />
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] text-obsidian/35">/{product.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[11px] text-obsidian/60">
                    {CATEGORY_LABELS[product.category]}
                    <span className="mt-0.5 block text-[9px] uppercase tracking-[0.12em] text-obsidian/35">
                      {product.gender}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      {product.variants.map((variant) => (
                        <span
                          key={variant.id}
                          title={variant.colorName}
                          className="h-4 w-4 rounded-full ring-1 ring-obsidian/15"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                      ))}
                    </div>
                    <span className="mt-1 block text-[10px] text-obsidian/35">
                      {product.variants.length} total
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-[12px] font-semibold tabular ${
                        stock <= 20 ? "text-amber-700" : "text-obsidian/70"
                      }`}
                    >
                      {stock}
                    </span>
                    <span className="mt-0.5 block text-[9px] uppercase tracking-[0.12em] text-obsidian/35">
                      units
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[12px] tabular">{formatPrice(product.price)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${product.id}`}
                        aria-label={`Edit ${product.name}`}
                        className="grid h-8 w-8 place-items-center border border-obsidian/10 text-obsidian/50 transition-colors hover:border-obsidian hover:text-obsidian"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(product)}
                        disabled={deleting === product.id}
                        aria-label={`Delete ${product.name}`}
                        className="grid h-8 w-8 place-items-center border border-obsidian/10 text-obsidian/50 transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-40"
                      >
                        {deleting === product.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
