# DESIGN.md — Mervin Shi Personal Site

> Field Notes for an AI explorer: technical lab precision, photography warmth, and a restrained interactive hero.
> Inspired by the `awesome-design-md` method: define atmosphere, tokens, component states, layout rules, and guardrails in one readable document.

---

## 1. Visual Theme & Atmosphere

**Design philosophy:** "A technical field notebook with a cinematic darkroom opening."

- The hero is dark, immersive, and image-led. It should feel like an AI lab projected over a photograph, not a generic gradient landing page.
- Content sections use warm paper surfaces with subtle grid lines, like notes from experiments, travel, and projects.
- Interaction should feel precise: small responsive light fields, crisp hairlines, clear hover affordances, and no noisy floating text.
- The personal identity blends three signals: AI systems, computer science study, and photography/travel.

**Atmosphere keywords:** cinematic, field-notes, technical, warm, precise, exploratory.

---

## 2. Color Palette & Roles

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--color-dark-bg` | `#07110f` | Hero, stats, footer canvas |
| `--color-dark-surface` | `#111d19` | Dark gallery and dark elevated areas |
| `--color-dark-text` | `#f8f3e9` | Primary text on dark |
| `--color-dark-accent` | `#14f1c8` | Technical signal, CTA, active nav |
| `--color-bg-primary` | `#f7f4ee` | Warm paper page background |
| `--color-bg-secondary` | `#ebe6db` | Alternate section background |
| `--color-bg-elevated` | `rgba(255,251,242,0.9)` | Card surfaces |
| `--color-text-primary` | `#171a17` | Main copy |
| `--color-text-secondary` | `#5e645e` | Supporting copy |
| `--color-accent` | `#0aa889` | Light-surface accent |
| `--color-accent-hover` | `#067a65` | Light-surface hover accent |
| `--color-warm-amber` | `#ffb15a` | Photography warmth and secondary glow |
| `--color-border-light` | `rgba(23,26,23,0.12)` | Card and section hairlines |

**Usage rules**

- Reserve bright cyan-green for primary action, active state, hero light, and technical indicators.
- Use amber sparingly as warmth in gradients and hero light, never as a second CTA color.
- Use warm paper backgrounds for readability and contrast against the dark hero.

---

## 3. Typography Rules

| Role | Font | Size | Weight | Use |
| --- | --- | --- | --- | --- |
| Hero name | Custom Chinese calligraphic font | `clamp(50px, 8vw, 104px)` | normal | Name only |
| Display | Avenir Next / PingFang SC | `clamp(34px, 5vw, 68px)` | 600 | Section titles |
| Body | Avenir Next / PingFang SC | `16-21px` | 400 | Paragraphs |
| Mono label | SF Mono / Menlo / Consolas | `12-15px` | 500-600 | Tags, counters, nav logo, metadata |

**Rules**

- Letter spacing is normally `0`. Use positive tracking only for small mono labels and the hero eyebrow.
- Do not use hero-scale type inside cards.
- Keep Chinese paragraphs generous: line-height `1.45-1.7`.

---

## 4. Component Stylings

### Navigation

- Fixed dark translucent bar.
- Logo uses mono uppercase with a glowing cyan dot.
- Active and hover nav states use cyan-green with a subtle translucent fill.
- Mobile drawer keeps the same dark surface and large touch targets.

### Hero

- Full viewport, dark photographic background.
- Canvas is non-textual: grid, particles, connective lines, sweep beam, and pointer-responsive light.
- The removed Pretext-style floating text should not return. Tagline belongs in normal DOM text, not canvas.
- Hero text is left-aligned to feel editorial and confident.

### Buttons

- Radius: `6px`.
- Primary button: cyan-green fill, dark text, soft cyan glow.
- Hover: brighter cyan fill and increased glow.
- Avoid pill CTAs except for inline contact chips.

### Cards

- Radius: `8px`.
- Warm translucent paper fill.
- Hairline border at rest.
- Hover raises by `5px`, adds shadow, and highlights the border.
- Project cards use a vertical gradient accent strip.

### Tags

- Small mono labels.
- Pill shape is allowed for compact tags only.
- Hover flips to dark fill with cyan text.

### Gallery

- Gallery shell is dark, like a contact sheet or darkroom tray.
- Photos use 8px radius, hairline border, and subtle scale on hover.
- Lightbox uses dark overlay and large contained image.

---

## 5. Layout Principles

- Page rhythm alternates warm paper and warm tinted section bands.
- Main container stays readable at about `980px`; hero can expand to `1120px`.
- Section headers are left-aligned, with a compact icon tile and a bottom hairline.
- About copy is intentionally large and editorial.
- Cards should not nest inside other cards.

---

## 6. Motion & Interaction

- Hero canvas reacts to pointer movement but must stay behind content.
- Scroll reveal is subtle: opacity + small translateY only.
- Hover motion should be crisp and purposeful; no decorative bouncing except the scroll arrow.
- Respect `prefers-reduced-motion`: keep content visible and avoid motion-heavy effects.

---

## 7. Do's and Don'ts

### Do

- Keep the homepage memorable through the photo + technical light field.
- Use hairlines, small mono metadata, and controlled hover states.
- Let photography provide visual richness instead of adding generic decorative shapes.
- Keep contact and resume actions obvious.

### Don't

- Don't bring back floating canvas text.
- Don't use purple/blue gradient hero art or generic SaaS card stacks.
- Don't over-round cards; cards stay at 8px.
- Don't make the page monochrome. The warm paper, cyan signal, and amber photo warmth should all remain visible.
- Don't let text overlap or depend on viewport-width font scaling.

---

## 8. Responsive Behavior

| Breakpoint | Behavior |
| --- | --- |
| `< 480px` | Single column, hero name about 42px, contact chips stack |
| `< 768px` | Dark nav drawer, one-column cards, compact gallery controls |
| `768-1024px` | Reduced display scale, photo cards shrink |
| `> 1024px` | Full hero composition and multi-column cards |

Touch targets should remain at least `44px` tall where possible.
