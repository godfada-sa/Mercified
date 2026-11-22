import Link from "next/link";
import { ArrowUpRight, Instagram, Linkedin, Mail } from "lucide-react";
import MercifiedLogo from "@/components/brand/MercifiedLogo";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All scrubs", href: "/collections/all" },
      { label: "Scrub sets", href: "/collections/all?category=SCRUB_SETS" },
      { label: "Lab coats", href: "/collections/all?category=LAB_COATS" },
    ],
  },
  {
    title: "Client care",
    links: [
      { label: "Track an order", href: "/orders/track" },
      { label: "Contact", href: "mailto:care@mercified.com" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Mercified", href: "/#about" },
      { label: "The signature set", href: "/products/apex-stretch-scrub-set" },
      { label: "Careers", href: "mailto:careers@mercified.com" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-obsidian text-white">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-7 py-8 sm:gap-y-9 sm:py-12 md:gap-x-8 lg:grid-cols-[1.5fr_repeat(3,0.7fr)] lg:py-16">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <MercifiedLogo className="text-[17px]" />
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-white/55 sm:mt-4 sm:text-sm">
            Clinical-grade scrubs for long shifts. Cut for movement, built to last.
          </p>
          <div className="mt-4 sm:mt-6">
            <p className="eyebrow text-white/40">Join the roster</p>
            <form className="mt-2 flex items-center border-b border-white/25 pb-2">
              <input
                type="email"
                required
                placeholder="you@hospital.org"
                aria-label="Email address"
                className="w-full bg-transparent py-3 text-sm text-white placeholder:text-white/30 focus:outline-none"
              />
              <button type="submit" aria-label="Subscribe" className="tap-target shrink-0 p-2">
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>

        {COLUMNS.map((column, index) => (
          <div key={column.title} className={index === 2 ? "hidden lg:block" : undefined}>
            <p className="eyebrow text-white/40">{column.title}</p>
            <ul className="mt-2 space-y-0 sm:mt-3 sm:space-y-1">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="block py-1.5 text-[13px] text-white/65 transition-colors hover:text-white sm:py-2 sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container-x flex flex-wrap items-center justify-between gap-2 border-t border-white/10 py-3 sm:gap-3 sm:py-4">
        <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
          © {new Date().getFullYear()} Mercified — All rights reserved
        </p>
        <div className="flex items-center gap-1 text-white/50">
          <a
            href="https://instagram.com"
            aria-label="Instagram"
            className="tap-target grid h-10 w-10 place-items-center hover:text-white"
          >
            <Instagram className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <a
            href="https://linkedin.com"
            aria-label="LinkedIn"
            className="tap-target grid h-10 w-10 place-items-center hover:text-white"
          >
            <Linkedin className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <a
            href="mailto:care@mercified.com"
            aria-label="Email"
            className="tap-target grid h-10 w-10 place-items-center hover:text-white"
          >
            <Mail className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </div>
      </div>

      <div className="pointer-events-none hidden select-none overflow-hidden border-t border-white/5 sm:block">
        <p className="container-x -mb-[0.22em] translate-y-[0.12em] whitespace-nowrap font-display text-[19vw] font-extrabold leading-none tracking-[-0.04em] text-white/[0.04]">
          MERCIFIED
        </p>
      </div>
    </footer>
  );
}
