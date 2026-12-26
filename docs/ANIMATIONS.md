# Motion Design System & Animation Inventory

**Project:** Government College of Nursing, Kasaragod (`https://www.gcnkasaragod.org/`)
**Architecture:** Pure HTML5 + CSS3 + Native Browser APIs (`IntersectionObserver`, `Web Animations API`, `HTMLImageElement.decode()`, `ResizeObserver`, `requestAnimationFrame`). Zero external animation library dependencies.

## 1. Motion Tokens (`css/motion-tokens.css`)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--motion-instant` | `140ms` | Button active press feedback |
| `--motion-fast` | `240ms` | Opacity swaps, mobile group fades |
| `--motion-interaction` | `300ms` | Button hover, editorial underlines, card lift, image handoff |
| `--motion-standard` | `460ms` | Staggered reveals, mobile popover menu, header elevation |
| `--motion-reveal` | `750ms` | Signature hero architectural reveal |
| `--motion-emphasis` | `900ms` | Admissions horizontal timeline line-draw |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | General state & colour transitions |
| `--ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entering elements & underlines |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Exiting elements |
| `--ease-smooth` | `cubic-bezier(0.22, 1, 0.36, 1)` | Hero mask reveal, FLIP reflow, timeline line-draw |

To adjust global timing or curves, edit `css/motion-tokens.css`. To disable an individual animation, remove its rule block in `css/interactions.css` or its `data-reveal-group` / `img-handoff` hook in HTML.

## 2. Implemented Animation Inventory

| Animation | Location | Trigger / Mechanism | Desktop vs Mobile |
| :--- | :--- | :--- | :--- |
| **Architectural Campus Reveal** | `index.html` (`.hero__bg`), `css/interactions.css`, `js/site.js` | Runs once after `img.decode()` (`750ms` `clip-path` wipe + `scale(1.025 -> 1)`); skipped if cached | Desktop: masked wipe + settle; Mobile: immediate or `300ms` opacity handoff |
| **Scroll-Driven Hero Shrink** | `index.html` (`.hero__frame`), `css/style.css`, `js/site.js` | `animation-timeline: scroll(block root)` (`scale(1 -> 0.93)`, `border-radius: 0 -> 28px`) + `rAF` fallback | Smoothly curves and frames hero over `0-520px` scroll |
| **Seamless Asset Handoff** | `.img-handoff` (`index.html`, `campus-life/`) | Static `#E0F7F6` placeholder until `img.decode()` resolves, then `300ms` fade | Identical; cached images appear immediately |
| **Responsive Institutional CTA** | `.btn` across all pages | CSS colour transition (`300ms`) + `scale(0.985)` on `:active` (`140ms`); instant `:focus-visible` | Touch-friendly `44px` targets on mobile |
| **Editorial Underline** | Desktop nav, `.hero__secondary`, `.section-head a` | `::after` `scaleX(0 -> 1)` (`300ms`) | Scoped to `@media (hover: hover) and (pointer: fine)`; mobile links remain underlined |
| **Scroll-Responsive Fly-In** | All sections/cards/rows below hero (`css/interactions.css`, `js/site.js`) | `animation-timeline: view(block)` (`entry 0% cover 40%`, subtle sibling stagger) + `IntersectionObserver` interpolated fallback | Fluent scroll-linked `translateY(26px -> 0)` & `scale(0.985 -> 1)` on desktop; tighter `16px` lift on mobile |
| **Coordinated Editorial Entrance** | `[data-reveal-group]` (`index.html`, `campus-life/`) | `IntersectionObserver` once (`translateY(6px -> 0)`, `35ms` stagger, capped) | Mobile: `240ms` group fade, `0ms` stagger |
| **Guided Admission Pathway** | `admissions/index.html` (`.steps-timeline`) | `IntersectionObserver` draws horizontal connecting line (`900ms`) | Desktop: 3-column horizontal; Mobile: vertical steps, no horizontal scroll |
| **FLIP Layout Transitions** | `notices/index.html`, `js/site.js` | Web Animations API `element.animate()` on filter changes (`380ms`) | Desktop: smooth FLIP slide; Mobile: immediate update |
| **Fade-Through Result Count** | `[data-filter-status]` (`notices/index.html`) | `tabular-nums` + `240ms` opacity swap with timer cancellation | Identical; polite `aria-live` updates |
| **Micro Card Elevation** | `.task-link`, `.gallery-card` | `translateY(-2px)` (`300ms`) on interactive cards only | Scoped to `@media (hover: hover) and (pointer: fine)` |
| **Contextual Map Loading** | `contact/index.html` (`[data-load-map]`) | `aria-busy="true"` + `"Loading map..."` until iframe `load` | Identical |
| **Popover Menu, Lightbox & Header** | `css/interactions.css`, `js/site.js` | `@starting-style` + `transition-behavior: allow-discrete`; `.is-scrolled` shadow | Native `popover` & `<dialog>` with `Esc` and focus return |

## 3. Accessibility & Performance

- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` in `css/interactions.css` and `prefersReduced` guard in `js/site.js` disable all non-essential motion and display final states immediately.
- **Progressive Enhancement:** `motion-ready` is only added after JS initializes; without JS, all content, images, notices, and admissions steps are immediately visible.
- **Never Delayed:** Admissions status, notices, deadlines, navigation, and contact details are never hidden or staggered.
- **Verification:** Verified all 14 HTML5 pages, `css/motion-tokens.css`, `css/interactions.css`, `css/style.css`, and `js/site.js` return HTTP 200 over local server with zero em dashes. Live browser/Lighthouse CWV measurements should be run on staging before production cutover.
