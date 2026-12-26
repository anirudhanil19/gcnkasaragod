# Staging, Cutover & Rollback Runbook

## 1. Content Awaiting Authorised College Owner Approval

1. **Principal incumbency & portrait:** Confirm `Prof. Sobha P. S.` is the current Principal and approve publication of `principal-portrait.jpg` and the edited message on `/about/`.
2. **Office telephone & postal entrance:** Reconfirm `04998-290695` (noting the discrepancy in an older 2026 LBS prospectus listing), `gnckasaragod@gmail.com`, and the exact postal format / visitor entrance at Ukkinadka.
3. **B.Sc. Nursing service & eligibility wording:** Confirm current cohort-specific eligibility and whether the legacy "one year of compulsory nursing service" statement applies to the upcoming cohort.
4. **Pending gallery photos:** Review `carousel-3..5.jpg` and `gallery2/5/6/7/8` for consent, event dates, and privacy clearance before adding to `src/content/gallery/`.
5. **Contact form decision:** Confirm whether direct phone/email is preferred permanently or if a college-monitored form endpoint should be wired later.
6. **Active admissions cycle:** Confirm when the next LBS Centre cycle opens so `src/content/admissions/` can be updated.

## 2. Pre-Cutover Staging Checklist

1. Deploy this repository to a private Vercel preview / staging URL (with `X-Robots-Tag: noindex` or Vercel Deployment Protection enabled).
2. Verify all 301 redirects in `vercel.json` (`/index.html`, `/about.html`, `/courses.html`, `/contact.html`) and test `/courses.html#courses-section` in a mobile and desktop browser.
3. Run mobile lab checks (320px, 375px, 768px, 1024px, 1440px) and Lighthouse on the staging URL.
4. Obtain written sign-off from the authorised college owner / Principal.

## 3. Production Cutover Plan

1. Back up the existing production HTML site and DNS zone records.
2. Confirm DNS records: preserve all MX, TXT, SPF/DKIM, and verification records.
3. Attach `www.gcnkasaragod.org` (and apex `gcnkasaragod.org` redirecting to `www.gcnkasaragod.org`) to the approved Vercel production deployment.
4. Verify HTTPS certificate issuance and test `/`, `/about/`, `/academics/bsc-nursing/`, `/admissions/`, `/notices/`, `/downloads/`, `/campus-life/`, `/contact/`, `/robots.txt`, and `/sitemap-index.xml`.
5. Submit `https://www.gcnkasaragod.org/sitemap-index.xml` in Google Search Console.

## 4. Rollback Plan

If any critical issue is observed after cutover:
1. Revert the domain assignment in the hosting/DNS provider back to the backed-up legacy static host (or promote the previous production deployment if already on Vercel).
2. Verify `https://www.gcnkasaragod.org/` returns HTTP 200 on the restored origin before investigating.
