import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof SIZES)[number];

export type Gender = "MEN" | "WOMEN" | "UNISEX";
export type Category = "SCRUB_SETS" | "TOPS" | "PANTS" | "LAB_COATS";
export type OrderStatus = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export const CATEGORY_LABELS: Record<Category, string> = {
  SCRUB_SETS: "Scrub Sets",
  TOPS: "Tops",
  PANTS: "Pants",
  LAB_COATS: "Lab Coats",
};

export const GENDER_LABELS: Record<Gender, string> = {
  MEN: "Men",
  WOMEN: "Women",
  UNISEX: "Unisex",
};

export const STATUS_FLOW: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function formatPrice(value: number) {
  return `GH₵${new Intl.NumberFormat("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export function formatDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `MCF-${stamp}${rand}`;
}

export type ShippingAddress = {
  /** Ghana house / plot number */
  hseNumber?: string;
  phone?: string;
  city?: string;
  region?: string;
  country?: string;
  /** Legacy shape kept for orders placed before the Ghana address form */
  line1?: string;
  line2?: string;
  postalCode?: string;
};

/** Flattens an order address for receipts/tracking, legacy records included. */
export function addressLines(address: ShippingAddress): string[] {
  const street = [address.hseNumber, address.line1, address.line2]
    .filter(Boolean)
    .join(" · ");
  const locality = [address.city, address.region, address.postalCode]
    .filter(Boolean)
    .join(", ");

  return [street, locality, address.country, address.phone ? `Tel ${address.phone}` : undefined].filter(
    (line): line is string => Boolean(line)
  );
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function totalStock(sizesJson: string) {
  const sizes = parseJson<Record<string, number>>(sizesJson, {});
  return Object.values(sizes).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

/** Luminance helper used to pick readable text over arbitrary swatch colours. */
export function isLight(hex: string) {
  const clean = hex.replace("#", "");
  if (clean.length < 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.62;
}
