import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import ProductsTable from "@/components/admin/ProductsTable";
import { listProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await listProducts();

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-6">
        <div>
          <p className="eyebrow text-obsidian/40">Catalogue</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            Products &amp; colourways
          </h1>
          <p className="mt-2 text-xs text-obsidian/45">
            {products.length} products · {products.reduce((sum, p) => sum + p.variants.length, 0)}{" "}
            colourways
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary px-5 py-3">
          <Plus className="h-4 w-4" /> New product
        </Link>
      </header>

      <div className="mt-6">
        <ProductsTable products={products} />
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-obsidian/40">
        Colourways feed the storefront orbital carousel directly — the hex value drives the swatch and
        the gradient stops drive the ambient background. Low-stock flags appear on the overview when a
        colourway drops to 12 units or fewer.
      </p>
    </div>
  );
}
