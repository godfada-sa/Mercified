"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import MercifiedLogo from "@/components/brand/MercifiedLogo";
import SearchOverlay from "@/components/search/SearchOverlay";
import { useCart, cartCount } from "@/lib/store/cart";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/session";

const NAV = [
  { label: "All Scrubs", href: "/collections/all" },
  { label: "Sets", href: "/collections/all?category=SCRUB_SETS" },
  { label: "Lab Coats", href: "/collections/all?category=LAB_COATS" },
  { label: "About Us", href: "/#about" },
];

const LIGHT_ROUTES = ["/cart", "/checkout", "/orders", "/login", "/register"];

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  // Fetched on the client so the store layout (and therefore catalogue pages)
  // stays cacheable — reading cookies in the layout forces every route dynamic.
  const [user, setUser] = useState<SessionUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const items = useCart((state) => state.items);
  const openCart = useCart((state) => state.open);
  const lastScroll = useRef(0);
  const [hidden, setHidden] = useState(false);

  const light = LIGHT_ROUTES.some((route) => pathname.startsWith(route));

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    fetch("/api/auth/session")
      .then((response) => (response.ok ? response.json() : { user: null }))
      .then((data) => {
        if (!cancelled) setUser(data?.user ?? null);
      })
      .catch(() => {
        /* signed out */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      setHidden(y > 320 && y > lastScroll.current);
      lastScroll.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  const count = mounted ? cartCount(items) : 0;
  const accountHref = user ? (user.role === "ADMIN" ? "/admin" : "/orders/track") : "/login";

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color,padding] duration-500",
          hidden && !menuOpen ? "-translate-y-[140%]" : "translate-y-0",
          scrolled
            ? light
              ? "border-b border-obsidian/10 bg-bone/90 py-3 backdrop-blur-xl"
              : "border-b border-white/10 bg-obsidian/80 py-3 backdrop-blur-xl"
            : "border-b border-transparent py-5",
          light ? "text-obsidian" : "text-white"
        )}
      >
        <div className="container-x flex items-center justify-between gap-3 sm:gap-6">
          <Link href="/" aria-label="MERCIFIED home" className="tap-target shrink-0 py-1">
            <MercifiedLogo className="text-[15px] sm:text-[17px]" />
          </Link>

          <nav className="hidden items-center gap-9 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="link-underline text-[0.68rem] font-semibold uppercase tracking-[0.2em] opacity-90 transition-opacity before:absolute before:-inset-y-3 before:inset-x-0 before:content-[''] hover:opacity-100"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="tap-target grid h-10 w-10 place-items-center transition-opacity hover:opacity-60"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <Link
              href={accountHref}
              aria-label={user ? "Your account" : "Sign in"}
              className="tap-target hidden h-10 w-10 place-items-center transition-opacity hover:opacity-60 sm:grid"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open bag"
              className="tap-target relative grid h-10 w-10 place-items-center transition-opacity hover:opacity-60"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className={cn(
                      "absolute -right-0.5 -top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 text-[9px] font-bold tabular",
                      light ? "bg-obsidian text-white" : "bg-white text-obsidian"
                    )}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="tap-target grid h-10 w-10 place-items-center lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[70] bg-obsidian text-white lg:hidden"
          >
            <div className="container-x flex h-16 items-center justify-between">
              <MercifiedLogo className="text-[15px]" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <nav className="container-x mt-8 flex flex-col">
              {NAV.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.06 * index, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    className="flex items-center justify-between border-b border-white/10 py-5 font-display text-3xl font-bold uppercase tracking-tight"
                  >
                    {item.label}
                    <ArrowUpRight className="h-5 w-5 opacity-40" />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="container-x mt-10 flex flex-col gap-3">
              <Link href={accountHref} className="btn-ghost w-full border-white/25">
                {user ? (user.role === "ADMIN" ? "Admin dashboard" : "Track orders") : "Sign in"}
              </Link>
              <Link href="/cart" className="btn-primary w-full bg-white text-obsidian hover:bg-white/80">
                View bag ({count})
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
