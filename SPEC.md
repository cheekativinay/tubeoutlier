# SPEC.md — TubeOutlier

**TubeOutlier** is a ₹0-cost YouTube Outlier Finder & Mobile Feed Thumbnail Tester built for creators to benchmark packaging in realistic YouTube feeds and spot breakout videos in any niche.

---

## 1. Tech Stack & Deployment
- **Framework:** Next.js App Router + TypeScript
- **Styling & Icons:** Tailwind CSS + `lucide-react`
- **Validation:** `zod`
- **External Paid APIs:** None (₹0)
- **Database:** None (`localStorage` only for watchlist, tester state, and Pro unlock state)
- **Deploy Target:** Vercel Hobby Free

---

## 2. Tool 1 — Thumbnail Feed Tester (100% Client-Side, 0 API Cost)

### Inputs
- **Thumbnail A** (required upload / dropzone / sample) + optional **Thumbnail B** (A/B comparison toggle)
- **Title** (live character counter)
- **Channel Name**
- **Duration badge** (e.g., `12:48`)
- **Optional Channel Avatar** (upload or initials fallback)

### Authentic Light & Dark Feed Previews
1. **Mobile Home Feed (`390px`):** Full-width 16:9 thumbnail, 2-line title clamp, avatar + channel/views/age metadata row.
2. **Desktop 3-Column Home Grid:** Realistic YouTube desktop grid card proportions and spacing.
3. **Suggested Sidebar (`168x94px`):** Compact horizontal watch-next card with tight title truncation.

### Diagnostics & Export
- **Blur / Squint Slider:** `0px`–`8px` CSS blur to test visual hierarchy and focal contrast.
- **Grayscale Toggle:** Desaturate thumbnails to verify value contrast without color crutches.
- **Timestamp Safe-Zone Overlay:** Highlight the bottom-right duration badge occlusion zone so creators don't place key text/faces underneath it.
- **Title Truncation Meter:**
  - `<= 55` chars: Green (safe across mobile & desktop)
  - `56–70` chars: Amber (risk of truncation on mobile/sidebar)
  - `> 70` chars: Red (truncated in most feeds)
- **Canvas PNG Export:** Render the active preview/comparison card to a downloadable PNG via HTML5 Canvas, with a subtle `TubeOutlier` watermark on the Free plan (removed on Pro). Use a strict allowlisted `/api/image-proxy` (`i.ytimg.com` and `yt3.ggpht.com` hostnames only) so competitor thumbnails from the Outlier Finder export cleanly without Canvas CORS tainting.

---

## 3. Tool 2 — Niche Outlier Finder (3-Unit YouTube Data API v3 Pipeline)

### API Route: `POST /api/outliers` (or `GET /api/outliers`)
- **Channel Input:** Support `@handle`, `UC...` channel IDs, and `youtube.com/@handle` or `youtube.com/channel/UC...` URLs (strictly 1 unit). Show a clear inline error for legacy `/c/` URLs asking for the `@handle` instead.
- **Strict 3-Unit Pipeline per Channel (NEVER use `search.list`):**
  1. `channels.list` (`1` unit) — resolve handle/channel ID/URL to `uploads` playlist ID & channel metadata.
  2. `playlistItems.list` (`1` unit, `maxResults=50`) — fetch latest 50 video IDs from `uploads` playlist.
  3. `videos.list` (`1` unit, batched up to 50 IDs) — fetch `statistics` (`viewCount`, `likeCount`, `commentCount`), `contentDetails` (`duration`), and `snippet` (`title`, `publishedAt`, `thumbnails`).
- **Caching & Rate Limiting:**
  - 6-hour in-memory cache per channel/request key.
  - Per-IP rate limit to protect quota.
  - Automatic realistic **Demo Mode** when `YOUTUBE_API_KEY` is unset (clearly badged in UI).
- **Format & Outlier Math (`src/lib/`):**
  - **Format Classification:** `<= 60` seconds = `Short`; `> 60` seconds = `Long-form`.
  - **Separate Medians:** Compute `Channel Median Views` separately per format (Long-form videos compared against Long-form median; Shorts compared against Shorts median; `All` view uses each video's respective format median) so Shorts never skew Long-form scores.
  - Compute `Outlier Score = videoViews / channelMedianViews` (guarded against `0`).

### Filtering, Sorting & Feed Tester Bridge
- **Filters:**
  - Format: `Long-form` / `Shorts` / `All`
  - Min Outlier: `2x` / `5x` / `10x`
  - Timeframe: `30d` / `90d` / `1y` / `All`
  - Sort: Outlier Score, Views, Newest
- **Bridge Action:** Every outlier card has a **"Test My Thumbnail Next to This"** button that injects that outlier video's thumbnail, title, channel, duration, and views directly into the **Thumbnail Feed Tester** as a live competitor neighbor.

---

## 4. Tool 3 — ₹0 Monetization (Free vs. Pro)

| Feature | Free | Pro (`₹299/mo` or `$9/mo` or `$19` one-time) |
| :--- | :--- | :--- |
| **Thumbnail Feed Tester** | Unlimited | Unlimited |
| **Canvas PNG Export** | With subtle watermark | Watermark-free |
| **Outlier Scan Channels** | Up to 3 channels per scan | Up to 25 saved watchlist channels |
| **CSV Export** | Locked | Full CSV export |

### Unlock Flow
- Configurable **Razorpay** / **Lemon Squeezy** payment links (via env vars).
- Server-verified or env-configured **access code** unlock flow, with Pro status persisted in `localStorage` (guarded in `try/catch`).
