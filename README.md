# ND SHOP 22 — Next.js storefront

A React 19 + Next.js App Router + TypeScript storefront with responsive editorial styling and Magic UI-inspired components built with Motion for React.

## Architecture

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS 4.
- **Motion/UI:** BlurFade, MagicCard, ShimmerButton and BorderBeam.
- **Backend:** Existing Cloudflare Worker `nd-shop-22-demo`.
- **Database:** Existing Cloudflare D1 remains the source of truth; this frontend contains no database binding, migration or SQL writes.
- **API:** `GET /api/store`, `GET /api/coupons/validate`, `POST /api/orders`; `/uploads/*` is proxied to the Worker.
- **Languages:** Arabic, French and English. The initial language follows the current Worker setting (`languageDefault`), with Arabic as fallback; a saved browser preference takes precedence.
- **Persistence:** Existing browser keys `nd_cart`, `nd_lang` and `nd_wishlist` are retained.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The Worker URL defaults to the current production Worker. To override it, set `CLOUDFLARE_WORKER_URL` using `.env.example` as a reference.

## Verify

```bash
npm audit
npm run typecheck
npm run build
```

## Deploy

The project is configured for Vercel with the Next.js framework preset. Set `CLOUDFLARE_WORKER_URL` to the existing Worker URL if needed. The Next.js rewrites proxy `/api/*` and `/uploads/*` to that Worker.

## Data safety

Do not create a new D1 database or run migrations for this frontend. Keep the existing Worker and D1 bindings unchanged. Test checkout with a clearly identified test order before accepting real customer orders.
