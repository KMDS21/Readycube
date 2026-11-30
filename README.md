# Ready Cube LLC — Website + Admin CMS

Marketing website for **Ready Cube LLC** (custom modular buildings, ADUs, stairwell modules, prefab bathrooms) together with a full **admin panel** where the owner can edit every page, unit, project, image, colour and piece of site copy — no code required.

The site is **content-driven**: pages are not hard-coded. Every page is a MongoDB document made of an ordered list of typed **sections** (hero, about, carousel, steps, features, CTA…). The React app maps each section `type` to a real component and renders it, so anything the admin edits shows up live on the public site.

---

## 1. Stack

| Layer | Technology |
|---|---|
| Frontend | **React 19 + Vite 8 + TypeScript 6**, Tailwind CSS v4 (CSS variables for runtime theming), shadcn/Base UI components |
| Routing | React Router v7 (public routes + lazy-loaded `/admin`) |
| State / data | TanStack Query v5 (cache + invalidation), Axios-style fetch layer with a mock/real adapter switch |
| Forms | React Hook Form + Zod (shared validation rules) |
| Motion / carousel | Framer Motion, Embla Carousel |
| Backend | **Node.js + Express 5 + TypeScript**, layered routes → controllers → models |
| Database | **MongoDB (Atlas) via Mongoose 8** |
| Auth | JWT stored in an **httpOnly cookie**, bcrypt (12 rounds), account lockout, token-version global logout |
| Validation | **Zod 3** on every write (body, query, params) |
| Uploads | Multer (memory) + magic-byte signature check → flat files in `backend/media/uploads`, served at `/images/uploads/*` |
| Logging / security | pino HTTP logs, helmet, CORS allow-list with credentials, 6 express-rate-limit buckets, custom-header CSRF defense |
| Tooling | npm workspaces monorepo, ESLint 10, Prettier (+ Tailwind plugin), gitleaks pre-commit secret scan |

---

## 2. Architecture & integration

Three-tier monolith in one repo (npm workspaces):

```
Browser (React SPA)
 ├─ Public site  ──GET──▶  /api/public/*     (anonymous, published-only, rate-limited forms)
 └─ Admin panel  ──CRUD─▶  /api/admin/*      (JWT httpOnly cookie + CSRF header)
                              │
                        Express API  ──▶  MongoDB
                              │
                              └──▶  media/uploads on disk (static at /images/uploads/*)
```

**Integration contract ("Contract A").** Frontend and backend agree on one response shape per resource (page, unit, project, settings, media, lead, subscriber). The frontend ships the same shapes as static JSON mocks (`frontend/src/mock/`), so the whole site can run standalone via `VITE_USE_MOCK=true`; pointing it at the API switches every call to the real server with zero component changes. Responses are normalised server-side (`stripIds`) so API JSON matches the mocks field-for-field.

**Dev wiring.** `npm run dev` serves Vite on `:5173` and proxies `/api` + `/images/uploads` to Express on `:5000`, so cookies and images are same-origin in development. In production the SPA is a static build and the API serves CORS with credentials for the allowed client origin.

**Key behaviours that keep the site consistent:**

- **Page title → nav sync** — renaming a page in the admin updates the matching header nav label in Settings server-side (`home` ↔ `/`, others ↔ `/<slug>`).
- **Draft filtering** — public settings hide nav items whose target page is `draft`; public page/unit/project endpoints return only `published`/visible content.
- **One-click publish** — the page editor's top-bar *Save Changes* persists title, SEO, sections and status in one request and invalidates the frontend caches, so edits go live immediately.
- **Media invariant** — a file exists on disk *iff* a Media row exists (upload rolls back the file if the row fails; delete removes the row then the file). Path-traversal is rejected; only JPEG/PNG/WebP signatures are accepted.
- **Idempotent seed** — `npm run seed` upserts on natural keys (slugs, `key: "site"`), so re-seeding never duplicates.

---

## 3. Repository layout

```
readycube/
├─ frontend/            # React SPA — public site + /admin panel
│  └─ src/
│     ├─ api/           # endpoint functions + mock/real adapter
│     ├─ components/    # layout/ (Header, Footer, MobileMenu), sections/ (Hero, UnitCarousel…),
│     │  │              # ui/, admin/ (AdminLayout, MediaPicker, EditPreview, AdminErrorBoundary)
│     ├─ pages/         # PageView, UnitDetail, ProjectsPage, ProjectDetail, ContactPage, Legal…
│     │  └─ admin/      # AdminLogin, Dashboard, Pages, Units, Projects, Leads, Media, Subscribers, Settings
│     ├─ hooks/         # useSiteSettings, usePage, useSiteTheme
│     ├─ lib/           # sectionRegistry, schemas, theme
│     └─ mock/          # JSON content (Contract A fixtures)
├─ backend/             # Express API (Tier 2)
│  └─ src/
│     ├─ config/        # env (zod-validated), db, rate-limit buckets
│     ├─ models/        # Mongoose models (see §6)
│     ├─ routes/        # health, public, auth, admin
│     ├─ controllers/   # feature logic
│     ├─ middleware/    # auth (JWT/cookie), requireCsrf, validate, errorHandler, upload
│     ├─ schemas/       # zod schemas (admin/public/validation)
│     └─ seed/          # seed.ts (idempotent), createAdmin.ts
├─ package.json         # workspaces + root scripts
├─ readycube-site-spec.md             # content & UI/UX spec
├─ readycube-mern-stack-plan.md       # stack + architecture plan
├─ frontend-integration-plan.md / backend-integration-plan.md
└─ frontend-integration-log.md / backend-integration-log.md   # append-only change journals
```

