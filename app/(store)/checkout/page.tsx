import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Mercified order.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getSession();
  return (
    <div className="min-h-screen bg-bone pt-8">
      <CheckoutView user={session ? { name: session.name, email: session.email } : null} />
    </div>
  );
}
