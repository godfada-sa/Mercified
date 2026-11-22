"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("MERCIFIED error boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bone px-6 text-center">
      <AlertTriangle className="h-8 w-8 text-obsidian/25" strokeWidth={1.2} />
      <h1 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-tight">
        Something interrupted the shift
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-obsidian/55">
        An unexpected error stopped this page from loading. Try again — if it persists, the
        storefront team has already been notified.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-ghost border-obsidian/20">
          Back home
        </Link>
      </div>
      {error.digest && (
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-obsidian/30">
          Ref {error.digest}
        </p>
      )}
    </div>
  );
}