---

## 4. Functionalities

### Public website (no login)

| Route | What it does |
|---|---|
| `/` | Home — cross-fading hero carousel, who-we-are, unit carousel, sustainability, how-we-build, why-us, projects teaser, newsletter/quote strip, final CTA |
| `/services` | Services overview, all sections CMS-driven |
| `/modular-units` | Units hub + each unit detail at `/modular-units/:slug` (gallery, facts, highlights, steps) |
| `/projects` | Filterable project grid + detail at `/projects/:slug` (gallery, video link, type/status pills, "get a quote" hand-off) |
| `/about`, `/contact`, `/privacy`, `/terms` | CMS pages / legal, contact form with lead capture |
| Global | Sticky glass header + mobile overlay menu, footer (CMS columns, legal, copyright), SEO per page (title template, OG image), 404 fallback |

- **Contact form** → `POST /api/public/leads` (5/h/hr, honeypot spam trap) → shows in the admin Leads Inbox.
- **Newsletter** → `POST /api/public/newsletter` (5/h/hr, honeypot, idempotent upsert by email).
- Colours, fonts, nav, footer and contact details are all **runtime-editable** via Site Settings (CSS variables).

### Admin panel (`/admin`, JWT-protected)

| Screen | Capabilities |
|---|---|
| Dashboard | Counts: new leads, units/projects/pages, storage usage |
| Leads Inbox | Paginated, status filter (new/contacted/closed), admin notes, delete, new-lead badge in the sidebar |
| Pages | List + **section editor with live preview**: edit props per section type, reorder, hide/show, SEO, draft/published toggle, one-click *Save Changes* (publish), media picker, unsaved-changes guard |
| Modular Units | CRUD with live preview (facts, highlights, steps, gallery), published toggle, 409 on duplicate slug |
| Projects | CRUD with live preview, featured/order, type/status, gallery, video URL |
| Media Library | Multi-upload with per-image tagging dialog, tag filtering, alt text, delete (row + file), storage quota view (500 MB budget) |
| Subscribers | Newsletter subscriber list |
| Settings | Brand, theme colours/fonts, contact, socials, nav items (visibility/order/CTA), footer, SEO defaults |

Admin chrome: collapsible icon-rail sidebar (persisted), idle-session warning with "Stay Signed In", screen-wide crash boundary so one bad record can't white-screen the app.

### Backend hardening

bcrypt + per-account lockout (5 fails → 15 min), IP rate limit on login, sliding JWT renewal with a hard 8 h session cap, `tokenVersion` global sign-out, custom-header CSRF check on all admin mutations, zod-validated env (process exits with field errors if invalid), graceful shutdown, structured pino logs with request ids.

---

## 5. API surface

| Mount | Auth | Endpoints |
|---|---|---|
| `/api/health` | — | `GET /` liveness + db state |
| `/api/public` | — | `GET settings`, `pages/:slug`, `units`, `units/:slug`, `projects`, `projects/:slug`, `testimonials` · `POST leads`, `newsletter` |
| `/api/auth` | — / cookie | `POST login`, `POST logout`, `GET me` |
| `/api/admin` | cookie + CSRF header | `GET dashboard` · `GET/PUT settings` · `GET pages`, `GET/PUT pages/:slug`, `PATCH pages/:slug/status` · `GET/POST units`, `PUT/DELETE units/:id` · `GET/POST projects`, `PUT/DELETE projects/:id` · `GET leads`, `GET leads/stats`, `PATCH/DELETE leads/:id` · `GET subscribers` · `GET/POST media`, `DELETE media/:id` · `GET storage` |

Errors are always `{ error: { code, message, details? } }`.

---

## 6. Data model (MongoDB / ER structure)

Eight collections. There are **no hard `ref`s or population** — collections are linked *softly* by slug, URL or path string, which keeps documents self-contained and lets the API match the frontend mocks exactly.

