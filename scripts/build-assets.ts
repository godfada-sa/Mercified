/**
 * MERCIFIED — Automated asset pipeline.
 *
 * 1. Downloads the reference imagery into public/images/raw/
 * 2. Removes the studio background and trims a transparent PNG cutout
 * 3. Samples the dominant garment colour from the reference pins
 * 4. Generates four colourways that preserve fabric folds, seams and shading
 *
 * Run with:  npm run assets
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { buildResponsiveImages } from "./responsive-images";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "public", "images", "raw");
const SCRUB_DIR = path.join(ROOT, "public", "images", "scrubs");
const BRAND_DIR = path.join(ROOT, "public", "images", "brand");

type Source = {
  key: string;
  url: string;
  file: string;
  label: string;
};

const SOURCES: Source[] = [
  {
    key: "hero",
    url: "https://i.pinimg.com/1200x/99/26/b8/9926b8038736e4e31d4900fac0322690.jpg",
    file: "scrub-hero-1.jpg",
    label: "Editorial scrub set (neutral / hero)",
  },
  {
    key: "base",
    url: "https://i.pinimg.com/736x/14/33/45/14334558fbe86af22da8fd8b68187e1f.jpg",
    file: "scrub-product-base.jpg",
    label: "Signature mulberry scrub set",
  },
  {
    key: "variant",
    url: "https://i.pinimg.com/1200x/2c/2b/38/2c2b38ce40de1b2a73968e64c1961196.jpg",
    file: "scrub-variant-ref.jpg",
    label: "Reference colourway scrub set",
  },
];

const FORCE = process.argv.includes("--force");

async function ensureDirs() {
  for (const dir of [RAW_DIR, SCRUB_DIR, BRAND_DIR]) {
    await fs.mkdir(dir, { recursive: true });
  }
}

async function download(source: Source) {
  const target = path.join(RAW_DIR, source.file);
  if (!FORCE) {
    try {
      const stat = await fs.stat(target);
      if (stat.size > 1024) {
        console.log(`  · cached  ${source.file} (${(stat.size / 1024).toFixed(0)} kB)`);
        return target;
      }
    } catch {
      /* not cached yet */
    }
  }

  console.log(`  · fetch   ${source.file}`);
  const res = await fetch(source.url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
      accept: "image/avif,image/webp,image/jpeg,image/*,*/*;q=0.8",
      referer: "https://www.pinterest.com/",
    },
  });
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${source.url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length < 1024) throw new Error(`Suspiciously small payload for ${source.url}`);
  await fs.writeFile(target, buffer);
  console.log(`  · saved   ${source.file} (${(buffer.length / 1024).toFixed(0)} kB)`);
  return target;
}

type Rgba = { data: Buffer; width: number; height: number };

async function loadRgba(file: string, maxSize = 1600): Promise<Rgba> {
  const pipeline = sharp(file).rotate();
  const meta = await pipeline.metadata();
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
  const resized =
    longest > maxSize
      ? pipeline.resize({ width: maxSize, height: maxSize, fit: "inside", withoutEnlargement: true })
      : pipeline;

  const { data, info } = await resized.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

const luminance = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/**
 * Studio-background removal.
 *
 * The reference pins are shot on a white sweep. We key out low-saturation
 * highlights and flood-fill the outer white field from the frame edges, then
 * feather the resulting matte so cutouts float cleanly in the orbital stage.
 */
function removeBackground({ data, width, height }: Rgba): Rgba {
  const out = Buffer.from(data);
  const total = width * height;
  const keyed = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const r = out[o];
    const g = out[o + 1];
    const b = out[o + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max - min;
    const lum = luminance(r, g, b);

    let alpha = 255;

    // Neutral, very bright pixels are the seamless studio sweep.
    if (sat < 26 && lum > 214) {
      alpha = Math.max(0, Math.min(255, Math.round(((244 - lum) / 30) * 255)));
    }
    // Soft cast shadow on the sweep: keep a whisper of contact shadow.
    if (sat < 34 && lum > 198) {
      const soft = Math.max(0, Math.min(255, Math.round(((252 - lum) / 54) * 255)));
      alpha = Math.min(alpha, soft);
    }

    out[o + 3] = alpha;
    keyed[i] = sat < 30 && lum > 226 ? 1 : 0;
  }

  // Flood fill the background field from the frame border (4-way scanline).
  const bg = new Uint8Array(total);
  const stack: number[] = [];
  const push = (x: number, y: number) => {
    const i = y * width + x;
    if (!bg[i] && keyed[i]) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width;
    const y = (i - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }

  const alpha = new Uint8ClampedArray(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = bg[i] ? 0 : out[i * 4 + 3];
  }

  // 3x3 box blur on alpha only → clean feathered edge, no white halo.
  const feathered = new Uint8ClampedArray(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          sum += alpha[yy * width + xx];
          count++;
        }
      }
      feathered[y * width + x] = Math.round(sum / count);
    }
  }

  for (let i = 0; i < total; i++) {
    out[i * 4 + 3] = feathered[i];
    // Un-premultiply stray white fringe on semi-transparent edge pixels.
    const a = feathered[i] / 255;
    if (a > 0.05 && a < 0.95) {
      const o = i * 4;
      for (let c = 0; c < 3; c++) {
        const v = out[o + c];
        out[o + c] = Math.max(0, Math.min(255, Math.round((v - 255 * (1 - a)) / a)));
      }
    }
  }

  return { data: out, width, height };
}

