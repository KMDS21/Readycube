# ReadyCube — Frontend Integration Plan

Companion to `readycube-mern-stack-plan.md` (stack + phases) and `readycube-site-spec.md` (content + UI).
This document covers **how the frontend is integrated**: the 3-tier boundaries, Contract A, and the third-party tool integrations (shadcn preset, taste-skill).

Every action taken against this plan is recorded in `frontend-integration-log.md` (append-only).

---

## 1. Scope

Phase 0 + Phase 1 only: the **presentation tier (Tier 1)** built against Contract A with mock data.
Tiers 2 and 3 (Express API, MongoDB/Cloudinary/SMTP) arrive in Phase 2 — the mock adapter is the only thing that changes.

---

## 2. Three-tier architecture (re-analysis of the stack plan)

```
┌────────────────────────────────────────────────────────────┐
│ TIER 1 — PRESENTATION (frontend/)                            │
│ Vite + React 18+ + TypeScript + Tailwind + shadcn/ui       │
│  ├─ Public site: Home, Services, Modular Units, Projects,  │
│  │   About, Contact (React Router)                         │
│  └─ /admin panel (lazy-loaded, Phase 3)                    │
│  Concerns: UI, CSS-var theming, forms (RHF+Zod),           │
│  TanStack Query cache, SEO, animation — NO business logic  │
└──────────────┬─────────────────────────────────────────────┘
               │  CONTRACT A: REST/JSON  (/api/public, /auth, /admin)
               │  Auth = JWT httpOnly cookie; payloads = stack plan §8
┌──────────────▼─────────────────────────────────────────────┐
│ TIER 2 — APPLICATION / BUSINESS (server/) — Phase 2        │
│ Node.js + Express                                          │
│  ├─ Routes: public (cacheable) | auth | admin              │
│  ├─ Middleware: helmet, CORS allow-list, rate-limit,       │
│  │   mongo-sanitize, cookie-parser, role check             │
│  ├─ Controllers → Services (email, media, seed)            │
│  └─ Validation: Zod schemas shared with Tier 1             │
└──────────────┬─────────────────────────────────────────────┘
               │  CONTRACT B: Mongoose models + SDK clients
┌──────────────▼─────────────────────────────────────────────┐
│ TIER 3 — DATA — Phase 2                                    │
│  ├─ MongoDB Atlas (SiteSettings, Page, Unit, Project,      │
│  │   Testimonial, Lead, Media, User)                       │
│  ├─ Cloudinary (image storage/CDN)                         │
│  └─ SMTP/Resend (lead notification emails)                 │
└────────────────────────────────────────────────────────────┘
```

**Tier rules:**
1. Tier 1 never touches Tier 3 — no DB, no Cloudinary, no SMTP from the browser.
2. Contract A is the seam — Phase 1 mocks it exactly, so Phase 2 swaps mock → Express with no UI changes.
3. Contract B is internal to the server — models/services evolve as long as Contract A holds.
4. One validation source — Zod schemas importable by Tier 1 (forms) and later Tier 2.
5. Theming flows down: admin writes settings → API → DB; Tier 1 reads them and injects CSS variables at runtime — data, not redeploys, changes the look.

**Request flows:**
- Public render: `GET /api/public/pages/home` → (Phase 2: Express → Mongoose) → JSON → `sectionRegistry` → React tree
- Admin save: `PUT /api/admin/pages/:slug` → auth+role → Zod → Mongo update → invalidate TanStack Query
- Lead: `POST /api/public/leads` → rate-limit + honeypot → Zod → Lead collection + Nodemailer email

---

## 3. Contract A — the API surface Tier 1 codes against

Endpoints (stack plan §5) — implemented as typed functions in `frontend/src/api/`, backed by a mock adapter while `VITE_USE_MOCK=true`:

| Method | Endpoint | Returns |
|---|---|---|
| GET | `/api/public/settings` | Brand, theme, nav, footer, contact, social |
| GET | `/api/public/pages/:slug` | Page with visible, ordered sections |
| GET | `/api/public/units` / `/:slug` | Published units / one unit |
| GET | `/api/public/projects` / `/:slug` | Published projects |
| GET | `/api/public/testimonials` | Published testimonials |
| POST | `/api/public/leads` | Create lead (rate-limited, honeypot) |
| POST | `/api/public/newsletter` | Email signup |

