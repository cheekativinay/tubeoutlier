---
name: react-bits
description: "Interactive and animated React component library from reactbits.dev. Covers animated backgrounds (Aurora, Ballpit, Hyperspeed, Particles), text animations (SplitText, ShinyText, DecryptedText, BlurText), and kinetic UI blocks using Tailwind CSS, Framer Motion, and GSAP."
category: frontend-components
risk: safe
source: https://reactbits.dev
source_repo: DavidHDev/react-bits
tags: [react-bits, animated-components, text-animations, animated-backgrounds, tailwind, shadcn, motion]
license: MIT
---

# React Bits (`reactbits.dev`) Integration Guide

**React Bits** is an open-source animated and interactive React component library. It provides lightweight, high-craft UI components (text effects, backgrounds, interactive cards, micro-interactions) available in **TypeScript (TS)** or **JavaScript (JS)** styled with **Tailwind CSS (TW)** or **vanilla CSS**.

---

## 1. Quick Installation & CLI Drop-In

React Bits natively integrates with the `shadcn` registry architecture and `jsrepo`:

### Install via shadcn CLI
```bash
# Add a component using format: @react-bits/<ComponentName>-<Language>-<Styling>
npx shadcn@latest add @react-bits/SplitText-TS-TW
npx shadcn@latest add @react-bits/DecryptedText-TS-TW
npx shadcn@latest add @react-bits/Aurora-TS-TW
```

### Permanent Project Configuration (`components.json`)
Add the React Bits registry directly into your project's `components.json`:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "registries": {
    "@react-bits": "https://reactbits.dev/r/{name}.json"
  }
}
```

---

## 2. Core Component Catalog & Best Practices

### A. Kinetic Text Effects
* **`SplitText`:** Character, word, or line-level stagger animations using Framer Motion/GSAP.
* **`DecryptedText`:** Cyberpunk/matrix style character-cycling decryption effect on hover or scroll view.
* **`ShinyText`:** Sweeping metallic gradient sheen over headings to draw attention without obnoxious movement.
* **`BlurText`:** Smooth gaussian-blur to focus letter reveal.

### B. Animated Backgrounds & Canvases
* **`Aurora`:** Ambient multi-colored fluid gradient waves with soft hardware-accelerated blur.
* **`Ballpit`:** 3D physics-driven bouncing spheres interacting with mouse/pointer movement (Matter.js / Three.js).
* **`Hyperspeed`:** High-speed particle light trails simulating warp speed or traffic long-exposure.
* **`Particles` / `Starfield`:** Lightweight, GPU-rendered interactive starfields.

### C. Interactive Cards & Elements
* **`TiltedCard`:** 3D perspective tilt reacting to mouse position with dynamic glare highlights.
* **`SpotlightCard`:** Ambient flashlight gradient following cursor movement inside card boundaries.
* **`ElasticSlider`:** Organic physics-driven range sliders with tactile spring rebound.

---

## 3. Implementation Pattern: `SpotlightCard`

```tsx
import React, { useRef, useState } from 'react';

interface SpotlightCardProps extends React.PropsWithChildren {
  className?: string;
  spotlightColor?: string;
}

export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.08)',
}: SpotlightCardProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 p-6 ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 40%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
```

---

## 4. Performance Guidelines

* **WebGL Canvases:** Always pause rendering loops when background components scroll out of the viewport using `IntersectionObserver`.
* **Zero Layout Thrashing:** Use `transform: translate3d()` and CSS variables for cursor tracking to avoid triggering browser reflows.
