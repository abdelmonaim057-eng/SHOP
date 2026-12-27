# ND SHOP 22 — Next.js storefront

A React + Next.js App Router + TypeScript rebuild of the ND SHOP 22 customer storefront.
The interface uses locally-owned Magic UI-style components (`BlurFade`, `MagicCard`, `ShimmerButton`, and `BorderBeam`) built with Motion for React. Magic UI is a copy/paste component library rather than a single required runtime package, so the components live in `components/magicui/` and can be customized without a registry dependency.

## Architecture

- **Frontend:** Next.js App Router, React, TypeScript, responsive CSS and Motion.
- **UI motion:** Magic UI patterns for blur-fade reveals, pointer-reactive cards, shimmer buttons and border beams.
- **Existing backend:** Cloudflare Worker `nd-shop-22-demo` remains the API source of truth.
- **Existing database:** Cloudflare D1 is not migrated, reset, recreated or modified by this frontend project.
- **Existing API contracts:** `GET /api/store`, `GET /api/coupons/validate`, `POST /api/orders`.
- **Uploads:** `/uploads/*` is proxied to the existing Worker.
- **Persistence:** Existing browser keys `nd_cart`, `nd_lang` and `nd_wishlist` are retained. Cart item payload shape remains `{ key, productId, qty, size, color }`.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run typecheck
npm run build
npm start
```

## Deploy to Vercel permanently

1. Push this folder to a GitHub repository.
2. Import the repository into Vercel and keep the Next.js framework preset.
3. Add `CLOUDFLARE_WORKER_URL` with the existing Worker URL from `.env.example` (it is already the default if omitted).
4. Deploy. The Vercel frontend rewrites `/api/*` and `/uploads/*` to the current Cloudflare Worker.
5. Verify product listing, coupon validation and a test order in a safe test workflow before switching the public domain.

## Important data-safety boundary

This project contains no D1 binding, SQL migration, schema change, Worker replacement or database credentials. It calls the existing public storefront API only. Keep the current Worker and D1 configuration unchanged while deploying the new frontend.

## Product images

The five supplied editorial product images have been converted to WebP and placed in `public/assets/`. The image resolver maps the existing product asset names to the WebP versions while `/uploads/*` continues to use the existing Worker.
