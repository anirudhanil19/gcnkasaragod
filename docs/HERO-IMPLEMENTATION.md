# Remade homepage hero

This replaces the earlier subtle hero refinement. Research and reference decisions are documented in [HERO-DESIGN-RESEARCH.md](HERO-DESIGN-RESEARCH.md).

## Implementation

- `index.html`: full-width college title above an asymmetric introduction/photo row. Original admissions and programme routes remain directly available in HTML.
- `css/hero.css`: homepage-only layout, typography and motion. Self-hosted DM Serif Display and Figtree, with licenses under `assets/fonts/`.
- `js/hero.js`: image loading/failure handling. Cached photographs now animate as well.
- Existing responsive campus WebP images retained. No animation library or runtime dependency added.
- Header design and lower-page content retained. The homepage header brand can wrap on small screens.

## Motion

| Trigger | Result |
| --- | --- |
| Page navigation, including cached reload | Readable title rises 22 px over 800 ms, with 65 ms between its two lines. Intro rises 12 px over 850 ms. |
| Photo already available or quickly loaded | Image settles from scale 1.055 to 1 over 1100 ms inside its reserved frame. |
| Photo delayed beyond 160 ms after handler starts | One 240 ms opacity crossfade from the mint frame. |
| Mouse hover on admissions | Teal darkens; arrow moves 3 px. |
| Press on admissions | Label moves 1 px; hit area stays fixed. |
| Mouse hover on programme | Underline offset changes. |
| Keyboard focus | Immediate visible outline. |
| Reduced motion | No animation, transition, scale or translated feedback. Final readable states and immediate focus/colour feedback. |
| Photo failure | Stable mint frame with campus/unavailable text. |

No loops, scroll hijacking, text rotation, invented admissions dates or opaque image-cover animation. With JavaScript disabled, text, links and the photograph remain usable; the photo shows directly. CSS text entrance still runs unless reduced motion is enabled. The native alt text remains available if an image fails with JavaScript disabled.

## Verification

- Chromium responsive previews: 1440, 1024, 768, 390 and 320 px, with no default-size horizontal overflow.
- Browser scenarios: fast, cached, image settle, delayed, failed, reduced motion and JavaScript disabled. The delayed mobile scenario uses touch emulation and 4x CPU throttling.
- Keyboard Tab/Enter opens admissions with a visible focus outline; touch opens the programme route. Both routes return HTTP 200. Action targets are 54 px and 44 px high.
- Font and image frame dimensions are reserved. Detailed local layout-shift and animation-state observations are in [hero-checks.json](previews/hero-checks.json).
- Live Server at `http://localhost:5500/` confirmed to serve the remade layout, new stylesheet and fonts. Not deployed to the public website.
- This is local Chromium verification, not a production performance audit or physical-device/cross-browser test.

[Desktop preview](previews/hero-desktop.jpg) | [Mobile preview](previews/hero-mobile.jpg)

## Scroll shrink
The photograph frame scales from 100% to 88% as it moves through the viewport, reversing when scrolling upward. Native scrolling is preserved. A passive listener schedules at most one animation-frame update; the untransformed figure determines progress, so layout stays stable. The photo's load entrance runs on the inner image independently. Reduced motion disables the scroll listener and resets the scale, including when the preference changes while the page is open. Desktop and mobile browser checks verified intermediate/end scales, reverse scrolling, fixed layout dimensions and runtime motion-preference changes.


## Background vignette and reversible reveals
The campus photograph is now a background layer within the desktop hero, with intersecting horizontal and vertical transparency masks feathering all four edges into white. On mobile it remains below the actions with the same edge treatment. Image opacity is 70%; the meaningful image and alt text remain in HTML. The existing scroll shrink still applies independently.
Below-hero pathways, section headings, notice items, programme panel, campus story, contact groups and footer columns use scroll-linked opacity and a 40 px vertical offset. Downward scrolling reveals them; returning toward the hero reverses the effect. Elements above the viewport stay revealed. Bottom-of-page reveals finish within the available scroll distance. Geometry is measured from layout offsets to avoid transform feedback. Keyboard focus forces a revealed state. Reduced motion and no JavaScript leave content fully visible.
Browser checks passed at 1440 and 390 px for partial/full reveal, reverse scrolling, keyboard visibility, reduced-motion changes, no-JavaScript content and stable image layout. Responsive screenshots checked 1440, 1024, 768, 390 and 320 px.


## Current visual refinement
The hero now uses a quiet cool-white canvas, a compact Government College identity line within the same H1, and large Nursing/Kasaragod display typography. Text and both actions occupy the left side. The photograph extends to the right viewport edge at full opacity, with a directional transparency blend on the left and bottom. This replaces the previous full-width overlapping title and washed-out four-edge vignette. Mobile keeps the photograph below the actions. The tertiary campus action was removed from the hero to simplify the choice; campus navigation remains in the header and lower page.
All existing scroll shrink and below-hero reversible reveals remain. Desktop/mobile browser checks passed for reverse scrolling, fixed frame dimensions, focus visibility, reduced motion and no-JavaScript content. Updated previews are linked above.

