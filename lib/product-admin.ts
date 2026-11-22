import { slugify, SIZES } from "@/lib/utils";

export type VariantPayload = {
  id?: string;
  colorName?: string;
  colorHex?: string;
  gradientStart?: string;
  gradientEnd?: string;
  imageUrl?: string;
  sizes?: Record<string, number>;
};

export type ProductPayload = {
  name?: string;
  slug?: string;
  description?: string;
  features?: string[];
  price?: number;
  compareAtPrice?: number | null;
  gender?: string;
  category?: string;
  fit?: string;
  fabric?: string;
  featured?: boolean;
  variants?: VariantPayload[];
};

const GENDERS = ["MEN", "WOMEN", "UNISEX"];
const CATEGORIES = ["SCRUB_SETS", "TOPS", "PANTS", "LAB_COATS"];

export function normaliseSizes(input?: Record<string, number>) {
  const sizes: Record<string, number> = {};
  for (const size of SIZES) {
    const value = Number(input?.[size] ?? 0);
    sizes[size] = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  }
  return sizes;
}

export function validateProduct(payload: ProductPayload) {
  const name = String(payload.name ?? "").trim();
  if (name.length < 3) return { error: "Product name must be at least 3 characters." } as const;

  const price = Number(payload.price);
  if (!Number.isFinite(price) || price <= 0) {
    return { error: "Price must be a positive number." } as const;
  }

  const gender = String(payload.gender ?? "UNISEX").toUpperCase();
  if (!GENDERS.includes(gender)) return { error: "Invalid gender." } as const;

  const category = String(payload.category ?? "SCRUB_SETS").toUpperCase();
  if (!CATEGORIES.includes(category)) return { error: "Invalid category." } as const;

  const variants = Array.isArray(payload.variants) ? payload.variants : [];
  if (!variants.length) return { error: "Add at least one colourway." } as const;

  const seen = new Set<string>();
  for (const variant of variants) {
    const colorName = String(variant.colorName ?? "").trim();
    if (!colorName) return { error: "Every colourway needs a name." } as const;
    if (seen.has(colorName.toLowerCase())) {
      return { error: `Duplicate colourway: ${colorName}.` } as const;
    }
    seen.add(colorName.toLowerCase());

    for (const key of ["colorHex", "gradientStart", "gradientEnd"] as const) {
      if (!/^#[0-9a-f]{6}$/i.test(String(variant[key] ?? ""))) {
        return { error: `${colorName}: ${key} must be a 6-digit hex value.` } as const;
      }
    }
    if (!String(variant.imageUrl ?? "").trim()) {
      return { error: `${colorName}: an image URL is required.` } as const;
    }
  }

  return {
    data: {
      name,
      slug: slugify(payload.slug?.trim() || name),
      description: String(payload.description ?? "").trim(),
      features: Array.isArray(payload.features) ? payload.features.filter(Boolean) : [],
      price,
      compareAtPrice:
        payload.compareAtPrice != null && Number(payload.compareAtPrice) > 0
          ? Number(payload.compareAtPrice)
          : null,
      gender,
      category,
      fit: String(payload.fit ?? "REGULAR").toUpperCase(),
      fabric: String(payload.fabric ?? "4-way antimicrobial stretch").trim(),
      featured: Boolean(payload.featured),
      variants,
    },
  } as const;
}
