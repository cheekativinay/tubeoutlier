---
name: frontend-design
description: "Anthropic's official frontend design skill. Enforces deliberate visual direction, aesthetic points of view, custom design tokens, and spatial composition before writing code."
category: frontend-architecture
risk: safe
source: https://github.com/anthropics/skills/tree/main/skills/frontend-design
source_repo: anthropics/skills
tags: [frontend-design, anthropic, aesthetics, design-tokens, typography, spatial-composition]
license: MIT
---

# Frontend Design (Anthropic Design Protocol)

An opinionated design direction protocol to ensure interfaces built by AI agents possess authentic aesthetic character, visual restraint, and production-grade frontend architecture.

---

## 1. Grounding in the Subject Matter

Before writing any HTML, Tailwind, or CSS:
1. **Identify the Core Subject:** What is the actual domain? (e.g., medical diagnostics, creative studio, developer tooling, financial trading).
2. **Derive the Visual Metaphor:** Avoid generic tech templates. A developer tool should feel precise, compact, and keyboard-driven; a luxury portfolio should feel spacious, cinematic, and weightless.
3. **Tone & Restraint:** High design is defined by what you choose **not** to include. Resist adding floating badges, decorative pills, and gradients unless they serve a structural purpose.

---

## 2. Token Architecture & Spatial Composition

### Color Token Discipline
Never scatter arbitrary Tailwind colors (`indigo-500`, `blue-600`, `purple-500`, `emerald-400`) randomly across a page. Formulate a 4–6 token palette:
* `background`: Primary canvas color.
* `surface`: Foreground container color.
* `accent`: The single signature chromatic color.
* `text-primary`: Primary reading contrast.
* `text-muted`: Secondary metadata contrast.
* `border`: Subtle structural boundary (use low opacity e.g. `border-white/10`).

### Spatial Composition (Breaking the Grid)
* **Asymmetry:** Balanced asymmetry creates dynamism. Pair a dense, informational sidebar with an airy, visual main canvas.
* **Negative Space as Luxury:** Ample white or dark space around focal elements signals premium craft. Give critical content breathing room.
* **Optical Sizing:** Large hero numbers, counters, or metrics should be displayed at dramatic scale (48px–96px) with tight tracking to anchor the page.

---

## 3. Interaction & Motion Rules

* **Physics over Durations:** Prefer spring physics (stiffness, damping) over arbitrary linear millisecond transitions.
* **Micro-Delight:** Add subtle pointer-following highlights, organic card tilts, or gentle text reveals to make the interface feel responsive to presence.
* **Respect User Preferences:** Always integrate `@media (prefers-reduced-motion)` fallbacks for all transitions and transforms.
