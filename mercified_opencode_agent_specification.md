# AGENTS.md — MERCIFIED Full-Stack E-Commerce Specification

## 1. Project Overview & Brand Identity
- **Brand Name:** MERCIFIED
- **Domain:** Modern, clinical-grade hospital scrubs and medical apparel for Men and Women.
- **Core Aesthetic & Visual Reference:** Inspired by the cinematic, high-contrast, color-shifting e-commerce concept showcased in `https://youtube.com/shorts/dENXJfO3qt4` (The North Face UI concept).
- **Goal:** Build a production-ready, full-stack e-commerce application featuring a cinematic, interactive storefront with ambient dynamic color-matching backgrounds, 3D orbital depth-of-field product carousels, custom SVG brand logo tracing, automated image downloading/color-variant generation, shopping cart/checkout flow, and a complete Admin Dashboard.

---

## 2. Recommended Tech Stack
- **Frontend Framework:** Next.js 14+ (App Router) with TypeScript
- **Styling & Animations:** Tailwind CSS + GSAP (GreenSock Animation Platform) or Framer Motion for 60fps orbital transitions and gradient cross-fades.
- **Image Processing (Build/Script):** Node.js script using `sharp` or `jimp` + `rembg` (or Canvas pixel manipulation) to download reference images, remove backgrounds for floating orbital cutouts, and generate clean color variants.
- **Backend & Database:** Next.js API Routes / Server Actions + Prisma ORM + SQLite (for local/instant setup) or PostgreSQL.
- **Authentication:** NextAuth.js / Auth.js (Credentials + Role-Based Access Control for `ADMIN` vs `CUSTOMER`).
- **State Management:** Zustand (with `localStorage` persistence for Cart and active theme color).

---

## 3. Asset Pipeline & Image Processing Instructions (CRITICAL)
Before building the UI components, the agent **MUST** execute an automated asset setup pipeline:

### A. Custom Logo Conversion (`public/logo.svg`)
- Inspect the user-provided logo image file located in the root or `/public` directory (e.g., `logo.png`, `logo.jpg`, or `logo.webp`).
- Carefully trace its exact geometry, typography, and icon marks into a clean, scalable, single-color/dual-color vector SVG saved at `public/logo.svg` and wrapped in a reusable `<MercifiedLogo className="..." />` React component that supports `currentColor` so it adapts seamlessly between white (on dark/saturated backgrounds) and obsidian black (on light admin/checkout pages).

### B. Reference Image Downloading & Color Extraction
Download the following direct image assets into `public/images/raw/` and inspect the Pinterest pins (`https://www.pinterest.com/pin/578079302221616514/` and `https://www.pinterest.com/pin/829436456369699301/`) for styling/pose cues:
1. `https://i.pinimg.com/1200x/99/26/b8/9926b8038736e4e31d4900fac0322690.jpg` -> Save as `scrub-hero-1.jpg`
2. `https://i.pinimg.com/736x/14/33/45/14334558fbe86af22da8fd8b68187e1f.jpg` -> Save as `scrub-product-base.jpg`
3. `https://i.pinimg.com/1200x/2c/2b/38/2c2b38ce40de1b2a73968e64c1961196.jpg` -> Save as `scrub-variant-ref.jpg`

### C. Automated Scrub Color Variant Generation
1. Inspect `scrub-variant-ref.jpg` (`2c2b38ce...`) and `scrub-hero-1.jpg` (`9926b803...`) to extract their exact dominant scrub fabric color (e.g., Burgundy/Wine, Sage/Ceil Blue, or Teal—extract the exact hex code from the garment pixels).
2. Remove the background from the primary scrub set (`scrub-product-base.jpg` / `scrub-hero-1.jpg`) to create a transparent PNG cutout (`public/images/scrubs/scrub-base-cutout.png`) suitable for floating in the 3D orbital carousel without rectangular box borders.
3. Generate four distinct colorway PNGs (or high-precision SVG/Canvas hue-shifted & multiply-blended layers that preserve fabric folds, seams, and shadows):
   - **Surgical Emerald Green** (`#1B4D3E` / `#2E6F5E`)
   - **Ceil / Navy Medical Blue** (`#1E3A5F` / `#3B6998`)
   - **Obsidian Midnight Black** (`#18181B` / `#27272A`)
   - **Signature Extracted Color** (Exact hex sampled from `2c2b38ce40de1b2a73968e64c1961196.jpg`, e.g., Deep Mulberry/Wine or Clinical Teal).

