"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { cn, formatPrice, SIZES, slugify } from "@/lib/utils";
import type { ProductView } from "@/lib/products";

const IMAGE_LIBRARY = [
  { label: "Emerald", url: "/images/scrubs/apex-emerald.png" },
  { label: "Ceil blue", url: "/images/scrubs/apex-ceil-blue.png" },
  { label: "Obsidian", url: "/images/scrubs/apex-obsidian.png" },
  { label: "Mulberry", url: "/images/scrubs/apex-signature.png" },
  { label: "Stone", url: "/images/scrubs/apex-stone.png" },
  { label: "Ivory", url: "/images/scrubs/lab-ivory.png" },
  { label: "Set / wine", url: "/images/scrubs/scrub-mulberry-cutout.png" },
  { label: "Set / blue", url: "/images/scrubs/scrub-reference-cutout.png" },
  { label: "Set / neutral", url: "/images/scrubs/scrub-base-cutout.png" },
];

const GENDERS = [
  { value: "UNISEX", label: "Unisex" },
  { value: "MEN", label: "Men" },
  { value: "WOMEN", label: "Women" },
];

const CATEGORIES = [
  { value: "SCRUB_SETS", label: "Scrub sets" },
  { value: "TOPS", label: "Tops" },
  { value: "PANTS", label: "Pants" },
  { value: "LAB_COATS", label: "Lab coats" },
];

type VariantDraft = {
  id?: string;
  colorName: string;
  colorHex: string;
  gradientStart: string;
  gradientEnd: string;
  imageUrl: string;
  sizes: Record<string, number>;
};

const emptySizes = () =>
  Object.fromEntries(SIZES.map((size) => [size, 0])) as Record<string, number>;

const newVariant = (): VariantDraft => ({
  colorName: "",
  colorHex: "#1B4D3E",
  gradientStart: "#13382C",
  gradientEnd: "#2B6653",
  imageUrl: IMAGE_LIBRARY[0].url,
  sizes: { ...emptySizes(), S: 10, M: 10, L: 10 },
});

