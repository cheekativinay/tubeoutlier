# AGENTS.md — TubeOutlier Engineering, Product & Security Constitution

Every contributor and AI agent working on **TubeOutlier** must uphold **Linear / Vercel / Stripe** standards across all **10 pillars** below.

---

## Pillar 1 — Design & Color System (`frontend-design` + `emil-design-eng`)
- **Matte Studio Chrome:** Dark mode `#09090B` canvas / `#111114` surface; Light mode `#FAFAFA` canvas / `#FFFFFF` surface; crisp `1px` hairline borders; zero generic purple/cyan gradients, mesh blobs, or glassmorphism slop.
- **Pixel-Authentic YouTube Feed Simulation:** `#0F0F0F` dark / `#FFFFFF` light feed surface, exact `16:9` aspect ratio, `12px` desktop / `0px` mobile thumbnail border radius, authentic timestamp pill, and 2-line title clamp.
- **Responsive Parity:** Flawless at `390px` mobile and `1440px` desktop in both Light and Dark modes with zero horizontal overflow.

## Pillar 2 — Tactile Motion (`framer-motion`)
- Use `motion/react` (`framer-motion`) wrapped in `<MotionConfig reducedMotion="user">`.
- **Spring Physics:** Sliding tabs/pills via `layoutId` (`type: "spring", stiffness: 400, damping: 30`), subtle tactile active press (`scale: 0.98`), and fast `150ms–250ms` transitions.
- **Zero Layout Shift:** Smooth skeleton shimmers with matched dimensions and `CLS = 0`. Respect `@media (prefers-reduced-motion: reduce)`.

## Pillar 3 — User Psychology & Cognitive Load
- **3-Second "Aha!" Moment:** Zero-friction pre-loaded live workspace on first visit.
- **Hick's Law:** One clear primary CTA per view; progressive disclosure for secondary controls.
- **Loss-Aversion Diagnostics:** Explicit mobile cutoff warnings and bottom-right timestamp safe-zone alerts.
- **Curiosity-Gap Pro Framing:** Clear value-driven Pro unlock triggers (watermark-free PNGs, 25 watchlist channels, CSV export) without dark patterns.

## Pillar 4 — Product Microcopy & Trust
- Crisp, human, benefit-driven copy everywhere—never robotic error codes, AI buzzwords, or raw stack traces.
- Surface explicit local-first privacy reassurance: **"Unpublished thumbnails never leave your device."**
- Never use `alert()`, `confirm()`, or `prompt()`.

## Pillar 5 — Edge-Case & Resilience Engineering
- Gracefully handle oversized/invalid image files, ultra-long or non-English/emoji titles, missing avatars, API timeouts (`AbortController`), `403`/`429` quota/rate-limit errors, and corrupted `localStorage`.
- Guard every `localStorage` read/write/remove call in `try/catch` and every division against `0`.
- Implement explicit **Idle**, **Loading**, **Empty**, and **Error** states on every async/interactive flow.

## Pillar 6 — Performance & Core Web Vitals
- Zero memory leaks: always call `URL.revokeObjectURL` for temporary blob/object URLs.
- Debounced text/storage persistence, minimal client JS, optimized rendering, targeting **95+ Lighthouse** across Performance, Accessibility, and SEO.

## Pillar 7 — Accessibility (`impeccable` + `web-design-guidelines`)
- Full keyboard navigation (`Esc` to close modals/drawers, `Enter`/`Space` activation, logical `Tab` order).
- Visible high-contrast `:focus-visible` rings on every interactive control.
- Minimum `44×44px` touch hit areas on mobile (`36×36px` desktop), WCAG 2.2 AA contrast (`>= 4.5:1`), semantic landmarks (`header`, `nav`, `main`, `aside`), and descriptive `aria-label`s.

## Pillar 8 — Technical SEO & Viral Sharing
- Production `Metadata` in `layout.tsx`, dynamic/static OpenGraph & Twitter social card image (`opengraph-image`), semantic heading hierarchy (`h1` -> `h2` -> `h3`), `robots.txt` (`robots.ts`), and `sitemap.xml` (`sitemap.ts`).

## Pillar 9 — Production Security (`backend-security-coder` + `api-security-best-practices`)
- **Strict TypeScript & Boundaries:** Zero `any`, zero `@ts-ignore`; pure domain logic in `src/lib/`, thin validated HTTP handlers in `src/app/api/`.
- **Server-Only Secrets:** `YOUTUBE_API_KEY`, `PRO_ACCESS_CODE`, and `PRO_COOKIE_SECRET` strictly server-side (`process.env`, never `NEXT_PUBLIC_`).
- **Signed HttpOnly Pro Cookie:** `POST /api/unlock` verifies the access code using `crypto.timingSafeEqual` and issues an `HttpOnly`, `SameSite=Lax`, `Secure` (in prod) HMAC-signed cookie (`GET /api/unlock` verifies current session).
- **Strict Input & SSRF Guards:** `zod` validation on all inputs/outputs; strict `@handle` / `UC...` channel validation; `/api/image-proxy` strictly allowlisted to `i.ytimg.com` and `yt3.ggpht.com` hostnames only.
- **Abuse & Injection Defense:** Per-IP rate limiting, strict CSP & HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`, CSV formula-injection sanitization (`=`, `+`, `-`, `@`, `\t`, `\r` prefix escaping), and zero `dangerouslySetInnerHTML`.

## Pillar 10 — Automated Verification & Definition of Done
Every phase must pass ALL gates before being marked complete:
1. Unit tests passing for `src/lib/` pure math, parsers, and security/sanitizer helpers (including `src/lib/youtube.ts` in Phase 2).
2. `npx tsc --noEmit` (0 errors).
3. `npm run lint` (0 errors).
4. `npm run build` (0 errors).
5. Live `/browser` QA at `390px` mobile and `1440px` desktop (Light & Dark modes) with **zero console errors** and **zero failed network requests**.