Payload shapes live in `frontend/src/types/` and match stack plan §4/§8 exactly. Zod schemas in `frontend/src/lib/schemas.ts` mirror the TS types and are reusable by the server later.

---

## 4. Third-party integrations

### 4.1 shadcn/ui — preset `bxxFPLqpE`, template `vite`
- Command: `npx shadcn@latest init --preset bxxFPLqpE --template vite -n client -y`
- Scaffolds the Vite + React + TS + Tailwind app in `frontend/` with the preset's theme, fonts and CSS variables.
- Preset decode: style `base-maia`, baseColor/theme/chart `neutral`, icon library `lucide`, fonts figtree / nunito-sans, radius small.
- **Reconciliation with the spec (this phase):**
  - **Palette mapped into its CSS variables:** `--navy #132229`, `--gold #DFB16B`, `--gray #D9D9D9` + derived `--paper #F6F5F2`, `--white #FFFFFF`, `--navy-700 #1D3540`, `--gold-600 #C99A52`, `--ink-muted #5B686E`
  - shadcn semantic roles: primary = navy, accent = gold, background = paper, border = gray, muted-foreground = ink-muted, ring = gold
  - **Fonts:** headings Cormorant Garamond, body Jost (spec §2), replacing preset fonts; type scale H1 64/40, H2 44/32, body 17/16, eyebrow uppercase .18em
  - **Contrast rules:** gold text only on navy (~8:1); navy text on light/gold; gold for lines/icons/fills on light backgrounds
- Components added via `npx shadcn@latest add ...` and extended by custom kit pieces (`Eyebrow`, `SectionHeading`, `LeafDivider`, `Container`).
- CSS variables keep admin runtime theming possible (a shadcn theme is variables all the way down).

### 4.2 taste-skill (design rules)
- Command: `npx skills add Leonxlnx/taste-skill --agent opencode -y` (install name `design-taste-frontend`)
- A SKILL.md the coding agent follows while building UI: reads the brief, infers design language, tunes variance/motion/density, bans generic "slop" patterns, enforces a pre-flight check.
- Applies to all Section 5–7 UI work in this plan; the ReadyCube palette/typography from the spec remain the source of truth for tokens.

### 4.3 Dev-time data
- Phase 1 mock JSON in `frontend/src/mock/*.json` has the exact Contract A shape.
- Local SVG placeholder images in `frontend/public/images/`, named after spec §6 asset map (`hero.jpeg`, `stairwell_five.jpg`, …) so real assets drop in 1:1 later.

---

## 5. Build steps (this phase)

1. Integration docs created (`frontend-integration-plan.md`, `frontend-integration-log.md`).
2. `npx skills add Leonxlnx/taste-skill` — install design skill.
3. `npx shadcn@latest init --preset bxxFPLqpE --template vite` in `frontend/` — scaffold app.
4. Decode preset; map ReadyCube palette + fonts + base utilities (container, section spacing, eyebrow, buttons, cards, inputs).
5. Contract A: types → API functions + mock adapter → mock JSON → Zod schemas → placeholder images.
6. UI kit + layout: `Container`, `Button`, `Eyebrow`, `SectionHeading`, `Card`, `Input`, `LeafDivider`; `Header` (transparent→navy on scroll), `MobileMenu` overlay, `Footer`, `FloatingContact`.
7. Home sections + `sectionRegistry.ts` (spec §4): Hero+QuoteBar, AboutIntro, UnitCarousel (Embla), Sustainability+leaves, StepsRow, ThreeColumnFeatures, ProjectsTeaser, Testimonials+QuoteBand, Newsletter, FinalCta.
8. Pages (spec §5): Home, Services, ModularUnits hub, UnitDetail template, Projects+filters, ProjectDetail, About, Contact, 404; `useTheme`, RHF+Zod forms with mock submit, SEO meta, fade-up motion, lazy routes.
9. Verify: `tsc --noEmit`, lint, `vite build`, route smoke check.

**Done when:** every page renders from mock JSON, looks right on mobile and desktop, and changing one color variable updates the whole site.

---

## 6. Log protocol

`frontend-integration-log.md` is **append-only**:
- One entry per integration action, format: `## [YYYY-MM-DD HH:MM] — <action>`
- Entry body: what was done, commands run, files touched, result/notes.
- Never delete, reorder or rewrite existing entries. Corrections are appended as new entries.
