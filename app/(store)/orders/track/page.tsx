import type { Metadata } from "next";
import { Suspense } from "react";
import OrderTracker from "@/components/orders/OrderTracker";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Look up a Mercified order by order number and email.",
};

export default function TrackOrderPage() {
  return (
    <div className="min-h-screen bg-bone pt-8">
      <Suspense
        fallback={
          <div className="container-x max-w-4xl pb-24 pt-32">
            <div className="h-10 w-64 animate-pulse bg-obsidian/10" />
            <div className="mt-8 h-40 animate-pulse border border-obsidian/10 bg-white/40" />
          </div>
        }
      >
        <OrderTracker />
      </Suspense>
    </div>
  );
}
