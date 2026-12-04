# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Taff Dessert Studio — a Next.js 16 (App Router) storefront for a dessert brand: a home page, an online menu, a cart/checkout flow, and a merged about page (brand story + contact info) at `/brand`. It deploys to **Vercel**; data lives in **Neon (PostgreSQL)** and images in **Vercel Blob**. A separate admin project (`taff-backend`, not in this repo) owns the database schema (its `migrations/`), manages products/inventory/site images, uploads images to Blob, and calls this app's `/api/revalidate` endpoint to bust caches after edits.

## Commands

```bash
npm run dev      # next dev --turbo (needs DATABASE_URL in .env.local)
npm run build    # next build
npm run lint     # eslint
```

There is no test suite configured in this repo. Verify changes via `npm run lint`, `npm run build`, and by exercising the app in the browser (`npm run dev` against a Neon dev branch; create the tables with `npm run db:migrate` in taff-backend).

## Architecture

### Database access (`lib/db.ts`)

Env vars only: `DATABASE_URL` (Neon, shared with taff-backend) and `ADMIN_SECRET_TOKEN` (authorizes `POST /api/revalidate`).
- `query<T>(sql, params)` — one-shot query over Neon's HTTP driver; always `$1, $2…` placeholders.
- `withTransaction(async (tx) => ...)` — interactive transaction over WebSocket (used by order submission); throwing rolls back.

### Menu data flow (`lib/menu.ts`)

- Tables: `products`, `variants` (flavor + price per product), `inventory` (stock per variant per pickup date).
- `getCatalog()` wraps the products+variants query in `unstable_cache` tagged `"menu"` (bump its cache key when the cached row shape changes — the Vercel data cache outlives deploys) — this is invalidated on demand by the admin backend calling `POST /api/revalidate` with that tag, not by time.
- `getMenuData()` always re-reads `inventory` live (uncached) on every request, then merges it with the cached catalog.
- `MenuData` is `Record<Category, MenuItem[]>` with `Category = "shippable" | "pickupOnly"` (DB category `"宅配"` / `"自取"`; labels in `CATEGORY_LABELS`, `lib/menu-utils.ts`). The same `Category` value is stored on cart items — this pickup/shippable distinction is the recurring domain split threaded through cart, order form, and validation.
- Dates are `YYYY-MM-DD` TEXT columns. "Today" is always computed in Asia/Taipei (`getTaipeiToday()` / `isDateExpired()` in `lib/menu-utils.ts`) because Vercel runs in UTC — use these helpers instead of `new Date()` comparisons, on server and client alike.
- `getMenuData()` only reads inventory rows with `stock > 0` and `date >= today`.

### Images (Vercel Blob, `lib/site-images.ts`)

- Product and site images are public Vercel Blob URLs stored in the DB (`products.image_url`, `site_images.url`) and rendered with `next/image` (optimization enabled; `next.config.ts` `remotePatterns` allows `*.public.blob.vercel-storage.com`). Every upload gets a unique URL, so no version query strings are needed.
- `getSiteImageUrl(key)` reads the `site_images` table through `unstable_cache` tagged `"site-images"`; returns `""` if nothing was uploaded. The `contact` key is currently unused (contact page merged into `/brand`) but the admin can still set it.

### Order submission (`app/api/order/route.ts`, `lib/order/*`)

Single request, single DB transaction (`withTransaction`):
1. `lib/order/validation.ts` — zod schema (`orderBodySchema`) validates the request shape.
2. `lib/order/inventory.ts`'s `checkOrder(tx, items)` — resolves each `(name, flavor)` to a variant in one query; rejects removed items, **price mismatches** (client price is never trusted — DB price is used), and expired pickup dates; then locks the relevant `inventory` rows with `FOR UPDATE` and compares summed quantity per `(variantId, pickupDate)`. Failures return HTTP 409 `{ error: <title>, items: string[] }`; the cart shows `error` as the title.
3. `lib/order/repository.ts`'s `writeOrder(tx, ...)` — inserts `orders` (`RETURNING id`) + `order_items` and decrements stock, using DB prices for totals.

Client-side, `hooks/useOrderForm.ts` owns form state/validation and calls `lib/order/client.ts` (`isSocialAccountMissing` → `GET /api/social-validate`, which scrapes facebook.com/instagram.com — best-effort, treats timeouts/ambiguous responses as "skip, don't block"; then `postOrder`). The order body sends `form.socialPlatform` + `form.socialUsername`; `writeOrder` stores the profile URL.

