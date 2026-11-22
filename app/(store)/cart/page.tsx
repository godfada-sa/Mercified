import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review your Mercified scrub sets before checkout.",
};

export default function CartPage() {
  return (
    <div className="min-h-screen bg-bone pt-8">
      <CartView />
    </div>
  );
}
