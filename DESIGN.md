# Design System & Visual Contract: Halle Cafés Guide

> **Surface Mode**: Operate (Interactive Discovery PWA)  
> **Brand Identity**: Authentic specialty coffee curator guide for Halle (Saale)  
> **Aesthetic Archetype**: Modern Technical & Editorial Notebook (Linear / Catppuccin Mocha)

---

## 1. Typography Ladder

| Role | Face | Weight | Size / Clamp | Tracking | Feature Settings |
|---|---|---|---|---|---|
| **Display / Title** | Bricolage Grotesque | 700..800 | `clamp(1.75rem, 4vw, 2.75rem)` | `-0.025em` | `opsz 36` |
| **Section H2** | Bricolage Grotesque | 700 | `1.4rem` (`22px`) | `-0.02em` | `opsz 24` |
| **Card Heading** | Bricolage Grotesque | 600 | `1.15rem` (`18px`) | `-0.015em` | `opsz 18` |
| **Body & UI** | Inter | 400..500 | `0.95rem` (`15px`) | `-0.011em` | `cv02, cv03, cv04, cv11` |
| **Meta & Pills** | Inter | 600 | `0.78rem` (`12.5px`) | `+0.01em` | uppercase / micro |
| **Metrics & Hours**| JetBrains Mono | 500..600 | `0.85rem` (`13.5px`) | `0` | `tabular-nums` |

---

## 2. Color Tokens (Catppuccin Mocha)

```css
:root {
  /* Surfaces & Elevation */
  --bg-base: #1e1e2e;          /* Base canvas */
  --bg-mantle: #181825;        /* Modals & bottom nav */
  --bg-crust: #11111b;         /* Deepest sunken panels */
  --bg-surface0: #313244;      /* Interactive cards */
  --bg-surface1: #45475a;      /* Hover states */

  /* Borders & Specular Edges */
  --border-subtle: #313244;    /* Default card edge */
  --border-strong: #585b70;    /* Active card edge */
  --border-specular: rgba(255, 255, 255, 0.07);

  /* Content & Ink */
  --text-primary: #cdd6f4;     /* Crisp titles & primary text */
  --text-secondary: #a6adc8;   /* Editorial copy & descriptions */
  --text-muted: #6c7086;       /* Subtext, addresses, meta */

  /* Semantic Accents */
  --accent-mauve: #cba6f7;     /* Primary brand accent */
  --accent-peach: #fab387;     /* Warm bakery & specialty badge */
  --accent-emerald: #a6e3a1;   /* Open now / visited badge */
  --accent-sky: #89b4fa;       /* Distance & map navigation */
  --accent-amber: #f9e2af;     /* Star ratings */
  --accent-rose: #f38ba8;      /* Closed / danger status */
}
```

---

## 3. Strict Negative Constraints (Zero Tolerance)

1. **ZERO EM-DASHES (Unicode U+2014)**:
   - Strictly forbidden in copy, titles, button labels, and descriptions.
   - Use commas, colons, or parentheses.
2. **ZERO AI META-JARGON**:
   - No robotic phrasing (*"recorded on OpenStreetMap"*, *"as an AI"*, *"database includes"*).
   - Use direct, opinionated curator notes (*"Third-wave roaster with sunny courtyard seating."*).
3. **ZERO MICRO-TEXT ($<11.5\text{px}$)**:
   - Absolute minimum 12px for badges; minimum 14px–15px for body notes.
4. **NO THICK COLORED SIDE BARS ON CARDS**:
   - Avoid `border-left: 4px solid var(--accent)` (telltale AI slop). Use clean 1px surrounding borders with subtle top highlight.
5. **NO OVER-SATURATED GLOW SHADOWS**:
   - Avoid wide, fuzzy zero-offset chromatic glows (`box-shadow: 0 0 20px var(--accent)`). Use subtle elevation (`0 4px 16px rgba(0,0,0,0.3)`).
6. **NO BOUNCY OVERSHOOT EASING**:
   - Avoid bouncy cubic-beziers. Use smooth physical deceleration (`cubic-bezier(0.16, 1, 0.3, 1)`).

---

## 4. Mobile Ergonomics

* **Touch Targets**: $\ge 44 \times 44\text{px}$ for all buttons, chips, selectors, and close toggles.
* **Header Height**: Never exceed 25% of viewport height on mobile.
* **Drawers & Navigation**: Docked to `bottom: calc(64px + env(safe-area-inset-bottom))`.
* **Zero Horizontal Overflow**: Guaranteed across 320px–390px viewports.
