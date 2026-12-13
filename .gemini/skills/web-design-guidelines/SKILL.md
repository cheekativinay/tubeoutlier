---
name: web-design-guidelines
description: "Vercel Labs Web Interface Guidelines audit skill. Reviews UI code line-by-line for accessibility, touch targets, layout shifts, form UX, error/empty states, and performance."
category: design-audit
risk: safe
source: https://github.com/vercel-labs/web-interface-guidelines
source_repo: vercel-labs/agent-skills
tags: [vercel, web-interface-guidelines, ui-audit, accessibility, ux-review, forms, performance]
license: MIT
---

# Web Design Guidelines (Vercel Web Interface Guidelines)

A systematic code audit and engineering standard derived from **Vercel's Web Interface Guidelines**. Use when reviewing, implementing, or critiquing frontend components, pages, and interactive workflows.

---

## 1. The Core Audit Dimensions

Every interface review must evaluate six critical axes with specific line-and-file citations:

### A. Touch & Pointer Targets
* **Minimum Hit Area:** Interactive elements (buttons, icons, menu items, tabs) must have a clickable area of at least **44x44px** on touch devices and **36x36px** on desktop.
* If the visual icon is 16px or 20px, expand the interactive hitbox using negative margin/padding or an invisible pseudo-element (`before:absolute before:-inset-2`).

### B. Required Component States (The 6-State Law)
Never ship an interactive component that only handles the default state. You must explicitly define:
1. **Default:** Baseline resting style.
2. **Hover:** Cursor affordance with immediate visual feedback (luminance shift or subtle border highlight).
3. **Active/Pressed:** Downward optical displacement or scale (`active:scale-[0.98]`).
4. **Focus-Visible:** Prominent, high-contrast focus rings (`focus-visible:ring-2 focus-visible:ring-offset-2`).
5. **Disabled:** Visual opacity reduction (`disabled:opacity-50 disabled:cursor-not-allowed`) and `aria-disabled="true"`.
6. **Loading/Pending:** Explicit feedback preventing double-submissions with disabled pointer events.

### C. Form UX & Input Validation
* **Inline Labels & Error Placement:** Errors must appear adjacent to the invalid input, accompanied by `aria-describedby` pointing to the error message ID.
* **Auto-Focus Restraint:** Never auto-focus inputs on mobile devices as it forces an unwanted virtual keyboard popup.
* **Tabular Numbers for Data:** Numbers in tables, currency, counters, or timers must use `font-variant-numeric: tabular-nums` to eliminate layout jitter.

### D. Layout Stability (Zero Cumulative Layout Shift)
* **Image & Media Aspect Ratios:** Always provide explicit `width` and `height` or CSS `aspect-ratio` on images, videos, and canvas elements to prevent layout jumps during load.
* **Skeleton Loaders:** Skeletons must match the exact dimensions and geometric flow of the final rendered content.

### E. Color Contrast & Legibility (WCAG 2.2 AA)
* Standard body text must achieve $\ge 4.5:1$ contrast against the immediate background.
* Large headings ($\ge 24\text{px}$) and primary graphical icons must achieve $\ge 3:1$ contrast.
* Never convey status (error, warning, success) through color alone—always pair with a recognizable icon or text descriptor.

---

## 2. Code Review Output Format

When auditing an interface, format findings clearly:

```markdown
### Web Design Guidelines Audit

| File & Line | Guideline | Issue | Recommended Fix |
| :--- | :--- | :--- | :--- |
| `components/Button.tsx:24` | Touch Target | Icon button is 24x24px without padding. | Add `p-2.5` to achieve minimum 44px hit area. |
| `app/login/page.tsx:58` | Form States | Submit button does not disable during pending fetch. | Bind `disabled={isPending}` with spinner. |
```
