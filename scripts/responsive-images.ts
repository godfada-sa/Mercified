/**
 * MERCIFIED — responsive product imagery.
 *
 * The colourway PNGs are ~880px wide and 300–380 kB each. On a phone that is
 * the LCP element, so every product PNG is re-emitted at a handful of widths
 * as WebP (alpha preserved) and recorded in lib/responsive-images.json, which
 * components/product/ResponsiveImage reads to build srcSet + intrinsic size.
 *
 * Called at the end of `npm run assets`, or standalone with
 * `npm run assets:responsive`.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SCRUB_DIR = path.join(ROOT, "public", "images", "scrubs");
const MANIFEST_FILE = path.join(ROOT, "lib", "responsive-images.json");
const PUBLIC_PREFIX = "/images/scrubs/";

/** Phone-first widths: card at 2x, hero stage at 2–3x, desktop card at 2x. */
const WIDTHS = [320, 480, 640, 800];
const WEBP_QUALITY = 82;

type Source = { url: string; width: number; height: number };

type Manifest = Record<
  string,
  {
    width: number;
    height: number;
    sources: Source[];
  }
>;

export async function buildResponsiveImages() {
  const files = (await fs.readdir(SCRUB_DIR)).filter((file) => file.endsWith(".png")).sort();
  const manifest: Manifest = {};
  let written = 0;
  let savedBytes = 0;

  for (const file of files) {
    const input = path.join(SCRUB_DIR, file);
    const meta = await sharp(input).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    if (!width || !height) continue;

    const sources: Source[] = [];

    for (const target of WIDTHS) {
      // Never upscale — a 320px file upscaled to 800 is a bigger, softer lie.
      if (target >= width) continue;

      const name = file.replace(/\.png$/, `-${target}.webp`);
      const output = path.join(SCRUB_DIR, name);

      await sharp(input)
        .resize({ width: target, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY, effort: 5 })
        .toFile(output);

      const stat = await fs.stat(output);
      written += 1;
      savedBytes += stat.size;
      sources.push({
        url: `${PUBLIC_PREFIX}${name}`,
        width: target,
        height: Math.round((height / width) * target),
      });
    }

    manifest[`${PUBLIC_PREFIX}${file}`] = { width, height, sources };
    console.log(
      `  · ${file.padEnd(26)} ${width}x${height} → ${sources.length} variants (${sources
        .map((source) => `${source.width}w`)
        .join(", ")})`
    );
  }

  await fs.mkdir(path.dirname(MANIFEST_FILE), { recursive: true });
  await fs.writeFile(MANIFEST_FILE, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  console.log(
    `  · ${written} WebP files (${(savedBytes / 1024).toFixed(0)} kB total) → lib/responsive-images.json`
  );
  return manifest;
}

const invokedDirectly = process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/responsive-images.ts");

if (invokedDirectly) {
  console.log("\nMERCIFIED responsive imagery\n");
  buildResponsiveImages()
    .then(() => console.log("\n✓ Responsive variants ready.\n"))
    .catch((error) => {
      console.error("\n✗ Responsive image build failed:", error);
      process.exit(1);
    });
}
