# TubeOutlier

₹0-cost **YouTube Feed Thumbnail Tester** and **Niche Outlier Finder** built with Next.js App Router, TypeScript, Tailwind CSS, `framer-motion`, and `zod`.

- **Thumbnail Feed Tester (`/`):** 100% client-side previewer for **Mobile Feed (`390px`)**, **Desktop Home Grid**, and **Suggested Sidebar (`168×94px`)** in Light & Dark mode, with A/B variant compare, Blur/Squint (`0–8px`), Grayscale, Timestamp Safe-Zone overlay, Title truncation meter, and 2× Retina Canvas PNG export. Unpublished thumbnails never leave the user's device.
- **Niche Outlier Finder (`/outliers`):** Strict **3-unit** YouTube Data API v3 pipeline (`channels.list` -> `playlistItems.list` max 50 -> `videos.list` batched 50 IDs, zero `search.list`), separate Long-form (`>60s`) and Shorts (`<=60s`) Channel Median Views, 6-hour in-memory cache, automatic Demo Mode when `YOUTUBE_API_KEY` is unset, formula-safe CSV export, and one-click **"Test My Thumbnail Next to This"** injection into the Feed Tester via SSRF-allowlisted `/api/image-proxy`.
- **₹0 Monetization:** Free (`3` watchlist channels, watermarked PNGs) vs Pro (`25` saved watchlist channels, watermark-free PNGs, CSV export) backed by Razorpay / Lemon Squeezy links and server-verified HttpOnly signed cookies (`/api/unlock`).

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Verify quality gates locally:

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

---

## Vercel Environment Variables

Configure these variables in **Vercel Project Settings -> Environment Variables**:

| Variable | Visibility | Required | Description |
| :--- | :--- | :--- | :--- |
| `YOUTUBE_API_KEY` | Secret (Server-only) | Optional | YouTube Data API v3 key. When omitted, `/api/outliers` serves Demo Mode data automatically. |
| `PRO_ACCESS_CODE` | Secret (Server-only) | Required for Pro unlock | Server-verified Pro unlock passphrase checked via `crypto.timingSafeEqual`. |
| `PRO_COOKIE_SECRET` | Secret (Server-only) | Recommended | 32+ byte random HMAC secret used to sign the `tubeoutlier_pro` HttpOnly cookie. |
| `NEXT_PUBLIC_SITE_URL` | Config (Public) | Recommended | Canonical production URL (e.g., `https://tubeoutlier.com`) for OpenGraph, `robots.txt`, and `sitemap.xml`. |
| `NEXT_PUBLIC_RAZORPAY_URL` | Config (Public) | Optional | Razorpay checkout URL shown in the Upgrade modal. |
| `NEXT_PUBLIC_LEMON_URL` | Config (Public) | Optional | Lemon Squeezy checkout URL shown in the Upgrade modal. |