export default function ProductForm({ product }: { product?: ProductView }) {
  const router = useRouter();
  const editing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [description, setDescription] = useState(product?.description ?? "");
  const [features, setFeatures] = useState((product?.features ?? []).join("\n"));
  const [price, setPrice] = useState(product ? String(product.price) : "88");
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPrice ? String(product.compareAtPrice) : ""
  );
  const [gender, setGender] = useState(product?.gender ?? "UNISEX");
  const [category, setCategory] = useState(product?.category ?? "SCRUB_SETS");
  const [fit, setFit] = useState(product?.fit ?? "REGULAR");
  const [fabric, setFabric] = useState(product?.fabric ?? "4-way antimicrobial stretch");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants.length
      ? product.variants.map((variant) => ({
          id: variant.id,
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          gradientStart: variant.gradientStart,
          gradientEnd: variant.gradientEnd,
          imageUrl: variant.imageUrl,
          sizes: { ...emptySizes(), ...variant.sizes },
        }))
      : [newVariant()]
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const effectiveSlug = slugTouched ? slug : slugify(name);
  const totalStock = useMemo(
    () => variants.reduce((sum, variant) => sum + SIZES.reduce((s, size) => s + (variant.sizes[size] ?? 0), 0), 0),
    [variants]
  );

  const updateVariant = (index: number, patch: Partial<VariantDraft>) =>
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...patch } : variant
      )
    );

  const updateSize = (index: number, size: string, value: string) =>
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index
          ? {
              ...variant,
              sizes: { ...variant.sizes, [size]: Math.max(0, Number(value) || 0) },
            }
          : variant
      )
    );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      name,
      slug: effectiveSlug,
      description,
      features: features
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
      gender,
      category,
      fit,
      fabric,
      featured,
      variants,
    };

    try {
      const response = await fetch(
        editing ? `/api/admin/products/${product!.id}` : "/api/admin/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not save the product.");
        setSaving(false);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error — try again.");
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error ?? "Could not delete the product.");
        setDeleting(false);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error — try again.");
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-obsidian/10 pb-6">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-obsidian/40 hover:text-obsidian"
          >
            <ArrowLeft className="h-3 w-3" /> Products
          </Link>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.02em]">
            {editing ? "Edit product" : "New product"}
          </h1>
          <p className="mt-1 font-mono text-[11px] text-obsidian/40">/{effectiveSlug || "…"}</p>
        </div>
        <div className="flex items-center gap-2">
          {editing && (
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              className="inline-flex items-center gap-2 border border-red-200 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40"
            >
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              Delete
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className={cn("btn-primary px-6 py-3", saving && "cursor-wait opacity-70")}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {editing ? "Save changes" : "Create product"}
          </button>
        </div>
      </header>

      {error && (
        <p className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_0.75fr]">
        <div className="space-y-5">
          <section className="border border-obsidian/10 bg-white p-5">
            <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.18em]">
              Product details
            </h2>
            <div className="mt-4 grid gap-4">
              <div>
                <label htmlFor="pName" className="eyebrow mb-2 block text-obsidian/45">
                  Name
                </label>
                <input
                  id="pName"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Apex Stretch Scrub Set"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="pSlug" className="eyebrow mb-2 block text-obsidian/45">
                  Slug
                </label>
                <input
                  id="pSlug"
                  value={effectiveSlug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(slugify(event.target.value));
                  }}
                  className="field font-mono text-xs"
                />
              </div>
              <div>
                <label htmlFor="pDescription" className="eyebrow mb-2 block text-obsidian/45">
                  Description
                </label>
                <textarea
                  id="pDescription"
                  required
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="The flagship set…"
                  className="field resize-y"
                />
              </div>
              <div>
                <label htmlFor="pFeatures" className="eyebrow mb-2 block text-obsidian/45">
                  Feature bullets (one per line)
                </label>
                <textarea
                  id="pFeatures"
                  rows={4}
                  value={features}
                  onChange={(event) => setFeatures(event.target.value)}
                  placeholder={"4-way antimicrobial stretch\nFluid-repellent weave"}
                  className="field resize-y"
                />
              </div>
            </div>
          </section>

          <section className="border border-obsidian/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.18em]">
                Colourways
              </h2>
              <span className="text-[10px] uppercase tracking-[0.14em] text-obsidian/35">
                {variants.length} · {totalStock} units
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {variants.map((variant, index) => (
                <div key={index} className="border border-obsidian/10">
                  <div
                    className="flex items-center justify-between px-4 py-2.5"
                    style={{
                      backgroundImage: `linear-gradient(120deg, ${variant.gradientStart} 0%, ${variant.gradientEnd} 100%)`,
                    }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/85">
                      {variant.colorName || `Colourway ${index + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setVariants((current) => current.filter((_, i) => i !== index))}
                      disabled={variants.length === 1}
                      className="grid h-6 w-6 place-items-center text-white/70 transition-colors hover:text-white disabled:opacity-30"
                      aria-label="Remove colourway"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-3 p-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="eyebrow mb-1.5 block text-obsidian/45">Colour name</label>
                      <input
                        value={variant.colorName}
                        onChange={(event) =>
                          updateVariant(index, { colorName: event.target.value })
                        }
                        placeholder="Surgical Emerald"
                        className="field"
                      />
                    </div>

                    <div>
                      <label className="eyebrow mb-1.5 block text-obsidian/45">Swatch hex</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={variant.colorHex}
                          onChange={(event) =>
                            updateVariant(index, { colorHex: event.target.value.toUpperCase() })
                          }
                          className="h-[42px] w-12 cursor-pointer border border-obsidian/15 bg-white p-1"
                          aria-label="Swatch colour"
                        />
                        <input
                          value={variant.colorHex}
                          onChange={(event) =>
                            updateVariant(index, { colorHex: event.target.value.toUpperCase() })
                          }
                          className="field font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="eyebrow mb-1.5 block text-obsidian/45">Image</label>
                      <select
                        value={variant.imageUrl}
                        onChange={(event) => updateVariant(index, { imageUrl: event.target.value })}
                        className="field text-xs"
                      >
                        {IMAGE_LIBRARY.map((image) => (
                          <option key={image.url} value={image.url}>
                            {image.label}
                          </option>
                        ))}
                        {!IMAGE_LIBRARY.some((image) => image.url === variant.imageUrl) && (
                          <option value={variant.imageUrl}>{variant.imageUrl}</option>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="eyebrow mb-1.5 block text-obsidian/45">
                        Gradient start
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={variant.gradientStart}
                          onChange={(event) =>
                            updateVariant(index, { gradientStart: event.target.value.toUpperCase() })
                          }
                          className="h-[42px] w-12 cursor-pointer border border-obsidian/15 bg-white p-1"
                          aria-label="Gradient start"
                        />
                        <input
                          value={variant.gradientStart}
                          onChange={(event) =>
                            updateVariant(index, { gradientStart: event.target.value.toUpperCase() })
                          }
                          className="field font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="eyebrow mb-1.5 block text-obsidian/45">Gradient end</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={variant.gradientEnd}
                          onChange={(event) =>
                            updateVariant(index, { gradientEnd: event.target.value.toUpperCase() })
                          }
                          className="h-[42px] w-12 cursor-pointer border border-obsidian/15 bg-white p-1"
                          aria-label="Gradient end"
                        />
                        <input
                          value={variant.gradientEnd}
                          onChange={(event) =>
                            updateVariant(index, { gradientEnd: event.target.value.toUpperCase() })
                          }
                          className="field font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="eyebrow mb-1.5 block text-obsidian/45">
                        Stock per size
                      </label>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {SIZES.map((size) => (
                          <div key={size}>
                            <span className="mb-1 block text-center text-[9px] uppercase tracking-[0.12em] text-obsidian/35">
                              {size}
                            </span>
                            <input
                              type="number"
                              min={0}
                              value={variant.sizes[size] ?? 0}
                              onChange={(event) => updateSize(index, size, event.target.value)}
                              className="field px-2 py-2 text-center text-xs tabular"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setVariants((current) => [...current, newVariant()])}
              className="mt-4 inline-flex items-center gap-2 border border-dashed border-obsidian/25 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-obsidian/55 transition-colors hover:border-obsidian hover:text-obsidian"
            >
              <Plus className="h-3.5 w-3.5" /> Add colourway
            </button>
          </section>
        </div>

        <div className="space-y-5">
          <section className="border border-obsidian/10 bg-white p-5">
            <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.18em]">
              Merchandising
            </h2>
            <div className="mt-4 grid gap-4">
              <div>
                <label htmlFor="pPrice" className="eyebrow mb-2 block text-obsidian/45">
                  Price (GHS)
                </label>
                <input
                  id="pPrice"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="field tabular"
                />
              </div>
              <div>
                <label htmlFor="pCompare" className="eyebrow mb-2 block text-obsidian/45">
                  Compare-at price (optional)
                </label>
                <input
                  id="pCompare"
                  type="number"
                  min={0}
                  step="0.01"
                  value={compareAtPrice}
                  onChange={(event) => setCompareAtPrice(event.target.value)}
                  className="field tabular"
                />
              </div>
              <div>
                <label htmlFor="pGender" className="eyebrow mb-2 block text-obsidian/45">
                  Fit group
                </label>
                <select
                  id="pGender"
                  value={gender}
                  onChange={(event) => setGender(event.target.value as ProductView["gender"])}
                  className="field"
                >
                  {GENDERS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pCategory" className="eyebrow mb-2 block text-obsidian/45">
                  Category
                </label>
                <select
                  id="pCategory"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as ProductView["category"])}
                  className="field"
                >
                  {CATEGORIES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pFit" className="eyebrow mb-2 block text-obsidian/45">
                  Fit
                </label>
                <select id="pFit" value={fit} onChange={(event) => setFit(event.target.value)} className="field">
                  {["RELAXED", "REGULAR", "SLIM", "STRAIGHT", "LONG"].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pFabric" className="eyebrow mb-2 block text-obsidian/45">
                  Fabric
                </label>
                <input
                  id="pFabric"
                  value={fabric}
                  onChange={(event) => setFabric(event.target.value)}
                  className="field text-xs"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 border border-obsidian/10 p-3">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(event) => setFeatured(event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-obsidian"
                />
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em]">
                    Flagship product
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-relaxed text-obsidian/40">
                    Powers the homepage orbital showcase.
                  </span>
                </span>
              </label>
            </div>
          </section>

          <section className="border border-obsidian/10 bg-white p-5">
            <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.18em]">
              Storefront preview
            </h2>
            <div className="mt-4 flex items-center gap-3">
              {variants.slice(0, 6).map((variant, index) => (
                <span
                  key={index}
                  className="h-8 w-8 rounded-full ring-1 ring-obsidian/15"
                  style={{
                    backgroundColor: variant.colorHex,
                    backgroundImage: `linear-gradient(140deg, ${variant.gradientEnd} 0%, ${variant.colorHex} 50%, ${variant.gradientStart} 100%)`,
                  }}
                  title={variant.colorName}
                />
              ))}
            </div>
            <div className="mt-4 aspect-[4/3] overflow-hidden border border-obsidian/10">
              {variants[0] && (
                <div
                  className="grid h-full w-full place-items-center p-3"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${variants[0].gradientStart} 0%, ${variants[0].gradientEnd} 100%)`,
                  }}
                >
                  <img
                    src={variants[0].imageUrl}
                    alt=""
                    className="h-full w-full object-contain drop-shadow-2xl"
                  />
                </div>
              )}
            </div>
            <p className="mt-3 text-[11px] text-obsidian/40">
              {name || "Untitled product"} · {formatPrice(Number(price) || 0)}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-obsidian/35">
              <Check className="h-3 w-3" /> {totalStock} units across {variants.length} colourways
            </p>
          </section>
        </div>
      </div>
    </form>
  );
}
