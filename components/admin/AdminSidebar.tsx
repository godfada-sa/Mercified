"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Boxes,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  X,
} from "lucide-react";
import MercifiedLogo from "@/components/brand/MercifiedLogo";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Boxes },
  { label: "Orders", href: "/admin/orders", icon: PackageCheck },
];

export default function AdminSidebar({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" onClick={() => setOpen(false)}>
          <MercifiedLogo className="text-[13px]" subtitle="ADMIN" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="grid h-8 w-8 place-items-center text-white/60 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-6">
        <p className="px-2 pb-3 text-[9px] uppercase tracking-[0.24em] text-white/30">Manage</p>
        <ul className="space-y-1">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                  isActive(item.href)
                    ? "bg-white text-obsidian"
                    : "text-white/55 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" strokeWidth={1.6} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 px-2 pb-3 text-[9px] uppercase tracking-[0.24em] text-white/30">
          Storefront
        </p>
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55 transition-colors hover:bg-white/5 hover:text-white"
        >
          View shop
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-bold">
            {name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.1em]">{name}</p>
            <p className="truncate text-[10px] text-white/35">{email}</p>
          </div>
        </div>
        <form action="/api/auth/logout" method="post" className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 border border-white/15 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 transition-colors hover:border-white/40 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open admin menu"
        className="fixed left-4 top-4 z-40 grid h-10 w-10 place-items-center border border-obsidian/15 bg-bone lg:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-obsidian text-white lg:block">
        {content}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-obsidian/60"
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-obsidian text-white">{content}</aside>
        </div>
      )}
    </>
  );
}
