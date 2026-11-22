# MERCIFIED — Clinical Apparel

A full-stack, cinematic e-commerce storefront for a fictional clinical-apparel label, plus a
role-gated operations dashboard. Built to the brief in
[`mercified_opencode_agent_specification.md`](./mercified_opencode_agent_specification.md).

- **Storefront** — a full-viewport colourway hero with 4-layer cross-fading ambient gradients and a
  3D blurred orbital carousel (swatches → gradient → garment), then the roster rail and brand story.
- **Commerce** — persistent bag, cart drawer, checkout with stock-safe transactional order
  creation, order confirmation, and public order tracking.
- **Operations** — admin overview (revenue pulse, low stock), product + colourway CRUD with a
  live storefront preview, and order fulfilment status updates.

---

## Stack

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 14.2 (App Router, React 18, TypeScript strict)        |
| Styling    | Tailwind CSS 3.4, self-hosted Archivo + Inter (`next/font/local`) |
| Motion     | Framer Motion 11                                              |
| State      | Zustand 5 (persisted bag)                                     |
| Data       | Prisma 5 + PostgreSQL                                         |
| Auth       | `jose` HS256 JWT in an httpOnly cookie + `bcryptjs`           |
| Images     | `sharp` asset pipeline (background keying → cutout → recolour) |

No external SaaS dependencies: fonts, images, and brand marks are all committed to the repo.

---

## Quick start

```bash
npm install
npm run assets      # rebuild brand + product imagery from source pins (optional, see below)
npm run db:deploy   # apply PostgreSQL migrations
npm run db:seed     # 8 products, 4-colourway Apex set, reviews, demo orders, users
npm run dev         # http://localhost:3000
```

Start the local PostgreSQL database with `docker compose up -d db`, then copy `.env.example` to `.env` and adjust values if needed. One-shot variant: `npm run setup` (assets + database setup + seed).

> **Windows note:** if `npm` is blocked by an execution-policy error for `npm.ps1`, use
> `npm.cmd` instead.

### Scripts

| Script          | Does                                                     |
| --------------- | -------------------------------------------------------- |
| `npm run dev`   | Dev server                                               |
| `npm run build` | `prisma generate` + production build                     |
| `npm run start` | Serve the production build                               |
| `npm run db:deploy` | Apply committed Prisma migrations                    |
| `npm run db:reset` | Force-reset the database and reseed                   |
| `npm run assets`   | Redownload reference pins, trace the logo, build cutouts and colourways |

### Environment

Set these values in `.env` for local development. `.env.example` contains the PostgreSQL connection settings for Docker:

```ini
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mercified?schema=public"
DATABASE_URL_POOLED="postgresql://postgres:postgres@localhost:5432/mercified?schema=public"
AUTH_SECRET="replace-with-a-random-secret-of-at-least-32-characters"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

For Vercel, `DATABASE_URL` is the direct connection string used for migrations and `DATABASE_URL_POOLED` is the pooled string used by the app. Set a unique random `AUTH_SECRET` for each deployment environment. The Vercel build runs `prisma migrate deploy` before building. Before the first production seed, set `ADMIN_PASSWORD` to a unique password of at least 16 characters and run `npm run db:seed`; production seeding rejects the development default password and hides demo credentials from the login page. Remove `ADMIN_PASSWORD` from Vercel after seeding. Do not rerun the seed against a database with live orders because it clears and recreates seed records.

---

## Demo accounts

| Role     | Email                   | Password       | Lands on      |
| -------- | ----------------------- | -------------- | ------------- |
| Admin    | `admin@mercified.com`   | `Admin123!`    | `/admin`      |
| Customer | `nurse@mercified.com`   | `Customer123!` | `/`           |

The development login screen lists both accounts and can autofill them. Promo code `CLINICAL10` is accepted
in the cart summary (client-side demonstration).

Order tracking accepts any seeded order number plus the matching email — e.g.
`MCF-8H2K4A` with `amara.osei@stmarys.org` (delivered), or place a fresh order and use the
number from the confirmation screen.

---

## Routes

| Route                     | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `/`                       | Colourway hero, roster rail, brand story                      |
| `/collections/[gender]`   | `men` · `women` · `all` · `sets` · `lab-coats` with filters + size guide |
| `/products/[slug]`        | Colourway-aware detail page, stock, size guide modal, reviews, cross-sell |
| `/cart`                   | Full bag, promo, shipping threshold                            |
| `/checkout`               | Contact → address → delivery → demo payment                    |
| `/checkout/success`       | Confirmation + tracking handoff                                |
| `/orders/track`           | Order number + email lookup with delivery timeline             |
| `/login`                  | Sign in / register (no store chrome)                           |
| `/admin`                  | Revenue pulse, order + stock telemetry                         |
| `/admin/products`         | Catalogue table with edit/delete                               |
| `/admin/products/new`     | Product + colourway editor                                     |
| `/admin/products/[id]`    | Edit product, variants, per-size stock, delete                 |
| `/admin/orders`           | Order queue, expandable detail, status updates                 |

`middleware.ts` guards `/admin/*`: no session → `/login?next=…`; non-admin → `/?denied=admin`.

---

## Asset pipeline (`npm run assets`)

`scripts/build-assets.ts` runs the full image build from the three reference pins:

1. **Download** the Pinterest references into `public/images/source/`.
2. **Trace** `logo.jpg` into `public/logo.svg` (caduceus + cross mark) — the React
   `<MercifiedLogo />` renders it with `currentColor`, so it inherits text colour everywhere.
3. **Cut out** each scrub photograph: key the studio background, flood-fill from the edges, and
   feather the matte to preserve fabric edge detail → `*-cutout.png`.
4. **Extract the signature colour** from the base garment shot — mulberry `#741A3D`
   (gradient `#310B1A → #8A3F5C`).
5. **Recolour** the cutout into four colourways via a luminance ramp (shadows → mid → highlight
   are mapped onto the ramp, so folds stay readable):
   - Surgical Emerald `#1B4D3E`
   - Ceil Medical Blue `#3B6998`
   - Obsidian Midnight `#232329`
   - Signature Mulberry `#741A3D`
6. **Write** `public/images/scrubs/manifest.json`, the single source of truth the seed and admin
   form read colour names, hexes, gradients, and image paths from.

The pipeline is idempotent — rerunning it overwrites outputs deterministically.

> **Lab coats:** no lab-coat photography existed in the references, so the lab-coat products use
> an ivory recolour of the scrub cutout (`lab-ivory.png`) as a stand-in. Swap in real photography
> by dropping the files into `public/images/scrubs/` and pointing the variant rows at them.

---

## Data model

```
User ──< Order ──< OrderItem >── Product ──< ProductVariant
                  Product ──< Review
```

- `Product` carries editorial copy (`features`, `fabric`, `fit`, `gender`, `category`) and a
  `featured` flag.
- `ProductVariant` carries `colorName`, `colorHex`, `gradientStart/End`, `imageUrl`, and
  `sizesJson` (`{"XS":4,"S":12,…}`) so per-size stock editing stays simple.
- `Order.totalAmount` is denormalised at checkout; `OrderItem` snapshots name, price, and image
  so historical orders survive catalogue edits.
- Status values are plain strings (`PENDING` → `PROCESSING` → `SHIPPED` → `DELIVERED`, plus
  `CANCELLED`) as strings so order states can evolve without a database enum migration.

Checkout runs in a single `prisma.$transaction`: it re-reads stock, rejects oversells, decrements
each size, and writes the order — so two concurrent checkouts cannot both claim the last unit.

---

## Design system

- **Palette** — Obsidian `#09090B`, Bone `#F4F1EC`, Emerald Deep `#1B4D3E`, Ceil `#3B6998`,
  Mulberry `#741A3D`.
- **Type** — Archivo (display, tight tracking, all-caps) over Inter (body). `tabular` class for
  every price and metric so numerals align.
- **Texture** — a `.grain` overlay and soft radial light pools give the dark sections their
  clinical-instrument feel; both are CSS-only.
- **Motion** — staggered hero reveals, orbital depth-of-field transitions
  (0.78s, `cubic-bezier(.22,1,.36,1)`), and scroll-linked parallax. `useReducedMotion()` collapses
  all of it for users who ask for less.

---

## Verification

`npm run build` completes with zero TypeScript or ESLint errors across all 21 routes. Flows
exercised end to end in a browser:

- add to bag → drawer → cart → checkout → order created (stock decremented) → tracking lookup;
- admin sign-in → overview bars → create product → edit variant stock → delete product;
- order status PATCH reflected immediately on the public tracking page;
- search overlay, collections filters, mobile menu, 404, and reduced-width layouts.

---

## Project layout

```
app/
  (store)/            storefront routes (shared header/footer)
  admin/              operations dashboard (own shell)
  api/                auth, checkout, orders/track, search, admin CRUD
components/
  home/               colourway hero, roster rail, brand story
  product/            detail, card, filters, reviews, size guide
  cart/ checkout/ orders/ admin/ layout/ brand/
lib/                  prisma client, session/auth, product queries, cart store, utils
prisma/               schema + seed
scripts/              asset pipeline
public/images/        pins, cutouts, colourways, manifest
```
