/**
 * MERCIFIED seed — realistic catalogue, colourways, reviews, demo orders
 * and the default admin account.
 *
 *   npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

type SizeStock = Partial<Record<(typeof SIZES)[number], number>>;

const stock = (values: SizeStock) => {
  const result: Record<string, number> = {};
  for (const size of SIZES) result[size] = values[size] ?? 0;
  return JSON.stringify(result);
};

const APEX_FEATURES = [
  "4-way antimicrobial stretch",
  "Fluid-repellent twill weave",
  "7 utility pockets",
  "Wrinkle-free 60-wash drape",
];

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  features: string[];
  price: number;
  compareAtPrice?: number;
  gender: string;
  category: string;
  fit?: string;
  fabric?: string;
  featured?: boolean;
  variants: {
    colorName: string;
    colorHex: string;
    gradientStart: string;
    gradientEnd: string;
    imageUrl: string;
    sizes: SizeStock;
  }[];
  reviews?: { author: string; rating: number; title: string; body: string }[];
};

const PRODUCTS: SeedProduct[] = [
  {
    name: "Mercified Stretch Scrub Set",
    slug: "apex-stretch-scrub-set",
    description:
      "The flagship Mercified set. A four-way stretch top and straight-leg pant cut from an antimicrobial twill that sheds fluid without the plastic hand-feel. Seven pockets, a scissor loop and a hidden phone bay — built for a twelve-hour shift, not a photoshoot.",
    features: APEX_FEATURES,
    price: 88,
    compareAtPrice: 104,
    gender: "UNISEX",
    category: "SCRUB_SETS",
    fit: "RELAXED",
    fabric: "68% poly / 29% cotton / 3% elastane",
    featured: true,
    variants: [
      {
        colorName: "Surgical Emerald",
        colorHex: "#1B4D3E",
        gradientStart: "#13382C",
        gradientEnd: "#2B6653",
        imageUrl: "/images/scrubs/apex-emerald.png",
        sizes: { XS: 6, S: 18, M: 24, L: 21, XL: 12, XXL: 5 },
      },
      {
        colorName: "Ceil Medical Blue",
        colorHex: "#1E3A5F",
        gradientStart: "#162B49",
        gradientEnd: "#31588A",
        imageUrl: "/images/scrubs/apex-ceil-blue.png",
        sizes: { XS: 4, S: 14, M: 19, L: 16, XL: 9, XXL: 3 },
      },
      {
        colorName: "Obsidian Midnight",
        colorHex: "#18181B",
        gradientStart: "#121214",
        gradientEnd: "#2C2C32",
        imageUrl: "/images/scrubs/apex-obsidian.png",
        sizes: { XS: 3, S: 11, M: 16, L: 14, XL: 8, XXL: 2 },
      },
      {
        colorName: "Signature Mulberry",
        colorHex: "#741A3D",
        gradientStart: "#310B1A",
        gradientEnd: "#8A3F5C",
        imageUrl: "/images/scrubs/apex-signature.png",
        sizes: { XS: 2, S: 9, M: 13, L: 10, XL: 5, XXL: 1 },
      },
    ],
    reviews: [
      {
        author: "Dr. Amara Osei",
        rating: 5,
        title: "Survived a week of nights",
        body: "First set that hasn't lost a seam after a full week of night shifts. The pocket layout is genuinely designed by someone who works the floor.",
      },
      {
        author: "J. Whitfield, RN",
        rating: 5,
        title: "The drape is the thing",
        body: "Sheds coffee and saline, then dries flat in ten minutes. Emerald reads much richer in person.",
      },
      {
        author: "Priya N.",
        rating: 4,
        title: "Runs slightly long",
        body: "Beautiful fabric and the mulberry is stunning. I'm 5'2\" and had the pant hemmed, otherwise perfect.",
      },
    ],
  },
  {
    name: "Sculpt V-Neck Scrub Set",
    slug: "sculpt-v-neck-scrub-set",
    description:
      "A sculpted V-neck top with a tapered jogger cut, engineered to hold its line through an industrial wash cycle. Four-way stretch, a shaped waist and a discreet badge loop at the shoulder.",
    features: [
      "Sculpted V-neck with badge loop",
      "Tapered jogger leg",
      "5 utility pockets",
      "60-wash colour lock",
    ],
    price: 82,
    gender: "WOMEN",
    category: "SCRUB_SETS",
    fit: "SLIM",
    variants: [
      {
        colorName: "Signature Mulberry",
        colorHex: "#741A3D",
        gradientStart: "#310B1A",
        gradientEnd: "#8A3F5C",
        imageUrl: "/images/scrubs/scrub-mulberry-cutout.png",
        sizes: { XS: 7, S: 16, M: 20, L: 15, XL: 8, XXL: 4 },
      },
      {
        colorName: "Obsidian Midnight",
        colorHex: "#18181B",
        gradientStart: "#121214",
        gradientEnd: "#2C2C32",
        imageUrl: "/images/scrubs/apex-obsidian.png",
        sizes: { XS: 4, S: 10, M: 14, L: 11, XL: 6, XXL: 2 },
      },
    ],
    reviews: [
      {
        author: "Hannah L., RN",
        rating: 5,
        title: "Actually flattering",
        body: "The waist shaping means it doesn't look like a bin bag. Mulberry is a beautiful, deep wine.",
      },
      {
        author: "S. Adeyemi",
        rating: 4,
        title: "Great, size up",
        body: "Slim through the shoulder — I took a size up and it drapes perfectly.",
      },
    ],
  },
  {
    name: "Shift Cargo Scrub Set",
    slug: "shift-cargo-scrub-set",
    description:
      "A straight-cut men's set with a cargo thigh pocket, reinforced bar-tacks and a heavier 210gsm twill that keeps its shape through back-to-back theatre lists.",
    features: [
      "210gsm antimicrobial twill",
      "Cargo thigh pocket + scissor loop",
      "Reinforced bar-tack seams",
      "6 utility pockets",
    ],
    price: 94,
    gender: "MEN",
    category: "SCRUB_SETS",
    fit: "STRAIGHT",
    variants: [
      {
        colorName: "Ceil Medical Blue",
        colorHex: "#1E3A5F",
        gradientStart: "#162B49",
        gradientEnd: "#31588A",
        imageUrl: "/images/scrubs/scrub-reference-cutout.png",
        sizes: { XS: 3, S: 12, M: 17, L: 18, XL: 11, XXL: 6 },
      },
      {
        colorName: "Surgical Emerald",
        colorHex: "#1B4D3E",
        gradientStart: "#13382C",
        gradientEnd: "#2B6653",
        imageUrl: "/images/scrubs/apex-emerald.png",
        sizes: { XS: 2, S: 8, M: 12, L: 10, XL: 6, XXL: 2 },
      },
    ],
    reviews: [
      {
        author: "Marcus T., ODP",
        rating: 5,
        title: "Built like a tool",
        body: "Heavier than my old set in the best way. The cargo pocket swallows a full suture pack.",
      },
    ],
  },
  {
    name: "Mercified Performance Top",
    slug: "apex-performance-top",
    description:
      "The Apex top on its own — four-way stretch, fluid-repellent, with a chest pocket, pen slot and scissor loop. Pairs with any Mercified pant.",
    features: ["4-way stretch", "Fluid-repellent weave", "3 pockets + pen slot", "Wrinkle-free"],
    price: 48,
    gender: "UNISEX",
    category: "TOPS",
    fit: "RELAXED",
    variants: [
      {
        colorName: "Surgical Emerald",
        colorHex: "#1B4D3E",
        gradientStart: "#13382C",
        gradientEnd: "#2B6653",
        imageUrl: "/images/scrubs/apex-emerald.png",
        sizes: { XS: 8, S: 21, M: 26, L: 22, XL: 13, XXL: 6 },
      },
      {
        colorName: "Ceil Medical Blue",
        colorHex: "#1E3A5F",
        gradientStart: "#162B49",
        gradientEnd: "#31588A",
        imageUrl: "/images/scrubs/apex-ceil-blue.png",
        sizes: { XS: 6, S: 15, M: 20, L: 18, XL: 10, XXL: 4 },
      },
      {
        colorName: "Obsidian Midnight",
        colorHex: "#18181B",
        gradientStart: "#121214",
        gradientEnd: "#2C2C32",
        imageUrl: "/images/scrubs/apex-obsidian.png",
        sizes: { XS: 5, S: 12, M: 16, L: 13, XL: 7, XXL: 3 },
      },
    ],
    reviews: [
      {
        author: "Ellie R.",
        rating: 5,
        title: "Bought three",
        body: "The top is the hero. Drapes properly and the pen slot actually holds a pen.",
      },
    ],
  },
  {
    name: "Sculpt Jogger Scrub Pant",
    slug: "sculpt-jogger-scrub-pant",
    description:
      "A tapered jogger with a wide elastic waist, drawcord and two deep hip pockets. Cut from the same antimicrobial stretch twill as the Sculpt set.",
    features: ["Tapered jogger leg", "Drawcord waist", "4 pockets", "Colour-locked to 60 washes"],
    price: 52,
    gender: "WOMEN",
    category: "PANTS",
    fit: "SLIM",
    variants: [
      {
        colorName: "Signature Mulberry",
        colorHex: "#741A3D",
        gradientStart: "#310B1A",
        gradientEnd: "#8A3F5C",
        imageUrl: "/images/scrubs/scrub-mulberry-cutout.png",
        sizes: { XS: 9, S: 17, M: 22, L: 19, XL: 9, XXL: 4 },
      },
      {
        colorName: "Stone",
        colorHex: "#6B6257",
        gradientStart: "#3A342D",
        gradientEnd: "#8C8175",
        imageUrl: "/images/scrubs/apex-stone.png",
        sizes: { XS: 4, S: 10, M: 13, L: 9, XL: 5, XXL: 1 },
      },
    ],
    reviews: [
      {
        author: "Nadia K.",
        rating: 4,
        title: "Best jogger I've tried",
        body: "Waistband doesn't roll. Stone is a great neutral for theatre days.",
      },
    ],
  },
  {
    name: "Attending Longline Lab Coat",
    slug: "attending-longline-lab-coat",
    description:
      "A longline, fluid-repellent lab coat with a four-button front, two deep patch pockets and an internal pen bay. Cut long enough to cover a scrub set, light enough for a full ward round.",
    features: [
      "Fluid-repellent poplin",
      "Longline 42\" cut",
      "2 patch + 1 internal pocket",
      "Machine wash at 60°C",
    ],
    price: 128,
    compareAtPrice: 148,
    gender: "UNISEX",
    category: "LAB_COATS",
    fit: "LONG",
    fabric: "65% poly / 35% cotton poplin",
    variants: [
      {
        colorName: "Clinical Ivory",
        colorHex: "#E8E4DC",
        gradientStart: "#8A8378",
        gradientEnd: "#F4F1EC",
        imageUrl: "/images/scrubs/lab-ivory.png",
        sizes: { XS: 5, S: 13, M: 18, L: 14, XL: 7, XXL: 3 },
      },
    ],
    reviews: [
      {
        author: "Dr. Colin Reid",
        rating: 5,
        title: "Ward-round approved",
        body: "Long enough to look the part, light enough that you forget it's on. The internal pen bay is a small stroke of genius.",
      },
    ],
  },
  {
    name: "Night Shift Scrub Set",
    slug: "night-shift-scrub-set",
    description:
      "A quieter, softer set for night rotations — brushed antimicrobial twill, a relaxed shoulder and a deep-ink colourway that hides the 3am coffee.",
    features: ["Brushed antimicrobial twill", "Relaxed shoulder", "6 pockets", "Deep-ink colourway"],
    price: 86,
    gender: "WOMEN",
    category: "SCRUB_SETS",
    fit: "RELAXED",
    variants: [
      {
        colorName: "Obsidian Midnight",
        colorHex: "#18181B",
        gradientStart: "#121214",
        gradientEnd: "#2C2C32",
        imageUrl: "/images/scrubs/apex-obsidian.png",
        sizes: { XS: 3, S: 9, M: 12, L: 8, XL: 4, XXL: 1 },
      },
      {
        colorName: "Ceil Medical Blue",
        colorHex: "#1E3A5F",
        gradientStart: "#162B49",
        gradientEnd: "#31588A",
        imageUrl: "/images/scrubs/apex-ceil-blue.png",
        sizes: { XS: 2, S: 7, M: 9, L: 6, XL: 3, XXL: 0 },
      },
    ],
    reviews: [
      {
        author: "Leah M., ICU",
        rating: 5,
        title: "Softest set I own",
        body: "The brushed finish makes a real difference on a 13-hour night. Obsidian doesn't show a single stain.",
      },
    ],
  },
  {
    name: "Trauma Response Set",
    slug: "trauma-response-set",
    description:
      "Reinforced for resus: heavier twill, bar-tacked stress points, a radio loop and a wipe-clean chest panel. Cut straight through the body for unrestricted reach.",
    features: ["Reinforced resus twill", "Radio + scissor loops", "Wipe-clean chest panel", "8 utility pockets"],
    price: 92,
    gender: "MEN",
    category: "SCRUB_SETS",
    fit: "STRAIGHT",
    variants: [
      {
        colorName: "Signature Mulberry",
        colorHex: "#741A3D",
        gradientStart: "#310B1A",
        gradientEnd: "#8A3F5C",
        imageUrl: "/images/scrubs/apex-signature.png",
        sizes: { XS: 2, S: 8, M: 11, L: 9, XL: 5, XXL: 2 },
      },
      {
        colorName: "Obsidian Midnight",
        colorHex: "#18181B",
        gradientStart: "#121214",
        gradientEnd: "#2C2C32",
        imageUrl: "/images/scrubs/apex-obsidian.png",
        sizes: { XS: 1, S: 6, M: 8, L: 7, XL: 3, XXL: 1 },
      },
    ],
    reviews: [
      {
        author: "Tom B., Paramedic",
        rating: 5,
        title: "Made for the job",
        body: "Radio loop and wipe-clean panel are exactly what a resus set needs. No notes.",
      },
    ],
  },
];

const DEMO_ORDERS = [
  {
    orderNumber: "MCF-8H2K4A",
    customerName: "Amara Osei",
    customerEmail: "amara.osei@stmarys.org",
    status: "DELIVERED",
    daysAgo: 18,
    address: { line1: "14 Nightingale Court", line2: "Ward 6", city: "Manchester", region: "M1", postalCode: "M1 4BT", country: "United Kingdom" },
    items: [
      { slug: "apex-stretch-scrub-set", color: "Surgical Emerald", size: "M", qty: 2 },
      { slug: "apex-performance-top", color: "Obsidian Midnight", size: "M", qty: 1 },
    ],
  },
  {
    orderNumber: "MCF-7Q9Z1M",
    customerName: "Marcus Thornton",
    customerEmail: "m.thornton@nhs.uk",
    status: "SHIPPED",
    daysAgo: 6,
    address: { line1: "88 Orchard Street", line2: "", city: "Leeds", region: "LS1", postalCode: "LS1 5JQ", country: "United Kingdom" },
    items: [{ slug: "shift-cargo-scrub-set", color: "Ceil Medical Blue", size: "L", qty: 1 }],
  },
  {
    orderNumber: "MCF-3F6T8N",
    customerName: "Hannah Lowe",
    customerEmail: "hannah.lowe@clinic.io",
    status: "PROCESSING",
    daysAgo: 2,
    address: { line1: "2 Harbour View", line2: "Apt 11", city: "Bristol", region: "BS1", postalCode: "BS1 5UH", country: "United Kingdom" },
    items: [
      { slug: "sculpt-v-neck-scrub-set", color: "Signature Mulberry", size: "S", qty: 1 },
      { slug: "sculpt-jogger-scrub-pant", color: "Stone", size: "S", qty: 1 },
    ],
  },
  {
    orderNumber: "MCF-5C1R7P",
    customerName: "Priya Nair",
    customerEmail: "priya.nair@royalfree.nhs.uk",
    status: "PENDING",
    daysAgo: 0,
    address: { line1: "41 Elm Grove", line2: "", city: "London", region: "NW3", postalCode: "NW3 2PN", country: "United Kingdom" },
    items: [
      { slug: "apex-stretch-scrub-set", color: "Ceil Medical Blue", size: "XS", qty: 1 },
      { slug: "attending-longline-lab-coat", color: "Clinical Ivory", size: "XS", qty: 1 },
    ],
  },
  {
    orderNumber: "MCF-9D4W2X",
    customerName: "Tom Beckett",
    customerEmail: "t.beckett@ambulance.org",
    status: "CANCELLED",
    daysAgo: 11,
    address: { line1: "7 Station Road", line2: "", city: "Sheffield", region: "S1", postalCode: "S1 2BP", country: "United Kingdom" },
    items: [{ slug: "trauma-response-set", color: "Obsidian Midnight", size: "XL", qty: 1 }],
  },
];

async function main() {
  console.log("Seeding MERCIFIED…");

  const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";
  const configuredAdminPassword = process.env.ADMIN_PASSWORD;
  if (isProduction && (!configuredAdminPassword || configuredAdminPassword.length < 16)) {
    throw new Error("Set ADMIN_PASSWORD to a unique password of at least 16 characters before production seeding.");
  }

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash(configuredAdminPassword ?? "Admin123!", 10);
  const customerPassword = await bcrypt.hash(
    isProduction ? randomBytes(32).toString("hex") : "Customer123!",
    10
  );

  const admin = await prisma.user.create({
    data: {
      name: "Mercified Admin",
      email: "admin@mercified.com",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "Amara Osei",
      email: "nurse@mercified.com",
      passwordHash: customerPassword,
      role: "CUSTOMER",
    },
  });

  console.log(`  · users: ${admin.email}${isProduction ? "" : ` / ${customer.email}`}`);

  const productMap = new Map<string, { id: string; price: number; variants: { colorName: string; imageUrl: string }[] }>();

  for (const [index, product] of PRODUCTS.entries()) {
    const created = await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        featuresJson: JSON.stringify(product.features),
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? null,
        gender: product.gender,
        category: product.category,
        fit: product.fit ?? "REGULAR",
        fabric: product.fabric ?? "4-way antimicrobial stretch",
        featured: product.featured ?? false,
        createdAt: new Date(Date.now() - (PRODUCTS.length - index) * 86_400_000),
        variants: {
          create: product.variants.map((variant, variantIndex) => ({
            colorName: variant.colorName,
            colorHex: variant.colorHex,
            gradientStart: variant.gradientStart,
            gradientEnd: variant.gradientEnd,
            imageUrl: variant.imageUrl,
            sizesJson: stock(variant.sizes),
            sortOrder: variantIndex,
          })),
        },
      },
      include: { variants: true },
    });

    productMap.set(product.slug, {
      id: created.id,
      price: created.price,
      variants: created.variants.map((variant) => ({
        colorName: variant.colorName,
        imageUrl: variant.imageUrl,
      })),
    });

    if (product.reviews?.length) {
      await prisma.review.createMany({
        data: product.reviews.map((review, reviewIndex) => ({
          productId: created.id,
          author: review.author,
          rating: review.rating,
          title: review.title,
          body: review.body,
          createdAt: new Date(Date.now() - (reviewIndex + 1) * 5 * 86_400_000),
        })),
      });
    }

    console.log(`  · product: ${product.name} (${product.variants.length} colourway${product.variants.length > 1 ? "s" : ""})`);
  }

  for (const order of DEMO_ORDERS) {
    const lines = order.items
      .map((item) => {
        const product = productMap.get(item.slug);
        if (!product) return null;
        const variant = product.variants.find((entry) => entry.colorName === item.color);
        return {
          productId: product.id,
          productName: PRODUCTS.find((entry) => entry.slug === item.slug)?.name ?? item.slug,
          variantLabel: item.color,
          size: item.size,
          unitPrice: product.price,
          quantity: item.qty,
          imageUrl: variant?.imageUrl ?? "",
        };
      })
      .filter(Boolean) as {
      productId: string;
      productName: string;
      variantLabel: string;
      size: string;
      unitPrice: number;
      quantity: number;
      imageUrl: string;
    }[];

    const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
    const shippingAmount = subtotal >= 150 ? 0 : 12;
    const createdAt = new Date(Date.now() - order.daysAgo * 86_400_000 - 3_600_000);

    await prisma.order.create({
      data: {
        orderNumber: order.orderNumber,
        userId: order.customerEmail === "amara.osei@stmarys.org" ? customer.id : null,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        shippingAddress: JSON.stringify(order.address),
        subtotal,
        shippingAmount,
        totalAmount: Math.round((subtotal + shippingAmount) * 100) / 100,
        status: order.status,
        createdAt,
        updatedAt: createdAt,
        items: { create: lines },
      },
    });

    console.log(`  · order: ${order.orderNumber} — ${order.status}`);
  }

  console.log("\n✓ Seed complete.");
  if (isProduction) {
    console.log("  Admin account created using ADMIN_PASSWORD.");
  } else {
    console.log("  Admin  → admin@mercified.com / Admin123!");
    console.log("  Client → nurse@mercified.com / Customer123!\n");
  }
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