function bounds({ data, width, height }: Rgba) {
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (minX > maxX || minY > maxY) return { left: 0, top: 0, width, height };
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

const hexToRgb = (hex: string) => {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
};

const rgbToHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * Dominant garment colour: quantised histogram over saturated, opaque pixels.
 * Returns the mean of the winning bucket plus the top clusters.
 */
function dominantColours({ data, width, height }: Rgba, clusters = 4) {
  const buckets = new Map<number, { count: number; r: number; g: number; b: number }>();
  const total = width * height;
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (data[o + 3] < 220) continue;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    const lum = luminance(r, g, b);
    if (sat < 18 || lum < 24 || lum > 246) continue;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const entry = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    entry.count += 1;
    entry.r += r;
    entry.g += g;
    entry.b += b;
    buckets.set(key, entry);
  }

  return [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, clusters)
    .map((entry) => ({
      hex: rgbToHex(entry.r / entry.count, entry.g / entry.count, entry.b / entry.count),
      pixels: entry.count,
    }));
}

/** Re-lights the neutral cutout into a target colourway, keeping every fold. */
function recolour(source: Rgba, hex: string, strength = 1): Rgba {
  const { data, width, height } = source;
  const out = Buffer.from(data);
  const total = width * height;

  // Percentile-normalise the luminance so shading spans the full ramp.
  const samples: number[] = [];
  for (let i = 0; i < total; i += 7) {
    if (data[i * 4 + 3] < 200) continue;
    samples.push(luminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) / 255);
  }
  samples.sort((a, b) => a - b);
  const lo = samples[Math.floor(samples.length * 0.02)] ?? 0.2;
  const hi = samples[Math.floor(samples.length * 0.98)] ?? 0.95;
  const span = Math.max(0.05, hi - lo);

  const base = hexToRgb(hex);
  const shadow = { r: base.r * 0.34, g: base.g * 0.34, b: base.b * 0.34 };
  const highlight = {
    r: mix(base.r, 255, 0.34),
    g: mix(base.g, 255, 0.34),
    b: mix(base.b, 255, 0.34),
  };

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const a = out[o + 3];
    if (!a) continue;
    const lum = luminance(data[o], data[o + 1], data[o + 2]) / 255;
    const t = smoothstep(Math.max(0, Math.min(1, (lum - lo) / span)));

    let r: number;
    let g: number;
    let b: number;
    if (t < 0.5) {
      const k = t * 2;
      r = mix(shadow.r, base.r, k);
      g = mix(shadow.g, base.g, k);
      b = mix(shadow.b, base.b, k);
    } else {
      const k = (t - 0.5) * 2;
      r = mix(base.r, highlight.r, k);
      g = mix(base.g, highlight.g, k);
      b = mix(base.b, highlight.b, k);
    }

    if (strength < 1) {
      r = mix(data[o], r, strength);
      g = mix(data[o + 1], g, strength);
      b = mix(data[o + 2], b, strength);
    }

    out[o] = r;
    out[o + 1] = g;
    out[o + 2] = b;
  }

  return { data: out, width, height };
}

