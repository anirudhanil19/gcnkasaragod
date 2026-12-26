# Design Pattern Research Matrix & Low-Fidelity Comparison

## 1. Reference Research Matrix

| Source | Pattern Observed | Visitor Task Supported | Decision Implemented |
| :--- | :--- | :--- | :--- |
| University of Washington School of Nursing | Single canonical home per academic programme; consolidated overlapping content; repeatable staff templates | Task 1 (Find B.Sc. Nursing) & Task 5 (Staff maintenance) | Consolidated course info at `/academics/bsc-nursing/` and structured Astro content collections for staff updates |
| University of Michigan School of Nursing | Clear separation between programme overview and step-by-step application workflow with labelled dates and destinations | Task 2 (Find cycle, prospectus, deadlines, and LBS portal) | Separated `/academics/bsc-nursing/` (curriculum/overview) from `/admissions/` (cycle status, 3-step path, official LBS links) |
| GOV.UK Design System (Notification Banner) | Reserve prominent banners strictly for time-sensitive actions; keep routine updates in the notices list | Task 3 (Find current notice without banner fatigue) | Added configurable `SITE.priorityAlert` with `active` flag and expiry; disabled by default when no urgent action is approved |
| NHS Digital Service Manual, USWDS, Radix Scales | Semantic colour roles with verified contrast ratios rather than decorative palettes | All tasks (readability and accessible controls) | Applied white/off-white surfaces, soft mint `#E0F7F6` panels, primary teal `#0F6460` (6.97:1 with white), deep teal `#0B4B3F` (8.99:1 on mint), and `#111818` ink (17.98:1 on white) |
| GIGW 3.0, UX4G, W3C WCAG 2.2 AA | Semantic landmarks, skip link, keyboard support, descriptive document links, ownership & accessibility statements, no-JS baseline | All tasks & assistive technology users | Built static HTML pages with skip link, breadcrumbs, `aria-current="page"`, native `<dialog>` & `popover`, `/accessibility/`, and `/policies/` |

| Kanopi Studios (Higher Ed Website Best Practices) | Six core pillars: uncluttered design, WCAG accessibility, campus orientation visuals, mobile-first reordering, detailed step-by-step admissions pages, and institutional individuality | All prospective applicant & parent journeys | Implemented clean light-theme whitespace, WCAG 2.2 AA contrast, Ukkinadka campus gallery viewer, mobile-first notices/hero stacking, dedicated `/admissions/` workflow, and Ukkinadka campus identity |

## 2. Low-Fidelity Homepage Arrangement Comparison

- **Arrangement A (Selected):** Compact header -> 5:7 Hero (college name + B.Sc. Nursing & Admissions links + Ukkinadka exterior photo; text/actions first on mobile) -> Slim 3-item task row (Notices, Admissions, Contact/Directions) -> Desktop split with Notices (first in DOM/mobile) + B.Sc. Nursing summary -> Ukkinadka campus story -> Office contact strip.
  - *Result:* Phone users reach B.Sc. Nursing, Admissions, Notices, and Contact/Directions within the first screen and scroll without passing generic feature cards.
- **Arrangement B (Rejected):** Top utility bar + full-width banner + 4-column feature cards ("Skilled Instructors", "Class Rooms", etc.) above Notices.
  - *Result:* Pushes dated notices and admissions status below generic cards on 375px viewports.

## 3. Accessibility & GIGW 3.0 Verification Matrix

| Requirement | Implementation | Verification Method |
| :--- | :--- | :--- |
| Contrast (WCAG 1.4.3 / 1.4.11) | Palette checked via `contrast-check.py` (6.38:1 to 17.98:1) | Automated script output recorded |
| Keyboard & Focus (WCAG 2.1.1 / 2.4.7) | `:focus-visible` 3px `#0B4B3F` outline; native `<button>`, `<a>`, `<dialog>`, `popover` | Code inspection & interactive state check |
| No-JS Resilience (GIGW 3.0) | Static HTML; core nav (`popovertarget`), notices, downloads, `tel:`, `mailto:`, Maps link work without JS | Static HTML output inspection |
| Document Accessibility | HTML summary pages at `/notices/<slug>/` with date, audience, action, and format | Verified in `dist/notices/*/index.html` |
