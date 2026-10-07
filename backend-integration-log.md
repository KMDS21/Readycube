# ReadyCube — Backend Integration Log

Append-only. One entry per integration action. Format: `## [YYYY-MM-DD HH:MM] — <action>`.

---

## [2026-10-07 13:05] — Backend restarted: plan revised, log recreated

- Removed the two earlier local-only backend commits (`B1: scaffold…`, `B2: Mongoose models…`). They were never pushed; `origin/backend` is untouched at `6892e7e`.
- Cleaned the half-finished rebuild leftovers so the tree starts clean.
- Re-added `backend/backend-integration-plan.md`, revised for the confirmed scope:
  - **No email server.** Leads and newsletter signups are stored only; the admin reads them in the panel.
  - **No Cloudinary.** Images upload to `backend/uploads/` and are served at `/uploads`.
  - **Full-spec auth** as in plan §8a: 30-minute sliding idle timeout, 8-hour absolute cap, 5-failure lockout, `tokenVersion`.
  - **`shared/` package** holds Contract A types and Zod schemas for both tiers.
  - **This round covers Steps 0–7** (scaffold → models/seed → public API → auth → admin CRUD API). The `/admin` React panel is Step 8, next round.
  - Cut: Cloudinary, SMTP/Resend, newsletter verification, users management UI, editor roles, CSV export, testimonials module.
- Recreated this log fresh; entries are append-only from here.
- Branch: `backend`.

---

## [2026-10-07 13:16] — Contract A types live in the backend, no shared workspace

- Dropped the separate `shared/` package; everything for the backend stays in `backend/`.
- Created `backend/src/types/contract.ts` with the response shapes the API must return: `Seo`, `ImageAsset`, `SectionType`, `Section<P>`, `Page`, `NavLink`, `FooterColumn`, `SiteSettings`, `UnitStep`, `Unit`, `Project`, `LeadInput`, `Lead`, `NewsletterInput`, `NewsletterResult`.
- Omitted `Testimonial` (module deferred) and the per-section `*Props` interfaces / `SectionVariantMap` — those are frontend rendering concerns; `sections[].props` stays a flexible object in the API.
- Zod request schemas will sit beside their feature module (`modules/leads/lead.schema.ts`, `modules/newsletter/newsletter.schema.ts`) when those routes are built in Step 5.
- Frontend unchanged: `frontend/src/types/index.ts` keeps its own copy.
- Updated `backend/backend-integration-plan.md`: §2 principle 3, §4 repo layout, §9 Step 2 — `shared/` references replaced with the backend-local decision.
- Drift between the two type copies is caught in Step 5, where every response is compared against the mock JSON the seed loaded.
- Files: `backend/src/types/contract.ts` (new), `backend/backend-integration-plan.md` (edited).
- Result: committed as `add Contract A response types to the backend`.
