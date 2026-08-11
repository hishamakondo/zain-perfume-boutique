# Zain Perfume — The Art of Invisible Luxury

A premium single-page e-commerce boutique for **Zain Perfume**: highly
concentrated oil attars and master-blended sprays crafted from genuine
Cambodian Oud, Taif Rose and Persian saffron.

> Black & gold luxury theme · full shopping flow · AI-style Scent Quiz ·
> accounts, wishlists, reviews and order tracking — all running **100% in the
> browser** (no backend required).

## What's inside

| Feature | Where | Notes |
|---|---|---|
| Hero + collections + best sellers | `src/App.tsx` (home view) | SVG bottle renders, no external images |
| Shop catalog with search & filters | `src/App.tsx` (shop view) | Collection / gender / lasting filters |
| Product cards with size compare | `src/components/ProductCard.tsx` | 5 bottle sizes per fragrance |
| Cart, checkout, coupons, tracking | `src/App.tsx` | COD / Online, ZAIN15, WELCOME50 codes |
| Scent quiz advisor | `src/components/InteractiveScentQuiz.tsx` | 6-step quiz with heuristic matching |
| Accounts & loyalty | `src/components/AccountPanel.tsx` | Login `admin`, register, points |
| Reviews with photo upload | `src/components/ReviewsSection.tsx` | localStorage persisted |
| Client-side API layer | `src/lib/localApi.ts` | Replaces the old Express backend |
| SVG perfume bottle art | `src/components/PerfumeBottle.tsx` | 8 distinct bottle styles |

## Run locally

```bash
npm install
npm run dev        # → http://localhost:5173
```

## Production build

```bash
npm run build      # outputs static site to dist/
npm run preview    # serve the build locally
```

The `dist/` folder is fully static (HTML/CSS/JS) and can be hosted on any
static host or the function-compute `nginx` environment (`nginx.conf` is
included at the project root).

## How the app works without a backend

The original AI Studio build called an Express server (`server.ts`). This
version ships a **fetch shim** installed in `src/main.tsx`:

- `src/lib/localApi.ts` intercepts every `fetch("/api/...")` call and answers
  it in the browser.
- The catalog (8 fragrances) is embedded; users, orders and reviews persist in
  `localStorage` (key `zain_perfume_db_v1`).
- The Scent Quiz uses the same heuristic matching algorithm the server used as
  its Gemini fallback — no API key needed.

### Demo accounts

- `admin` — pre-seeded client with 350 loyalty points, wishlist and a shipped
  order (`ZP-84920` / `TRK-ZAIN-98273921`).
- Register any new username — receives 50 bonus loyalty points.

### Test coupon codes

- `WELCOME50` — 50% off (vault promo)
- `ZAIN15` / `ZAINGOLD` — 15% off

## Customization guide

| What to change | File |
|---|---|
| Product catalog (names, notes, prices) | `src/lib/localApi.ts` → `perfumeCatalog` |
| Coupon codes & discount % | `src/App.tsx` → `handleApplyCoupon` |
| Shipping regions & costs | `src/App.tsx` → `shippingCost` |
| Brand colors | Perfume-house palette: ivory page `#FBF6EF`, espresso fixtures `#241C18`, rose gold `#B76E79`, blush `#E8B4A6`, champagne `#C97B76` (defined in `src/index.css` `@theme`; amber scale is remapped to rose tones) |
| Fonts | `index.html` (Google Fonts) + `src/index.css` `@theme` |
| Contact / WhatsApp / Facebook links | `src/App.tsx` → `handleWhatsAppChat`, `handleFacebookPage` |
| Demo data (admin user, reviews, order) | `src/lib/localApi.ts` → `defaultDB` |
| Nginx serving rules | `nginx.conf` (SPA fallback + asset caching) |

## Deployment

1. `npm run build`
2. Ship the **contents** of `dist/` together with `nginx.conf` at the zip root.
3. Deploy to the function-compute `nginx` environment (managed by AutoClaw
   Main); a human clicks **Publish** to promote the preview to the stable URL.

### Firebase Hosting (live)

This project is also deployed to Firebase Hosting:

- **Live URL:** https://zain-perfume-boutique.web.app
- **Project:** `zain-perfume-boutique` (console:
  https://console.firebase.google.com/project/zain-perfume-boutique/overview)

```bash
# From the project root (requires firebase login)
npx firebase-tools deploy --only hosting --project zain-perfume-boutique
```

`firebase.json` serves `dist/` with SPA rewrites, clean URLs, security
headers, and long-lived caching for hashed assets under `assets/**`
(`max-age=31536000, immutable`).
