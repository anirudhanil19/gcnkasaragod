# Staff Operator Guide: Notices, Admissions & Documents

This guide explains how college staff can publish or update notices, attach PDFs, update the admissions cycle, and archive older entries without editing any page layout.

## 1. Publish a New Notice

1. Create a new Markdown file in `src/content/notices/`, named `YYYY-MM-DD-short-topic.md` (for example, `2027-01-15-first-year-reporting.md`).
2. Copy the frontmatter template below and fill in the verified fields:

```markdown
---
title: "Reporting schedule for newly admitted B.Sc. Nursing students"
publishedAt: "2027-01-15"
category: "Admissions"
academicCycle: "2027"
audience: "Newly allotted B.Sc. Nursing candidates"
actionRequired: "Report to the college office with original certificates by 2027-01-25."
deadlineAt: "2027-01-25T16:00:00+05:30"
deadlineDisplay: "25 January 2027, 4:00 PM IST"
priority: false
documentUrl: "/downloads/2027-reporting-schedule.pdf"
documentLabel: "Reporting schedule circular"
documentFormat: "PDF"
documentSize: "240 KB"
status: "current"
source: "Principal's Office, Government College of Nursing, Kasaragod"
verifiedAt: "2027-01-15"
owner: "College Office"
draft: false
---

Write a clear, concise HTML summary of the circular here.
```

3. Set `draft: true` while awaiting Principal approval; drafts are excluded from the public build, sitemap, and notices list.

## 2. Attach a PDF Document

1. Place the cleared PDF inside `public/downloads/` using lowercase kebab-case (for example, `public/downloads/2027-reporting-schedule.pdf`).
2. Reference it in the notice's `documentUrl` field (`/downloads/2027-reporting-schedule.pdf`) and include `documentFormat: "PDF"` and `documentSize`.
3. It will automatically appear on both the notice detail page and `/downloads/`.

## 3. Update the Admissions Cycle (Single Source of Truth)

1. Edit `src/content/admissions/2026-cycle.json` (or add `2027-cycle.json` and set `"isCurrent": true` on the active cycle and `"isCurrent": false`, `"status": "archived"` on the previous cycle).
2. Set `"applicationWindowOpen": true` and `"deadlineAt": "YYYY-MM-DDTHH:MM:00+05:30"` **only** when the official LBS Centre window and URL are verified.
3. Once `deadlineAt` passes (in `Asia/Kolkata` IST), `resolveAdmissionsAction()` automatically switches the button label from `"Apply on the LBS portal"` to `"Check official admissions updates"`.

## 4. Update Contact Details or Priority Banner

- All phone, email, address, and directions URLs live in one shared file: `src/data/site.ts`.
- To show an urgent homepage banner, set `SITE.priorityAlert.active = true` with a title, summary, link, and `expiresAt` in `src/data/site.ts`.

## 5. Preview and Publish

1. Run `npm run dev` to preview locally at `http://localhost:4321/`.
2. Run `npm run build` to verify all schemas and generate `dist/`.
3. Push to the repository / deploy to staging for Principal sign-off before promoting to production.

## 6. Malayalam Content Readiness

The typography (`Noto Sans Malayalam`) and `:lang(ml)` styling hooks are already bundled. When reviewed Malayalam translations and an editorial owner are confirmed, add `ml/` routes starting with Admissions, Notices, Contact, and Directions and wire a task-preserving language switcher in `SiteHeader.astro`.
