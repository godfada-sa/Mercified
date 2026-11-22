import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import AuthForm from "@/components/auth/AuthForm";
import MercifiedLogo from "@/components/brand/MercifiedLogo";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Mercified account or the admin portal.",
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-bone">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="relative isolate hidden overflow-hidden bg-obsidian p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_20%,rgba(27,77,62,0.55)_0%,transparent_60%)]" />
          <div className="grain absolute inset-0 -z-10" />

          <Link href="/">
            <MercifiedLogo className="text-[17px]" />
          </Link>

          <div>
            <p className="eyebrow text-white/40">The clinical standard</p>
            <h2 className="mt-5 font-display text-6xl font-extrabold uppercase leading-[0.88] tracking-[-0.04em]">
              Every
              <br />
              shift.
              <br />
              <span className="text-white/30">One kit.</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Sign in to track orders, reorder your rotation and manage the clinical program. Admins
              reach the fulfilment dashboard from the same door.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-5 text-[10px] uppercase tracking-[0.18em] text-white/35">
            <span>Mercified Medical Apparel</span>
            <Link href="/collections/all" className="inline-flex items-center gap-1.5 hover:text-white">
              Shop <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center px-6 py-16">
          <div className="mb-10 lg:hidden">
            <Link href="/">
              <MercifiedLogo className="text-[17px]" />
            </Link>
          </div>

          {session ? (
            <div className="w-full max-w-md">
              <p className="eyebrow text-obsidian/45">Signed in</p>
              <h1 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight">
                {session.name}
              </h1>
              <p className="mt-2 text-sm text-obsidian/50">
                {session.email} · {session.role === "ADMIN" ? "Administrator" : "Client"}
              </p>
              <div className="mt-7 grid gap-3">
                {session.role === "ADMIN" && (
                  <Link href="/admin" className="btn-primary w-full">
                    Open admin dashboard
                  </Link>
                )}
                <Link href="/orders/track" className="btn-ghost w-full border-obsidian/20">
                  Track an order
                </Link>
                <Link href="/collections/all" className="btn-ghost w-full border-obsidian/20">
                  Shop the collection
                </Link>
              </div>
              <form action="/api/auth/logout" method="post" className="mt-4">
                <button
                  type="submit"
                  className="w-full text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian/45 hover:text-obsidian"
                >
                  Sign out
                </button>
              </form>
            </div>
          ) : (
            <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse bg-obsidian/5" />}>
              <AuthForm />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}
