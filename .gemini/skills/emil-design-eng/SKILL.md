---
name: emil-design-eng
description: "Emil Kowalski's flagship design-engineering skill. Enforces micro-interactions, responsive tactile press states, custom cubic-bezier curves, origin-aware popovers, and invisible frontend polish."
category: frontend-design-engineering
risk: safe
source: https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng
source_repo: emilkowalski/skills
tags: [emil-kowalski, design-engineering, micro-interactions, animations, polish, linear-style, vercel-style]
license: MIT
---

# Emil Kowalski's Design Engineering Principles

Crafted from Emil Kowalski's work at Linear and Vercel (author of Sonner and Animations on the Web). This skill directs coding agents on the invisible, subtle details that elevate software from "functional" to world-class.

---

## 1. When & How to Animate (The 300ms Rule)

* **Duration Ceiling:** UI feedback animations must strictly complete between **150ms and 250ms**. Anything over 300ms feels sluggish and frustrates users.
* **Asymmetric Transitions:**
  - **Enter:** Fast ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)` or spring). Elements should snap into view decisively.
  - **Exit:** Quick ease-in curve (`cubic-bezier(0.7, 0, 0.84, 0)`). Departing elements must get out of the user's way immediately (~100ms–150ms).
* **Never Scale from 0:** Starting scaling animations from `scale(0)` looks cartoonish. Animate modals, popovers, and dropdowns from **`scale(0.95)` to `scale(1)`**.

---

## 2. Component Craft & Micro-Interactions

### A. Tactile Press States
Buttons and interactive pills must give physical feedback:
* `active:scale-[0.98]` or `active:scale-[0.97]` on click/press.
* Transition duration on press: **`75ms–100ms`** (instant response to user input).
* Transition duration on release: **`150ms–200ms`** (smooth spring rebound).

### B. Origin-Aware Popovers & Menus
* Set `transform-origin` to match the trigger trigger alignment:
  - If a dropdown opens downward from the top-right trigger, its origin must be `top right` (`transform-origin: top right`).
  - Never animate a dropdown from its geometrical center when it is anchored to a corner.

### C. Masking Transitions with Blur
* When morphing or cross-fading content with different layouts, add a micro blur (`blur(4px)` down to `blur(0)`) during the mid-transition phase to mask structural imperfection.

### D. CSS `@starting-style` for Native Entry
Prefer native modern CSS for enter animations without pulling in heavy JavaScript runtimes:
```css
.popover {
  opacity: 1;
  transform: scale(1);
  transition: opacity 180ms cubic-bezier(0.16, 1, 0.3, 1),
              transform 180ms cubic-bezier(0.16, 1, 0.3, 1);

  @starting-style {
    opacity: 0;
    transform: scale(0.96);
  }
}
```

---

## 3. Interruptibility & Performance

* **CSS Transitions over Keyframes:** Keyframe animations (`@keyframes`) cannot be cleanly interrupted when a user clicks mid-flight. Use CSS transitions or spring physics (Framer Motion / Motion) so state changes blend smoothly.
* **Composite Only:** Animate only `transform` and `opacity`. Never animate `margin`, `padding`, `width`, `height`, or `top`/`left`.
* **Respect Reduced Motion:**
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```