---

## 4. Cinematic UI & Motion Choreography (Reference: `youtube.com/shorts/dENXJfO3qt4`)
The storefront homepage **MUST** replicate the visual architecture and motion physics of the reference video:

### A. Top Announcement Bar & Transparent Header
- **Top Bar:** Slim full-width `#09090B` black bar (`h-8`), tiny uppercase tracked white text (`0.65rem`, `tracking-[0.2em]`): `"COMPLIMENTARY EXPRESS SHIPPING ON CLINICAL ORDERS OVER $150"`.
- **Navbar:** Overlaid transparently (`absolute top-8 w-full z-50 px-8 md:px-16 py-6 flex justify-between items-center`):
  - **Left:** `<MercifiedLogo />` in crisp white.
  - **Right:** Uppercase nav links (`MEN`, `WOMEN`, `SETS`, `LAB COATS`, `ABOUT US`), live search modal trigger icon, Account/Admin icon, and Cart drawer trigger with item badge.

### B. Section 1: Full-Bleed Atmospheric Hero (0:00–0:03 in Reference Video)
- **Shutter Entrance:** On initial load, animate a smooth vertical clip-path curtain reveal (`1.0s`, `power3.out`) while the headline slides up (`y: 40 -> 0`, `opacity: 0 -> 1`).
- **Layout:** Asymmetric two-column composition over a dramatic, moody clinical/architectural editorial hero background featuring the downloaded model image (`scrub-hero-1.jpg`) graded with warm/cinematic lighting:
  - **Left Column:** Massive bold geometric sans-serif stacked headline:
    ```text
    BUILT FOR
    THE SHIFT
    ```
    Followed immediately by a sharp, solid black rectangular CTA button (`bg-black text-white px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-white hover:text-black transition-colors`): **`SHOP SCRUBS`**.
  - **Right Column:** Editorial focal placement of the model wearing Mercified scrubs.

### C. Section 2: Synchronized Color-Shifting Orbital Showcase (0:03–0:07 in Reference Video)
Clicking **`SHOP SCRUBS`** or scrolling smoothly transitions into the signature interactive showcase:
- **Dynamic Ambient Background (CRITICAL):**
  - Stack 4 full-viewport background gradient layers (`absolute inset-0 transition-opacity duration-700 ease-out`) corresponding to the 4 scrub colorways:
    1. **Green:** `linear-gradient(135deg, #13382C 0%, #2B6653 100%)`
    2. **Blue:** `linear-gradient(135deg, #162B49 0%, #31588A 100%)`
    3. **Black:** `linear-gradient(135deg, #121214 0%, #2C2C32 100%)`
    4. **Extracted Reference Color:** `linear-gradient(135deg, [DARK_SHADE] 0%, [LIGHT_SHADE] 100%)`
  - **Synchronization Rule:** The exact millisecond a user selects a color swatch, clicks a background blurred scrub, or uses the carousel controls, the background gradient cross-fades (`800ms`) in lockstep with the scrub rotation.
- **Left Column (Product Telemetry & Controls):**
  - Category tag (`UNISEX / MEN & WOMEN`)
  - Bold uppercase title: **`APEX STRETCH SCRUB SET`**
  - Concise 4-line clinical performance description (4-way antimicrobial stretch, fluid-repellent weave, 7 utility pockets, wrinkle-free drape).
  - Bold price display: **`$88.00`**
  - **Interactive Color Swatches:** 4 tactile circular rings (Green, Blue, Black, Extracted Reference Color) + Size selector (`XS`, `S`, `M`, `L`, `XL`, `XXL`) + **`ADD TO BAG`** button.
  - Bottom-left circular outlined social/share icons.
