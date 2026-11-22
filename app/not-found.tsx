import Link from "next/link";
import MercifiedLogo from "@/components/brand/MercifiedLogo";

export default function NotFound() {
  return (
    <div className="grain relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-obsidian px-6 text-center text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_30%,rgba(27,77,62,0.45)_0%,transparent_60%)]" />
      <Link href="/" aria-label="MERCIFIED home">
        <MercifiedLogo className="text-[17px]" />
      </Link>

      <p className="mt-16 font-display text-[24vw] font-extrabold leading-none tracking-[-0.05em] text-white/10 sm:text-[10rem]">
        404
      </p>
      <h1 className="-mt-6 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-4xl">
        This corridor is empty
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/50">
        The page you're looking for has been moved, restocked or never existed. The collection is
        still where you left it.
      </p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/collections/all"
          className="bg-white px-8 py-4 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-emerald-deep hover:text-white"
        >
          Shop the collection
        </Link>
        <Link
          href="/"
          className="border border-white/25 px-8 py-4 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-white/80 transition-colors hover:border-white hover:text-white"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