### Social platforms (`lib/social.ts`)

`SOCIAL_PLATFORMS` is the single registry (label, profile URL, URL-extraction and username regexes) used by the order form validation, `SocialPlatformSelect`, `writeOrder` and `/api/social-validate`. Add a platform there (plus its icon in `SocialPlatformSelect`), not per call site.

### Cart state (`context/CartContext.tsx`)

- Cart identity key is `(name, flavor, pickupDate)` via `cartItemKey(line)`; `removeItem` / `updateQuantity` take that `CartLine` object (quantity ≤ 0 removes) — same product+flavor on a different pickup date is a distinct line item, not a quantity bump. Anything touching cart merging/dedup logic must preserve this.
- Persisted to `localStorage` (`taff_cart`); on load, items whose `pickupDate` is already in the past are silently dropped.

### Cache invalidation contract

`POST /api/revalidate` (Bearer-style `Authorization` header checked against `ADMIN_SECRET_TOKEN`) accepts only the tags `"menu"` and `"site-images"` and calls `revalidateTag(tag, { expire: 0 })` (immediate expiry — `"max"` would serve stale data once). This is the only invalidation path — there is no time-based revalidation. The admin backend calls it after product/variant/inventory mutations (`menu`) and site-image changes (`site-images`).

### Routing & app shell

`/` home, `/menu`, `/brand` (關於塔芙 — merged brand story + contact info), `/cart` — each page under `app/` is a thin wrapper that renders the corresponding component from `components/{home,brand,menu,cart}/` (cart renders inline in `app/cart/page.tsx`). There is no `/contact` route anymore; the former contact page's content lives on `/brand`.

Navigation is rendered by two components in `app/layout.tsx`, switching at the `md` breakpoint:
- `components/Navbar.tsx` — one sticky `top-0` block containing the mobile top bar (h-14, brand identity only) and the desktop nav (links from `NAV_ITEMS` in `constants/nav.ts`, minus `/cart`, + cart icon with `CartBadge`).
- `components/MobileTabBar.tsx` — fixed bottom tab bar (`md:hidden`, h-16 + `env(safe-area-inset-bottom)`), tabs from the same `NAV_ITEMS` (首頁/季節嚴選/購物車/品牌故事).

Bottom-bar geometry is a contract shared across files: the layout wraps children in `pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0`, the cart submit bar sticks at `bottom-[calc(64px+env(safe-area-inset-bottom))]`, and the mobile menu category pills stick at `top-14` (below the h-14 header). Change one and you must change them together. Avoid `min-h-screen` on page `<main>`s — combined with the header/tab-bar space it makes even empty pages scroll.

Menu UI is split into `Desktop`/`Mobile` variant components rather than one responsive component (`components/menu/MenuDesktop.tsx` / `MenuMobile.tsx`, switched at `md` in `app/menu/page.tsx`); home and brand instead switch layouts internally at `lg`.

### Add-to-cart UI (shared)

The order-selection flow (pick flavor → pick pickup date → add) lives in `hooks/useMenuItemSelection.ts` and is rendered by shared shells: `components/menu/AddToCartSheet.tsx` (mobile bottom sheet, swipe-to-close) and `AddToCartDialog.tsx` (desktop centered modal), both wrapping `AddToCartContent` (`AddToCartModal.tsx`, which also renders the confirm button). Shared primitives: `components/CoverImage.tsx` (fill image with optional placeholder) and `components/Pill.tsx` (category / delivery toggles). The menu pages and the home 本週推薦 section (`components/home/FeaturedSection.tsx`) all reuse these — change the flow there, not per-page.

### Design system

Visual tokens (palette, fonts, `--radius-soft`, `--spacing-page`) are defined in `app/globals.css` `@theme` and documented in `DESIGN.md` (kept in sync with the implementation — update it when tokens or component conventions change). Icons are hairline (strokeWidth ~1.2–1.6); borders use `ghost-line` instead of shadows (the desktop add-to-cart dialog is the one sanctioned shadow).

### Deployment

Deploys to Vercel. `vercel.json` pins functions to `sin1` (Singapore) — keep the Neon database in the same region. Home, `/brand` and `/menu` are `force-dynamic` (home and menu show live inventory; keeping `/brand` dynamic means builds don't need DB access), while product/site-image data is tag-cached.
