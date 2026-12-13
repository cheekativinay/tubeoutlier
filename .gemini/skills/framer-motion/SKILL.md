---
name: framer-motion
description: "Declarative React animation using Motion (formerly Framer Motion): layoutId morphing, AnimatePresence transitions, spring physics, drag gestures, and scroll progress."
category: animation
risk: safe
source_repo: motiondivision/motion
tags: [framer-motion, motion, react, animation, gestures, layout-animation, spring-physics]
license: MIT
---

# Motion (Framer Motion) Engineering Guide

The definitive guide for building declarative, physics-based, responsive animations in React using `motion/react` (formerly Framer Motion).

---

## 1. Core Principles & Modern Import

Always use the modern `motion/react` package rather than the legacy `framer-motion` where supported:

```tsx
import { motion, AnimatePresence } from 'motion/react';
```

---

## 2. Shared Layout Morphing (`layoutId`)

Shared element transitions allow smooth morphing between distinct components (e.g., list item to expanded modal, tab pills):

```tsx
import { useState } from 'react';
import { motion } from 'motion/react';

const tabs = ['Overview', 'Analytics', 'Settings'];

export function TabNav() {
  const [active, setActive] = useState(tabs[0]);

  return (
    <nav className="flex gap-2 p-1 bg-neutral-900 rounded-xl">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActive(tab)}
          className="relative px-4 py-2 text-sm text-white"
        >
          {active === tab && (
            <motion.div
              layoutId="active-pill"
              className="absolute inset-0 bg-white/10 rounded-lg -z-10"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            />
          )}
          {tab}
        </button>
      ))}
    </nav>
  );
}
```

---

## 3. Exit Animations (`AnimatePresence`)

Always wrap conditionally rendered elements with `AnimatePresence` and assign explicit unique `key` props:

```tsx
<AnimatePresence mode="wait">
  {isOpen && (
    <motion.div
      key="modal-content"
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="modal-box"
    >
      <h2>Modal Title</h2>
    </motion.div>
  )}
</AnimatePresence>
```

---

## 4. Gestures & Spring Physics

Never use stiff linear animations for user touch/hover. Use calibrated spring physics:

```tsx
<motion.button
  whileHover={{ scale: 1.03 }}
  whileTap={{ scale: 0.97 }}
  drag="x"
  dragConstraints={{ left: -100, right: 100 }}
  dragElastic={0.2}
  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
  className="btn-interactive"
>
  Swipe or Click Me
</motion.button>
```

---

## 5. Performance Traps to Avoid

1. **Avoid Layout Animation Floods:** Do not place `layout` on dozens of children in a large list simultaneously. Only use `layout` on parent containers or focused items.
2. **GPU Acceleration:** Prefer animating `x`, `y`, `scale`, `rotate`, `opacity` which map directly to GPU compositing layers.
3. **Respect Reduced Motion:** Use the `useReducedMotion()` hook to disable spring momentum when the user prefers reduced motion.
