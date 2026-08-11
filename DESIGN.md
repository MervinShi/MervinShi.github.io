# DESIGN.md — Mervin Shi Personal Site

> Lacquered field notes for an AI explorer: blackroom photography, porcelain editorial surfaces, and restrained technical motion.
> Inspired by the `awesome-design-md` method: define atmosphere, tokens, component states, layout rules, and guardrails in one readable document.

---

## 1. Visual Theme & Atmosphere

**Design philosophy:** "A lacquer-black darkroom opening into a quiet editorial notebook."

- The hero is dark, immersive, and image-led. It should feel like a curated blackroom print, not a generic technology landing page.
- Content sections use porcelain-grey editorial surfaces with subtle grid lines, like field notes that have been art-directed.
- Interaction should feel precise and expensive: small champagne light fields, crisp hairlines, lacquer-red emphasis, and no noisy floating text.
- The personal identity blends three signals: AI systems, computer science study, and photography/travel.

**Atmosphere keywords:** cinematic, editorial, lacquered, quiet luxury, technical, exploratory.

---

## 2. Color Palette & Roles

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--color-dark-bg` | `#090908` | Hero, stats, footer canvas |
| `--color-dark-surface` | `#161714` | Dark gallery and dark elevated areas |
| `--color-dark-text` | `#f4f1ea` | Primary text on dark |
| `--color-dark-accent` | `#b49a68` | Champagne light, active nav, primary dark-surface CTA |
| `--color-bg-primary` | `#f3f2ee` | Porcelain page background |
| `--color-bg-secondary` | `#e7e4dc` | Alternate section background |
| `--color-bg-elevated` | `rgba(251,250,246,0.92)` | Card surfaces |
| `--color-text-primary` | `#171614` | Main copy |
| `--color-text-secondary` | `#605d56` | Supporting copy |
| `--color-accent` | `#8f2f2f` | Lacquer-red light-surface accent |
| `--color-accent-hover` | `#6f2225` | Lacquer-red hover accent |
| `--color-cool-teal` | `#355f57` | Oxidized-green secondary accent |
| `--color-border-light` | `rgba(23,22,20,0.12)` | Card and section hairlines |

**Usage rules**

- Reserve champagne gold for dark-surface primary action, active nav, and hero light.
- Use lacquer red for editorial emphasis on light surfaces, card accents, and focused hover states.
- Keep oxidized green secondary and quiet. It should cool the palette, not become the brand color.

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
- Logo uses mono uppercase with a muted champagne dot.
- Active and hover nav states use champagne with a subtle translucent fill.
- Mobile drawer keeps the same dark surface and large touch targets.

### Scene Dock

- A fixed bottom dock acts as the multi-interface switcher.
- Scene links jump between Archive, Mission, Workbench, Darkroom, and Journey.
- Mode buttons change the whole surface mood: lacquer, notebook, and signal.
- The dock must stay compact and glassy; it is a control surface, not a footer.

### Mission Game

- Mission is the playable layer of the site: a compact signal-collecting canvas embedded in the page.
- Controls support keyboard and pointer input so the interaction works on desktop and touch devices.
- The game should reinforce the site metaphor: collect AI, image, campus, and journey signals instead of arbitrary points.
- HUD language follows the selected language. Avoid English-only game labels in Chinese mode.

### Hero

- Full viewport, dark photographic background.
- Canvas is non-textual: grid, particles, connective lines, sweep beam, and pointer-responsive light.
- The removed Pretext-style floating text should not return. Tagline belongs in normal DOM text, not canvas.
- Hero text is left-aligned to feel editorial and confident.
- Hero topic chips reveal contextual insight cards. These should feel like signal tabs, not marketing badges.

### Buttons

- Radius: `6px`.
- Primary button: champagne fill, dark text, soft warm glow.
- Hover: brighter champagne fill and increased but restrained glow.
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
- Hover flips to dark fill with champagne text.

### Gallery

- Gallery shell is dark, like a contact sheet or darkroom tray.
- Photos use 8px radius, hairline border, and subtle scale on hover.
- Lightbox uses dark overlay, large contained image, arrow navigation, and a compact story card with mood metadata and image count.

### Command Palette

- Invoked by `/`, `Cmd/Ctrl+K`, or the hero secondary button.
- Dark modal surface with champagne hover rows.
- Commands should perform direct actions: jump to project workbench, open photo darkroom, view journey map, switch scene mode, switch language, copy email.

### Project Drawer

- Project cards open a right-side lab-note drawer.
- Drawer sections are fixed: Problem, Method, Result, Reflection.
- The drawer is dark, dense, and textual; it should feel like an engineering notebook, not a modal advertisement.

### Journey Map

- Full dark section with map-like coordinate nodes.
- Nodes reveal short story cards and light up with champagne borders.
- The route line draws itself when the section enters view; nodes then pulse as visited.
- The map should show personal trajectory, not literal geography.

---

## 5. Layout Principles

- Page rhythm alternates warm paper and warm tinted section bands.
- Main container stays readable at about `980px`; hero can expand to `1120px`.
- Section headers are left-aligned, with a compact icon tile and a bottom hairline.
- About copy is intentionally large and editorial.
- Cards should not nest inside other cards.
- Interaction-heavy sections should use their own spatial model: matrix, drawer, map, command panel, contact sheet.

---

## 6. Motion & Interaction

- Hero canvas reacts to pointer movement but must stay behind content.
- Scroll reveal is subtle: opacity + small translateY only.
- Hover motion should be crisp and purposeful; no decorative bouncing except the scroll arrow.
- Motion is layered in the React Bits spirit: cursor glow, card spotlight, title sheen, and route transition each have one clear role.
- Interactive surfaces expose CSS variables for pointer position, tilt, and spotlight coordinates instead of hard-coded one-off animations.
- Respect `prefers-reduced-motion`: keep content visible and avoid motion-heavy effects.
- Keyboard interaction matters: command palette supports `/`, `Cmd/Ctrl+K`, and Escape.
- The mission canvas supports WASD, arrow keys, and pointer targeting.
- Photography stories support Escape plus left/right arrow keys.
- Small feedback moments use toast messages instead of blocking alerts.

---

## 7. Do's and Don'ts

### Do

- Keep the homepage memorable through the photo + technical light field.
- Use hairlines, small mono metadata, and controlled hover states.
- Let photography provide visual richness instead of adding generic decorative shapes.
- Keep contact and resume actions obvious.
- Turn content into scenes: archive drawer, workbench, matrix, contact sheet, journey map.
- Keep micro-interactions composable: a card can gain spotlight/tilt without losing its original visual identity.

### Don't

- Don't bring back floating canvas text.
- Don't use purple/blue gradient hero art or generic SaaS card stacks.
- Don't over-round cards; cards stay at 8px.
- Don't make the page monochrome. Porcelain grey, lacquer red, oxidized green, and champagne light should all remain visible but restrained.
- Don't let text overlap or depend on viewport-width font scaling.
- Don't add playful game-like interactions that break the quiet luxury tone.
- Don't stack multiple attention-grabbing animations on the same element.

---

## 8. Responsive Behavior

| Breakpoint | Behavior |
| --- | --- |
| `< 480px` | Single column, hero name about 42px, contact chips stack |
| `< 768px` | Dark nav drawer, one-column cards, compact gallery controls |
| `768-1024px` | Reduced display scale, photo cards shrink |
| `> 1024px` | Full hero composition and multi-column cards |

Touch targets should remain at least `44px` tall where possible.
