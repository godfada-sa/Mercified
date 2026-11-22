import type { Metadata } from "next";
import OrbitalShowcase from "@/components/home/OrbitalShowcase";
import CollectionRail from "@/components/home/CollectionRail";
import AboutBand from "@/components/home/AboutBand";
import { getFeaturedProduct, listProducts } from "@/lib/products";

// Render the data-backed storefront at request time so Vercel builds do not
// need a live database just to prerender the home page.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "MERCIFIED — Built For The Shift",
  description:
    "Clinical-grade scrub sets engineered for 12-hour shifts. Four colourways, one orbital standard. Unisex medical apparel built for the floor.",
};

export default async function HomePage() {
  const [featured, all] = await Promise.all([getFeaturedProduct(), listProducts()]);
  const rail = all.filter((product) => product.id !== featured?.id).slice(0, 4);

  return (
    <>
      {featured && <OrbitalShowcase product={featured} />}
      <div className="hidden lg:block">
        <CollectionRail products={rail.length ? rail : all.slice(0, 4)} />
        <AboutBand />
      </div>
    </>
  );
}
