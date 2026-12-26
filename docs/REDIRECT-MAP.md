# Legacy Redirect Map & SEO Migration Plan

**Canonical Origin:** `https://www.gcnkasaragod.org`
**Trailing Slash Policy:** `trailingSlash: true` (`always` in Astro & Vercel)

## 1. Permanent (301) Redirects (`vercel.json`)

| Legacy Path | Target Destination | HTTP Status | Notes |
| :--- | :--- | :--- | :--- |
| `/index.html` | `/` | 301 (Permanent) | Eliminates duplicate homepage URL from legacy sitemap |
| `/about.html` | `/about/` | 301 (Permanent) | Preserves institutional history and Principal's message |
| `/courses.html` | `/academics/bsc-nursing/` | 301 (Permanent) | Preserves `#courses-section` fragment (`id="courses-section"` on `<section>`) |
| `/contact.html` | `/contact/` | 301 (Permanent) | Preserves office phone, email, and directions |

## 2. Canonical Tags, Sitemap & Robots

- **Canonical tags:** Every generated HTML page outputs `<link rel="canonical" href="https://www.gcnkasaragod.org/..." />`.
- **Robots (`public/robots.txt`):** Corrected from misspelled `www.gnckasaragod.org` to `Sitemap: https://www.gcnkasaragod.org/sitemap-index.xml`.
- **Sitemap (`@astrojs/sitemap`):** Generates `sitemap-index.xml` and `sitemap-0.xml` excluding `/404.html`, using `https://www.gcnkasaragod.org`.
