---
name: impeccable
description: "Paul Bakaus's Impeccable frontend design skill. Provides a rich design vocabulary, generates DESIGN.md and PRODUCT.md design system steering files, audits interfaces, and eradicates AI slop."
category: design-system
risk: safe
source: https://impeccable.style
source_repo: pbakaus/impeccable
tags: [impeccable, design-system, design-md, anti-slop, design-vocabulary, critique]
license: MIT
---

# Impeccable Frontend Design System (Paul Bakaus)

**Impeccable** is a frontend design vocabulary and steering engine for AI coding agents. It prevents generic, low-effort "AI slop" by anchoring every project to explicit design constraints recorded in `DESIGN.md` and `PRODUCT.md`.

---

## 1. The Anti-Slop Manifesto

AI coding tools naturally default to predictable design tropes when unguided:
* ❌ Overusing default fonts (`Inter` for everything).
* ❌ Cliché purple-to-blue gradient blobs.
* ❌ Nested cards inside cards with redundant 1px gray borders.
* ❌ Generic floating hero sections with centered, uninspired CTA buttons.
* ❌ Placeholder copy and invented testimonials.

**Impeccable replaces these tropes with deliberate, project-specific character:**
* ✅ **Distinct Typographic Voice:** Purposeful pairing (e.g., expressive display serif or technical monospace paired with geometric sans).
* ✅ **Palette Discipline:** Restricting primary identity to 3–5 deliberate color tokens.
* ✅ **Contextual Elevation:** Layering surfaces through luminance differences, directional light, and spatial depth rather than nested boxes.

---

## 2. Steering Files: `DESIGN.md` & `PRODUCT.md`

Every repository should maintain a persistent `DESIGN.md` file at the root:

```markdown
# Design System & Visual Identity

## 1. Aesthetic Direction
- Personality: [e.g., High-frequency fintech terminal, Tactile analog minimalism, Studio luxury]
- Density: [Compact / Balanced / Generous]

## 2. Color Palette & Tokens
- Canvas Base: `#090A0F`
- Card Surface: `#12141D` (1px highlight: `rgba(255,255,255,0.06)`)
- Primary Accent: `#3B82F6` (Electric Cobalt)
- Semantic Text: Primary `#F8FAFC`, Muted `#94A3B8`, Subtle `#475569`

## 3. Typography Hierarchy
- Display / Headings: `Geist` or `Cabinet Grotesk` (Tracking: `-0.02em`)
- Body / Microcopy: `Geist Mono` or `Plus Jakarta Sans`

## 4. Interaction Principles
- Motion: Physics-based spring curves (damping 25, stiffness 300).
- Micro-interactions: Active state compression (scale 0.98), subtle border glow on hover.
```

---

## 3. The Impeccable Critique Engine

When evaluating or generating an interface, follow the 4-phase audit:

1. **Hierarchy:** Does the eye immediately know what to read and click first? Is there a clear focal anchor?
2. **Restraint:** Are there elements that can be deleted? Does every border, badge, and icon justify its existence?
3. **Execution Craft:** Are spacings mathematically rhythm-aligned (multiples of 4/8)? Are numbers tabular? Are corners optically consistent?
4. **Delight:** Does the interaction provide tangible tactile feedback that rewards user actions?