- **Right Column (3D Depth-of-Field Orbital Carousel):**
  - Render the 4 transparent scrub set cutouts arranged in a triangular orbital stage:
    - **Active Front Slot:** Centered-left in the right column, `scale(1)`, `blur(0px)`, `opacity(1)`, `z-30`, crisp drop shadow.
    - **Next/Queued Slots (Right & Rear):** Positioned behind and to the right (`translateX(140px) translateY(-60px)` and `translateX(180px) translateY(70px)`), scaled down (`scale(0.58)`), with CSS depth-of-field blur (`filter: blur(6px)`), `opacity(0.85)`, `z-10`.
  - Clicking any blurred background scrub smoothly orbits it counterclockwise into the sharp foreground slot while sending the previous foreground scrub into the blurred background—simultaneously shifting the entire viewport's background gradient.

---

## 5. Full-Stack E-Commerce & Admin Architecture

### A. Database Schema (`prisma/schema.prisma`)
Implement models for:
- `User`: `id`, `name`, `email`, `passwordHash`, `role` (`CUSTOMER` | `ADMIN`), `createdAt`.
- `Product`: `id`, `name`, `slug`, `description`, `price`, `gender` (`MEN` | `WOMEN` | `UNISEX`), `category` (`SCRUB_SETS` | `TOPS` | `PANTS` | `LAB_COATS`), `featured`, `createdAt`.
- `ProductVariant`: `id`, `productId`, `colorName`, `colorHex`, `gradientStart`, `gradientEnd`, `imageUrl`, `sizesJson` (stock per size `XS`–`XXL`).
- `Order`: `id`, `orderNumber`, `userId`, `customerEmail`, `customerName`, `shippingAddress`, `totalAmount`, `status` (`PENDING` | `PROCESSING` | `SHIPPED` | `DELIVERED` | `CANCELLED`), `items` (JSON or relation), `createdAt`.

### B. Customer Storefront Pages
1. `/` — **Cinematic Homepage:** Hero + Synchronized Color-Shifting Orbital Showcase + Gender Split Grid (`SHOP MEN` / `SHOP WOMEN`) + Fabric Tech Highlights.
2. `/collections/[gender]` (`/collections/men`, `/collections/women`, `/collections/all`) — Filterable catalog by color, size, fit, and price with hover color-swap previews.
3. `/products/[slug]` — Detailed product page with interactive color switcher (reusing the ambient background tint), size guide modal, fabric specs, and reviews.
4. `/cart` & Slide-Over Cart Drawer — Real-time quantity updates, color/size badges, free-shipping progress bar, and streamlined Checkout page (`/checkout`) creating real database `Order` records.
5. `/orders/track` — Order lookup by order number and email.

### C. Admin Dashboard (`/admin`)
Protected by middleware (`role === 'ADMIN'`), seeded with default credentials (`admin@mercified.com` / `Admin123!`):
1. `/admin` — **Overview Analytics:** Total revenue, active orders count, low-stock alerts, and recent orders table.
2. `/admin/products` — **Product & Colorway Manager:** Create/edit scrubs, upload base product images, add new colorways (picking hex colors + gradient start/end stops for the storefront orbital carousel), and manage stock counts per size.
3. `/admin/orders` — **Order Fulfillment:** View customer shipping details, itemized scrub sizes/colors, and update order status (`PENDING` -> `SHIPPED` -> `DELIVERED`).

---

## 6. Execution Checklist for OpenCode
1. **Initialize Project:** Scaffold Next.js + TypeScript + Tailwind CSS + Prisma + GSAP + Lucide Icons.
2. **Process Assets:** Run setup script to download the 3 Pinterest image URLs, extract the dominant color from `2c2b38ce40de1b2a73968e64c1961196.jpg`, generate transparent cutouts and the 4 color variants (Green, Blue, Black, Extracted Color), and trace the user's logo into `public/logo.svg`.
3. **Seed Database:** Populate realistic Men's and Women's scrub sets (including the flagship *Apex Stretch Scrub Set* with all 4 colorways) and the default Admin user.
4. **Build Cinematic Storefront:** Implement the Hero shutter reveal and the 60fps synchronized gradient + blurred orbital carousel matching `youtube.com/shorts/dENXJfO3qt4`.
5. **Build Full-Stack Flows:** Complete Cart, Checkout API, Product Catalog filtering, and the `/admin` management portal.
6. **Verify:** Run `npm run build` and verify zero TypeScript/lint errors, working image paths, and smooth orbital color transitions.