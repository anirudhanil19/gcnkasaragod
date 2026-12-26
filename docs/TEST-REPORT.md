# Verification & Test Report

**Implementation:** Standalone HTML5 + CSS3 + vanilla JS (`d:\Assignment\Gnc KSD`)
**Browser Audit Date:** 2026-12-26 (Headless Chrome via CDP)

## 1. Live Browser Audit Results (`browser_audit.mjs` via CDP)

- **Pages Verified (11 primary routes + CSS/JS/WOFF2/image assets):** `/`, `/about/`, `/academics/bsc-nursing/`, `/admissions/`, `/notices/`, `/notices/2026-12-26-admissions-portal-verification/`, `/downloads/`, `/campus-life/`, `/contact/`, `/accessibility/`, `/policies/`.
- **Console & JS Errors:** `0` (`consoleErrors: []`).
- **Failed Network Requests (4xx/5xx):** `0` (`failedRequests: []` after adding `favicon.svg`).
- **Responsive Overflow (`scrollWidth <= clientWidth`):** `0` overflows across `320px`, `390px`, `768px`, `1024px`, and `1440px` on all tested pages.
- **Hero Above-the-Fold & Scroll Verification:**
  - Desktop (`1440x900`): `campus-exterior.jpg` loaded (`imgOpacity: 1`, `data-hero-reveal="done"`), hero card (`boxTop: 510`, `boxBottom: 844`), CTAs (`811`), and caption (`884`) fit inside `900px` viewport and clear the fixed glassmorphic header (`headerBottom: 77`).
  - Mobile (`390x844`): `cw: 390`, `sw: 390`, `Menu` button inside viewport (`menuBtnRight: 374`), hero card and actions fit above fold (`fitsAboveFold: true`, `clearsHeader: true`).
  - Scrolled Desktop (`scrollY: 850` & `1500`): `.site-header.is-scrolled` active, `.hero__frame` shrunk (`matrix(0.93, 0, 0, 0.93, 0, 0)`, `borderRadius: 28px`), and below-hero task cards, notices, and programme panel settled cleanly at `opacity: 1`.
- **Interactive Controls Tested:**
  - Desktop `Academics & admissions` popover dropdown opens (`:popover-open`) and closes.
  - Mobile `Menu` popover opens at `390px`.
  - `/notices/` year & category filters update URL/status (`Showing 2 notices.` -> empty state -> `Showing 3 notices.` on reset).
  - `/campus-life/` `<dialog id="photo-viewer">` opens, advances to `"Photo 2 of 5"`, and closes cleanly.
  - `/contact/` on-demand OpenStreetMap button mounts the map `<iframe>`.

## 2. WCAG AA Contrast Verification (`contrast-check.py`)

| Pairing | Ratio | Normal Text (4.5:1) | Large Text (3.0:1) |
| :--- | :--- | :--- | :--- |
| `#111818` on `#FFFFFF` | 17.98:1 | PASS | PASS |
| `#111818` on `#C3B7B6` (68% liquid glass worst-case) | 9.22:1 | PASS | PASS |
| `#0B4B3F` on `#C3B7B6` (68% liquid glass worst-case) | 5.15:1 | PASS | PASS |
| `#565C65` on `#FFFFFF` | 6.74:1 | PASS | PASS |
| `#FFFFFF` on `#0F6460` | 6.97:1 | PASS | PASS |
| `#0B4B3F` on `#E0F7F6` | 8.99:1 | PASS | PASS |

## 3. Remaining Limitations

- Core Web Vitals field data (CrUX p75 LCP, INP, CLS) and Lighthouse lab throttling scores on the production domain can only be measured after staging/production deployment.
- Live screen-reader walkthrough (NVDA/VoiceOver) and physical phone touch testing are recommended during staging sign-off.
