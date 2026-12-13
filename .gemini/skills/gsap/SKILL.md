---
name: gsap
description: "Professional GreenSock Animation Platform (GSAP) skill: timeline sequencing, ScrollTrigger scrub/pinning, text reveal effects, Flip plugin, and React/Vue lifecycle integration."
category: animation
risk: safe
source_repo: greensock/gsap-skills
tags: [gsap, animation, greensock, scrolltrigger, motion, web-animation, timeline]
license: MIT
---

# GSAP (GreenSock Animation Platform)

Official best practices and patterns for building fluid, hardware-accelerated animations using GSAP, ScrollTrigger, and React/Vue framework wrappers.

---

## 1. Core Principles & Transforms

* **GPU Transforms Over Layout Properties:** Animate `x`, `y`, `scale`, `rotation`, and `autoAlpha` instead of `left`, `top`, `width`, `height`, or `opacity`. This avoids layout recalculation and paint cycles.
* **`autoAlpha` Pattern:** Use `autoAlpha: 0` / `autoAlpha: 1` instead of `opacity`. GSAP automatically sets `visibility: hidden` when alpha hits 0, preventing ghost clicks and screen-reader interference.

---

## 2. Timelines & Sequencing

Avoid chaining multiple standalone `gsap.to()` calls with fragile delays. Always sequence with `gsap.timeline()`:

```typescript
import gsap from 'gsap';

const tl = gsap.timeline({
  defaults: {
    duration: 0.8,
    ease: 'power3.out',
  },
});

tl.from('.hero-headline', { y: 60, autoAlpha: 0 })
  .from('.hero-subtext', { y: 30, autoAlpha: 0 }, '-=0.4') // overlap by 0.4s
  .from('.hero-cta', { scale: 0.9, autoAlpha: 0, ease: 'back.out(1.7)' }, '<0.2');
```

---

## 3. ScrollTrigger (Pinning & Scrubbing)

Always register plugins before use:

```typescript
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Scrubbed timeline pinned to section
gsap.to('.progress-bar', {
  scaleX: 1,
  ease: 'none',
  scrollTrigger: {
    trigger: '#pinned-section',
    start: 'top top',
    end: '+=1500',
    pin: true,
    scrub: 1, // 1 second smoothing
    anticipatePin: 1,
  },
});
```

---

## 4. React / Next.js Integration (`useGSAP`)

Avoid native `useEffect` which can cause memory leaks and double-firing in StrictMode. Use the official `@gsap/react` hook:

```tsx
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

export function AnimatedCard() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Scoped automatically to containerRef
    gsap.from('.card-item', {
      y: 40,
      autoAlpha: 0,
      stagger: 0.1,
      duration: 0.6,
      ease: 'power2.out',
    });
  }, { scope: containerRef });

  return (
    <div ref={containerRef}>
      <div className="card-item">Item 1</div>
      <div className="card-item">Item 2</div>
    </div>
  );
}
```

---

## 5. Responsive Motion & Accessibility

* **`gsap.matchMedia()`:** Build media queries directly into GSAP so animations reconfigure or disable on mobile viewports:
```typescript
const mm = gsap.matchMedia();

mm.add("(min-width: 800px)", () => {
  // Desktop animations with heavy scrub & pinning
  gsap.to(".floating-graphic", { x: 200, scrollTrigger: { ... } });
});

mm.add("(prefers-reduced-motion: reduce)", () => {
  // Instant transitions for accessibility
  gsap.set("*", { duration: 0 });
});
```