async function writeCutout(rgba: Rgba, filename: string, maxWidth = 1400) {
  const box = bounds(rgba);
  const target = path.join(SCRUB_DIR, filename);
  const image = sharp(rgba.data, {
    raw: { width: rgba.width, height: rgba.height, channels: 4 },
  })
    .extract(box)
    .resize({ width: maxWidth, height: maxWidth, fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9, adaptiveFiltering: true });

  await image.toFile(target);
  const stat = await fs.stat(target);
  console.log(`  · wrote   public/images/scrubs/${filename} (${(stat.size / 1024).toFixed(0)} kB)`);
  return target;
}

function gradientStops(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return {
    start: rgbToHex(r * 0.42, g * 0.42, b * 0.42),
    end: rgbToHex(mix(r, 255, 0.16), mix(g, 255, 0.16), mix(b, 255, 0.16)),
  };
}

async function main() {
  console.log("\nMERCIFIED asset pipeline\n");
  await ensureDirs();

  console.log("1/4  Downloading reference imagery");
  const files: Record<string, string> = {};
  for (const source of SOURCES) files[source.key] = await download(source);

  console.log("\n2/4  Matting studio backgrounds → transparent cutouts");
  const hero = removeBackground(await loadRgba(files.hero));
  const base = removeBackground(await loadRgba(files.base));
  const variant = removeBackground(await loadRgba(files.variant));

  await writeCutout(hero, "scrub-base-cutout.png");
  await writeCutout(base, "scrub-mulberry-cutout.png");
  await writeCutout(variant, "scrub-reference-cutout.png");

  console.log("\n3/4  Extracting dominant garment colours");
  const variantColours = dominantColours(variant);
  const baseColours = dominantColours(base);
  console.log("  · variant ref :", variantColours.map((c) => `${c.hex} (${c.pixels}px)`).join("  "));
  console.log("  · base ref    :", baseColours.map((c) => `${c.hex} (${c.pixels}px)`).join("  "));

  // The variant pin samples as a royal blue (#3B5499) which would duplicate the
  // Ceil Medical Blue colourway. The signature colourway therefore uses the
  // deep mulberry sampled from the primary base set — the "Deep Mulberry/Wine"
  // option named in the spec — so all four orbital slots stay visually distinct.
  const signature = baseColours[0]?.hex ?? "#741A3D";
  const stops = gradientStops(signature);

  console.log("\n4/4  Generating colourways from the neutral cutout");
  const colourways = [
    { slug: "emerald", name: "Surgical Emerald", hex: "#1B4D3E", start: "#13382C", end: "#2B6653" },
    { slug: "ceil-blue", name: "Ceil Medical Blue", hex: "#1E3A5F", start: "#162B49", end: "#31588A" },
    { slug: "obsidian", name: "Obsidian Midnight", hex: "#18181B", start: "#121214", end: "#2C2C32" },
    { slug: "signature", name: "Signature Mulberry", hex: signature, start: stops.start, end: stops.end },
  ];

  for (const colour of colourways) {
    await writeCutout(recolour(hero, colour.hex), `apex-${colour.slug}.png`);
  }

  // Extra merchandising tones used across the catalogue.
  await writeCutout(recolour(hero, "#6B6257", 0.9), "apex-stone.png");
  await writeCutout(recolour(hero, "#E8E4DC", 0.92), "lab-ivory.png");

  const manifest = {
    generatedAt: new Date().toISOString(),
    signature,
    signatureGradient: stops,
    colourways,
    extracted: { variant: variantColours, base: baseColours },
  };
  await fs.writeFile(
    path.join(SCRUB_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf8"
  );

  // Hero still for the atmospheric editorial band.
  await sharp(files.hero)
    .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(RAW_DIR, "hero-editorial.jpg"));

  // Brand source copy for the logo trace reference.
  try {
    await fs.copyFile(path.join(ROOT, "logo.jpg"), path.join(BRAND_DIR, "logo-source.jpg"));
  } catch {
    /* logo already moved / optional */
  }

  console.log("\nEmitting responsive product image variants");
  await buildResponsiveImages();

  console.log("\n✓ Assets ready. Signature colour:", signature, `(${stops.start} → ${stops.end})\n`);
}

main().catch((error) => {
  console.error("\n✗ Asset pipeline failed:", error);
  process.exit(1);
});