```mermaid
erDiagram
    users {
      string email U
      string passwordHash
      string role "[admin]"
      number tokenVersion
      date lockUntil
    }
    sitesettings {
      string key U "= 'site' (singleton)"
      subdoc brand "name, logoUrl, faviconUrl, tagline"
      map theme "runtime CSS variables"
      subdoc contact "phone, email, address, mapUrl"
      subdoc social "instagram, youtube, facebook"
      array nav_items "{ label, path, visible, order }"
      subdoc footer "columns, legal, copyright"
      subdoc seoDefaults "titleTemplate, description, ogImage"
    }
    pages {
      string slug U
      string title
      array sections "{ id, type, visible, order, props }"
      string status "[draft | published]"
      subdoc seo
      date updatedAt
    }
    units {
      string slug U
      string name
      subdoc heroImage "{ url, alt }"
      array gallery "{ url, alt }"
      array facts "{ label, value }"
      array steps "{ title, description }"
      array highlights
      number order
      boolean published
      subdoc seo
    }
    projects {
      string slug U
      string title
      string type
      string status "[completed | under construction]"
      subdoc heroImage "{ url, alt }"
      array gallery "{ url, alt }"
      string videoUrl
      boolean featured
      number order
      boolean published
      subdoc seo
    }
    media {
      string url U "/images/uploads/<file>"
      string alt
      array tags "page/module names + 'upload'"
      string origin "[local | upload]"
      string uploadedBy "user id"
    }
    leads {
      string name
      string email
      string projectType
      string status "[new | contacted | closed]"
      string notes
      string source
    }
    subscribers {
      string email U
      string source
    }

    sitesettings ||--o{ pages : "nav.items.path -> /<slug> (label + draft sync)"
    pages }o--|| media : "section props image.url"
    units }o--|| media : "heroImage.url, gallery.url"
    projects }o--|| media : "heroImage.url, gallery.url"
    users ||--o{ media : "uploadedBy (id string)"
```

**Collection notes**

| Collection | Notes |
|---|---|
| `users` | Admin accounts only. Unique indexed `email`; bcrypt hash; 5 failed logins lock for 15 min; bumping `tokenVersion` invalidates all sessions. |
| `sitesettings` | Singleton (`key: "site"`). Theme is a free-form `Record<string,string>` consumed as CSS variables. Nav visibility is reconciled against page drafts on every public read. |
| `pages` | The page builder. `sections[].type` is one of 17 enum section types (`hero`, `pageHero`, `aboutIntro`, `unitCarousel`, `featureListWithImage`, `stepsRow`, `threeColumnFeatures`, `projectsTeaser`, `quoteBar`, `quoteBand`, `newsletter`, `finalCta`, `richText`, `imageTextRow`, `faq`, `cardsGrid`, `testimonials`); `props` is flexible per type. `updatedAt` is set manually (Mongoose timestamps off) so seeded docs round-trip unchanged. |
| `units` | Modular unit catalogue (ADUs, stairwells, bathrooms…). Unique indexed `slug`; ordered + published flags drive the public hub. |
| `projects` | Portfolio. Unique indexed `slug`; `featured` pins to the home teaser; `type` feeds the public filter. |
| `media` | One row per uploaded/seeded file; `url` is unique and doubles as the join key used inside unit/project/page image fields. |
| `leads` | Contact-form captures; forced to `status: "new"` on submission, admins track outcome + notes. |
| `subscribers` | Newsletter list; unique email, upsert on subscribe. |

Indexes in use: unique on `users.email`, `subscribers.email`, `media.url`, `sitesettings.key`, and `slug` on `pages`/`units`/`projects` (plus app-level 409 pre-checks for friendly duplicate-slug errors).

---

## 7. Getting started

```bash
npm install                      # workspaces: frontend + backend

# backend/.env   (see backend/.env.example)
#   MONGODB_URI=...              # required for data routes + seed
#   JWT_SECRET=...               # required for auth (>= 16 chars)
#   CLIENT_ORIGIN=http://localhost:5173

npm run seed                     # idempotent: pages, units, projects, settings, media rows
npm run create-admin             # ADMIN_EMAIL / ADMIN_PASSWORD from .env
npm run dev                      # frontend :5173 (proxies /api + /images/uploads → :5000)
npm run dev:backend              # API only, :5000
```

Root scripts: `build`, `build:backend`, `lint`, `typecheck`, `preview`, `secrets:scan` (gitleaks), `hooks:install`.

**Checks before commit:** `npm run lint` and `npm run build` (frontend: `tsc -b` + vite) — a pre-commit hook scans staged files for secrets.

---

## 8. Documentation map

| Doc | Contents |
|---|---|
| `readycube-site-spec.md` | Page-by-page content & UI/UX spec, palette, image asset map |
| `readycube-mern-stack-plan.md` | Stack rationale, 3-tier architecture, data model plan, build order |
| `frontend-integration-plan.md` / `backend-integration-plan.md` | Integration contracts and phase plans per tier |
| `frontend-integration-log.md` / `backend-integration-log.md` | Append-only journals of every integration step, decision and fix |
| `frontend/README.md`, `backend/README.md` | Per-package details |
