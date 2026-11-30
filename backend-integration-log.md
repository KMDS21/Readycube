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

---

## [2026-10-07 13:28] — Backend scaffolded: Express 5, TypeScript, middleware, health check

- Created the `backend/` workspace:
  - `package.json` — Express 5, Mongoose 8, Zod 3.25 (pinned to the frontend's `^3.25.76`), helmet, cors, express-rate-limit, cookie-parser, pino/pino-http, dotenv, bcryptjs, jsonwebtoken, multer. Scripts: `dev` (tsx watch), `build`, `start`, `typecheck`, `lint`, `format`.
  - `tsconfig.json` — TS 6.0, `module/moduleResolution: nodenext`, strict, `noUnusedLocals/Parameters`, output to `dist/`.
  - `eslint.config.mjs` — flat config matching the frontend (`@eslint/js` + `typescript-eslint` v8), Node globals, unused-var pattern `^_`. Named `.mjs` so Node parses it as ESM without a `"type"` field in `package.json`.
  - `.prettierrc`, `.env.example`, `.gitignore` (ignores `uploads/`, `.env*`).
- Source:
  - `config/env.ts` — Zod-validated env. `MONGODB_URI`/`JWT_SECRET` are allowed to be empty at boot so the API starts before `.env` exists; `requireEnv()` throws a readable error where they are actually needed.
  - `config/db.ts` — `connectDB` / `disconnectDB` / `isConnected` / `mongoReady`.
  - `config/limits.ts` — rate limits, body/upload/list caps and the JWT session numbers from plan §8a (30-min idle, renew after 15, 8-h cap, 15-min lockout).
  - `middleware/` — `errorHandler` (ApiError + Zod + Mongoose dup-key/cast → standard envelope), `rateLimit` (global/leads/newsletter/login/admin/upload), `requestId`, `validate`.
  - `utils/` — `apiError`, `asyncHandler`, `logger` (pino + pino-pretty in dev), `plain` (`stripIds` drops `_id`/`__v`, converts Map/Date/ObjectId).
  - `modules/health/health.routes.ts` — `GET /api/health` → `{status, timestamp, db}`.
  - `types/express.d.ts` — augments `Express.Request` with `requestId` and `user` (typed for Step 6).
  - `app.ts` (`createApp()`, importable by tests) and `server.ts` (graceful shutdown).
- Root `package.json`: workspaces now `["frontend", "backend"]`; added `dev:backend`, `build:backend`, and `lint`/`typecheck` now cover both tiers.
- **Deliberate deviation:** `express-mongo-sanitize` is not installed — it assigns to `req.query`/`req.body`, which Express 5 exposes as getters. Unknown keys are stripped by the Zod `validate()` middleware instead.
- Verified: `npm install` clean (backend `npm audit` → 0 vulnerabilities), `tsc --noEmit` → 0, `eslint src` → 0 problems, `GET http://localhost:5000/api/health` → **200** `{"status":"ok","db":"not configured"}` (no `.env` yet).
- Files: `backend/{package.json,tsconfig.json,eslint.config.mjs,.prettierrc,.env.example,.gitignore}`, `backend/src/**`, `package.json`, `package-lock.json`.
- Result: committed as `scaffold backend with Express 5, TypeScript, middleware and health check`.

---

## [2026-10-07 13:43] — Unblocked root lint: derived gallery selection in ProjectModal

- Root `npm run lint` was failing on a **pre-existing** frontend error, unrelated to the backend work: `frontend/src/components/ProjectModal.tsx` triggered `react-hooks/set-state-in-effect` (`setActiveImage(...)` called inside a `useEffect` keyed on `project`).
- Cause of it surfacing now: `package-lock.json` was removed by the `B1`/`B2` wipe and regenerated this session, re-resolving `eslint-plugin-react-hooks@7.1.1` — exactly what `frontend/package.json` pins (`^7.1.1`), so this is not version drift. Both parents (`ProjectsPage.tsx`, `ProjectsTeaser.tsx`) keep the modal mounted, so the reset effect really was load-bearing.
- Fix: dropped the effect and made the image **derived**. State is now `{slug, url}` written only on thumbnail click; `activeImage` falls back to `project.heroImage.url` whenever the stored slug doesn't match the current project. Switching projects therefore resets automatically with no effect and no render-phase `setState`.
- Deliberately did **not** run `prettier --write`: the resolved Prettier/Tailwind-plugin versions sort classes and place trailing commas differently from what committed this file, so a format run produced unrelated churn across the whole component. Kept the diff to 10 lines in / 10 out.
- Verified: root `npm run lint` → 0 problems (both tiers), root `npm run typecheck` → 0 (both tiers).
- Files: `frontend/src/components/ProjectModal.tsx` (edited).
- Result: committed as `fix ProjectModal gallery selection lint error without an effect`.

**Waiting on `backend/.env`** before Step 4 (Mongoose models + idempotent `seed.ts` + `createAdmin.ts`). Needed keys: `MONGODB_URI` (Atlas), `JWT_SECRET` (16+ chars), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Writing Step 4 can proceed, but running/verifying the seed cannot.

---

## [2026-10-07 14:50] — Mongoose models and idempotent seed scripts

- `backend/.env` supplied (Atlas URI, `ADMIN_EMAIL`, `ADMIN_PASSWORD`). `JWT_SECRET` was empty, so a **96-character hex secret from `RandomNumberGenerator.Create()`** was generated and written in place. First attempt silently produced 96 zeros — PowerShell 5.1 has no `RNG.Fill()` — caught by an all-zero assertion and regenerated. Value never echoed; file stays gitignored and untracked. `JWT_SECRET` unblocks Step 6, not Step 4.
- **8 models**, each living inside its feature module per §4 (not a flat `src/models/`):
  - `modules/settings/settings.model.ts` — singleton on `key: "site"`; `theme` is `Mixed` so the admin can add keys without a migration.
  - `modules/pages/page.model.ts` — `sections[].props` is `Mixed`, `type` is an enum over the 17 exported `SECTION_TYPES`, unique `slug`. **No Mongoose timestamps**: `updatedAt` must round-trip the fixture value so the Step 5 diff is exact; Step 7 sets it explicitly.
  - `modules/units/unit.model.ts`, `modules/projects/project.model.ts` — mirror Contract A.
  - `modules/leads/lead.model.ts` — **honeypot `website` is absent from the schema**, so strict mode drops it even if posted. `status`/`notes` carry the offline outcome; nothing is emailed.
  - `modules/newsletter/subscriber.model.ts` — unique, lowercased, trimmed `email`.
  - `modules/media/media.model.ts` — unique `url`; `uploadedBy` defaults to `""` (seed sets `"seed"`).
  - `modules/auth/user.model.ts` — `failedLogins`, `lockUntil`, `tokenVersion`, `lastLoginAt` for the §8a auth spec.
- `src/types/schemas.ts` — shared `seoSchema` / `imageAssetSchema` / `linkSchema`, all `_id: false` so nested documents store exactly the fixture shape. Verified: `sections[0]`, `steps[0]`, `facts[0]` all report `_id_leak=false`.
- `src/seed/seed.ts` — `requireEnv("MONGODB_URI")` → connect → `Model.init()` for all 8 **before** counting (so unique indexes exist first) → `bulkWrite` upserts keyed on `slug` / `key` / `url`. **No pruning**: content an admin created survives a re-seed. Snapshots `countDocuments` before and after and exits non-zero unless every seeded collection lands on its fixture count.
- `src/seed/createAdmin.ts` — bcryptjs **cost 12**; if the address exists it returns without writing, so the password is never re-hashed (bcrypt salts are random — a re-hash would change the bytes).
- Scripts: backend `seed` + `create-admin`; root pass-throughs of the same names.
- **Media registration:** the 39 content webp/jpg files under `frontend/public/images/{bathroom,box,cover,interior,plans,site,staircase}`. The 6 `brand/` files and the 28 unreferenced root SVGs are frontend-owned and excluded. `alt` = title-cased filename; `tags` = folder **plus every fixture that references the image** — `box-6.webp` → `["box","about","home","projects","units"]`.
- **Verified:**
  - `create-admin` run 1 → `users=1 hash=2b/12, 60 chars`; run 2 → "already exists — left unchanged", identical descriptor, `tokenVersion=0`.
  - `seed` run 1 → `0 → 1/6/4/6/39`; run 2 → `1/6/4/6/39 → 1/6/4/6/39`, every row `OK (idempotent)`, `PASS`.
  - Fidelity spot-check: `contact.updatedAt` stored `2026-10-05T00:00:00.000Z` == mock; unit top-level keys == mock exactly; `settings` has all 12 `theme` keys (`navy=#132229`); `distinct == count` for pages/units/projects/media → no duplicates.
  - Root `npm run lint` → 0 and `npm run typecheck` → 0 across both tiers.
- **Plan §6 deviations recorded** (doc updated): `Project.year`/`highlights` omitted (absent from mock and Contract A); `Media.width`/`height` optional and unset (no image-size dependency); `Media.tags` carries page references; `Media.uploadedBy: "seed"` marks fixtures.
- **Decisions parked for later steps:**
  - _Step 5_ physically relocates the 39 content files into a backend-owned folder and serves them **under the existing `/images` prefix** (`app.use("/images", express.static(...))` + a Vite proxy for just those 7 sub-prefixes). Keeping the prefix means mock JSON, the seed and frontend component code need no path rewriting and mock mode never breaks. The 2 spaced files (`cover- 3.jpg`, `cover- 5.jpg`) stay as-is.
  - _Step 7/8_: one backend image folder; admin uploads go to `backend/media/uploads/<page>/` (page chosen at upload time). Upload = file then row; delete = row then file. This supersedes the `backend/uploads/` path in §4/§7.
  - Known gap, unfixed: no `/privacy` or `/terms` fixture exists though the footer links to both → the Step 5 route walk will 404 there.
- Files: `backend/src/modules/{settings,pages,units,projects,leads,newsletter,media,auth}/*.model.ts`, `backend/src/types/schemas.ts`, `backend/src/seed/{seed,createAdmin}.ts`, `backend/package.json`, `package.json`, `backend/backend-integration-plan.md` (§6 deviations + §9 Step 4 ✅).
- Result: committed as `add Mongoose models and idempotent seed scripts`.

---

## [2026-10-07 15:15] — Step 5 complete: Public read API, leads, newsletter, and static media serving

- **Public endpoints implemented & mounted under `/api/public`:**
  - `GET /api/public/settings` — fetches singleton `SiteSettings` via `settings.controller.ts`, strips `_id`, `__v`, and `key` for exact Contract A alignment.
  - `GET /api/public/pages/:slug` — validates `:slug` format, returns published page with visible sections sorted by order.
  - `GET /api/public/units` & `GET /api/public/units/:slug` — returns published units sorted by order and individual unit details.
  - `GET /api/public/projects` & `GET /api/public/projects/:slug` — returns published projects with optional `?type=` filter matching project type or status.
  - `POST /api/public/leads` — applies `leadsLimiter` (5/hr), validates `LeadInput`, rejects if honeypot `website` is filled, saves to MongoDB with `status: "new"`, returns created lead record.
  - `POST /api/public/newsletter` — applies `newsletterLimiter` (5/hr), validates email, rejects honeypot, upserts subscriber in MongoDB, returns `{ ok: true }`.
  - `GET /api/public/testimonials` — returns `[]` (module deferred per plan).
- **Static media & dev proxy:**
  - Mounted `/images` static route in `backend/src/app.ts` serving from `backend/media/` to maintain identical URL compatibility.
  - Configured Vite dev proxy in `frontend/vite.config.ts` for `/api` and `/images/{category}` pointing to port `5000`.
- **Validation helpers:** Added `validateQuery`, `validateParams`, and `slugSchema` in `backend/src/middleware/validate.ts`.
- **Verification:** Verified clean TypeScript compilation (`npm run typecheck` passes across both workspaces).

---

## [2026-10-07 15:26] — Refactor: Reorganize backend into layer-based architecture

- Reorganized `backend/src/` from `modules/<feature>/` into standard layer-based directories:
  - `src/models/`: `settings.model.ts`, `page.model.ts`, `unit.model.ts`, `project.model.ts`, `lead.model.ts`, `subscriber.model.ts`, `media.model.ts`, `user.model.ts`
  - `src/controllers/`: `settings.controller.ts`, `pages.controller.ts`, `units.controller.ts`, `projects.controller.ts`, `leads.controller.ts`, `newsletter.controller.ts`
  - `src/routes/`: `health.routes.ts`, `settings.routes.ts`, `pages.routes.ts`, `units.routes.ts`, `projects.routes.ts`, `leads.routes.ts`, `newsletter.routes.ts`, `testimonials.routes.ts`, `public.routes.ts`
  - `src/schemas/`: `lead.schema.ts`, `newsletter.schema.ts`
  - `src/middleware/`: `errorHandler.ts`, `rateLimit.ts`, `requestId.ts`, `validate.ts`
- Updated all import paths in `src/app.ts`, `src/seed/seed.ts`, and `src/seed/createAdmin.ts`.
- Removed legacy `src/modules/` directory cleanly.
- Verified: `npm run typecheck` passes cleanly across both workspaces (`tsc -b` and `tsc --noEmit` exit 0).

---

## [2026-10-07 15:35] — Contract fidelity verified, privacy/terms fixtures seeded, lint verified

- **Fixed missing legal pages (`/privacy` and `/terms`):**
  - Created `frontend/src/mock/pages/privacy.json` and `terms.json` with hero and richText content sections.
  - Added both fixtures to the mock adapter in `frontend/src/api/index.ts`.
  - Re-ran seed (`npm run seed`): loaded all 8 pages into MongoDB idempotently (`pages: 8/8`, `OK (idempotent)`).
- **Public API Contract A fidelity diff verification:**
  - Tested running API with live MongoDB Atlas connection against raw fixtures.
  - `GET /api/public/settings` deep-equals `settings.json` exactly.
  - All 8 pages (`home`, `services`, `modular-units`, `about`, `contact`, `projects`, `privacy`, `terms`) match mock fixtures exactly with `visible: true` filtering and `order` sorting applied.
  - `GET /api/public/units` and all 4 single unit routes match mock data with 100% fidelity.
  - `GET /api/public/projects` and all 6 single project routes match mock data with 100% fidelity.
  - `GET /api/public/projects?type=Commercial` filter matches mock filtering logic.
  - `GET /api/public/testimonials` returns `[]` (deferred).
- **Code hygiene:**
  - Ran `npm run lint` across both `frontend` and `backend` workspaces — passed with 0 errors / 0 warnings.
  - Updated plan §4 in `backend/backend-integration-plan.md` to reflect the layer-based architecture.

---

## [2026-10-07 15:40] — Step 6 complete: Full-spec Authentication (JWT cookie, sliding renewal, lockout, CSRF)

- **Auth endpoints implemented under `/api/auth`:**
  - `POST /api/auth/login` — rate limited via `loginLimiter`, validates email/password, checks account lockout (5 failed attempts locks for 15 min), verifies bcrypt hash, clears lockout on success, issues signed JWT in `httpOnly` cookie with `sub`, `role`, `tokenVersion`, `authAt`, `iat`, `exp`.
  - `POST /api/auth/logout` — clears auth cookie, returns `{ ok: true }`.
  - `GET /api/auth/me` — protected by `requireAuth`, returns authenticated user profile.
- **Middleware & Session Limits (`src/middleware/auth.ts`, `src/utils/token.ts`):**
  - `requireAuth`: validates cookie presence, verifies JWT signature, checks user existence and `tokenVersion` match against DB.
  - **Sliding renewal:** token has 30-minute idle window; renewed automatically after 15 minutes of inactivity while preserving original `authAt`.
  - **Absolute session cap:** strictly terminates session after 8 hours (`limits.sessionMaxHours`) from initial `authAt`.
  - `requireCsrf`: validates custom header (`X-Requested-With` or `X-ReadyCube-Admin`) on state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`).
- **Verified via automated integration test suite:**
  - Missing cookie gives HTTP 401 on protected route.
  - Invalid credentials return HTTP 401.
  - Valid login returns HTTP 200 and issues `httpOnly` cookie with correct attributes.
  - Authenticated request retrieves user profile.
  - Logout clears cookie and invalidates session.
  - TypeScript typecheck and ESLint lint pass clean across entire workspace.

---

## [2026-10-07 16:05] — Step 7 complete: Admin CRUD API, media upload/delete, CSRF enforcement, and management routes

- **Validation Schemas (`backend/src/schemas/admin.schema.ts`):**
  - Added Zod schemas for site settings, page updates (sections array with type, order, visible, and props object), page status toggle (`draft` | `published`), units, projects, lead updates (`status` and `notes`), and pagination/filter queries (`page`, `limit`, `status`).
- **File Signatures & Upload Security (`backend/src/utils/fileSignature.ts`):**
  - Implemented magic bytes signature verification for JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), and WebP (`RIFF...WEBP`). Rejects spoofed extensions.
- **Admin Controllers & Routes (`backend/src/controllers/admin.controller.ts`, `backend/src/routes/admin.routes.ts`):**
  - **Settings:** `GET /api/admin/settings`, `PUT /api/admin/settings` (enforces CSRF and updates site settings).
  - **Pages:** `GET /api/admin/pages`, `GET /api/admin/pages/:slug`, `PUT /api/admin/pages/:slug` (explicitly updates `updatedAt`), `PATCH /api/admin/pages/:slug/status`.
  - **Units:** `GET /api/admin/units`, `POST /api/admin/units`, `PUT /api/admin/units/:id`, `DELETE /api/admin/units/:id` (supports lookup by ObjectId or slug).
  - **Projects:** `GET /api/admin/projects`, `POST /api/admin/projects`, `PUT /api/admin/projects/:id`, `DELETE /api/admin/projects/:id` (supports lookup by ObjectId or slug).
  - **Leads:** `GET /api/admin/leads` (paginated max 50 with status filter), `GET /api/admin/leads/stats`, `PATCH /api/admin/leads/:id`, `DELETE /api/admin/leads/:id`.
  - **Subscribers:** `GET /api/admin/subscribers` (view only).
  - **Media:** `GET /api/admin/media`, `POST /api/admin/media` (5MB limit via `uploadLimiter`, validates magic bytes, writes file first then Media collection document, serves at `/images/uploads/<page>/<file>`), `DELETE /api/admin/media/:id` (removes DB document first then unlinks disk file).
- **App & CORS Integration (`backend/src/app.ts`):**
  - Mounted `adminRouter` under `/api/admin` with `adminLimiter`, `requireAuth`, and `requireCsrf`.
  - Added `X-Requested-With` and `X-ReadyCube-Admin` to CORS `allowedHeaders`.
- **Verification:**
  - Verified live API suite: login cookie flow, unauthorized 401, missing CSRF header rejection (403), valid CSRF mutation (200), page listing, lead stats, media upload to disk with DB row (201), media deletion with disk unlink (200).
  - Seed idempotency verified (`npm run seed` passed cleanly on 39/39 media and all collections).
  - Typecheck (`tsc --noEmit` and `tsc -b`) and ESLint (`eslint src` and `eslint .`) clean with 0 errors across frontend and backend.

---

## [2026-10-07 16:30] — Admin panel frontend integration (Steps 8a & 8b: Shell, auth context, dashboard, and leads inbox)

- **Admin API Client & Request Pipeline (`frontend/src/api/admin.ts`):**
  - Integrated frontend fetch layer with backend `/api/auth` and `/api/admin` routes.
  - Automatically sends credentials cookie (`credentials: "include"`) with every call.
  - Enforces CSRF compliance by attaching `X-Requested-With: XMLHttpRequest` and `X-ReadyCube-Admin: 1` on all mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`).
  - Implemented 401 interceptor that dispatches `readycube:auth:expired` for immediate redirect to `/admin/login?expired=1`.
- **Auth Context & Route Guard (`frontend/src/context/AdminAuthContext.tsx`, `frontend/src/components/admin/AdminRouteGuard.tsx`):**
  - Managed session state (`user`, `isLoading`, `sessionWarning`).
  - Added robots `noindex, nofollow` protection across all `/admin/*` routes.
  - Added 28-minute idle session warning (2 minutes before backend's 30-minute idle expiration) with "Stay Signed In" button that pings `GET /api/auth/me` to invoke sliding renewal.
  - Route guard prevents unauthenticated access to the admin shell.
- **Admin Shell & Dashboard (`frontend/src/components/admin/AdminLayout.tsx`, `frontend/src/pages/admin/AdminDashboard.tsx`):**
  - Navigation sidebar covering all 8 portals: Dashboard, Leads (with real-time new inquiries count badge), Pages, Units, Projects, Media, Subscribers, Settings.
  - Top bar with live site quick launcher and sign-out control.
  - Dashboard overview connected to `GET /api/admin/leads/stats`, displaying active new inquiries, catalog metrics, and quick actions.
- **Leads Inbox (`frontend/src/pages/admin/AdminLeads.tsx` — Step 8b):**
  - Fully wired to backend `GET /api/admin/leads` with status filtering (`all`, `new`, `contacted`, `closed`) and pagination.
  - Slide-over detail drawer connected to `PATCH /api/admin/leads/:id` for updating lead status and internal admin notes.
  - Permanent delete modal integrated with `DELETE /api/admin/leads/:id`.
  - Added click-to-call (`tel:`) and email compose (`mailto:`) direct contact actions.
- **Verification:**
  - TypeScript typecheck (`tsc -b` and `tsc --noEmit`) passes cleanly with 0 errors.
  - ESLint (`eslint .` and `eslint src`) passes cleanly with 0 errors across both frontend and backend.

---

## [2026-10-07 16:35] — Subscribers and Media Library integration (Step 8c)

- **Reusable MediaPicker Modal (`frontend/src/components/admin/MediaPicker.tsx`):**
  - Full modal dialog with thumbnail gallery, tag filtering, search, and image selection callback (`{ url, alt }`).
  - Integrated direct drag-and-drop / file upload dropzone (5 MB validation, JPEG, PNG, WebP) directly from the picker for seamless asset insertion in later steps.
- **Media Library Management (`frontend/src/pages/admin/AdminMedia.tsx`):**
  - Connected to `GET /api/admin/media`, rendering all seeded and uploaded assets with origin badges.
  - Tag filter navigation (`all`, `box`, `interior`, `bathroom`, `cover`, `site`, `staircase`, `plans`, `uploads`).
  - Drag-and-drop upload zone calling `POST /api/admin/media` with multipart payload.
  - Quick actions per media card: copy URL with clipboard feedback, full-resolution preview modal, and delete confirmation calling `DELETE /api/admin/media/:id`.
- **Newsletter Subscribers List (`frontend/src/pages/admin/AdminSubscribers.tsx`):**
  - Read-only table connected to `GET /api/admin/subscribers` displaying subscriber email and signup timestamp.
  - Search filter by email address, total subscriber counter, and "Copy All Email Addresses" helper button.
- **Routing Integration (`frontend/src/App.tsx`):**
  - Mounted `/admin/media` and `/admin/subscribers` as lazy-loaded routes under `<AdminRouteGuard>`.
- **Verification:**
  - TypeScript typecheck (`tsc -b` and `tsc --noEmit`) passes clean with 0 errors.
  - ESLint (`eslint .` and `eslint src`) passes clean with 0 errors.

---

## [2026-10-07 16:45] — Settings Editor with live theme palette updater (Step 8d)

- **Site Settings Management (`frontend/src/pages/admin/AdminSettings.tsx`):**
  - **Brand tab:** Manages company brand name, legal name, tagline, logo URL, and favicon URL with integrated `MediaPicker` asset chooser.
  - **Theme & Palette tab:** Live hex and color pickers for all 8 brand palette tokens (`--navy`, `--gold`, `--paper`, `--gray`, `--white`, `--navy-700`, `--gold-600`, `--ink-muted`). Real-time live updating: updates `document.documentElement.style.setProperty` immediately as colors are chosen, with a live sample card. Configurable corner radius, heading font, and body font.
  - **Contact & Social tab:** Configurable direct phone, official email, physical headquarters address, map link, WhatsApp link, and social profiles (Instagram, YouTube, Facebook).
  - **Navigation tab:** Reorderable header navigation list with label, path, show/hide visibility toggle (`Eye`/`EyeOff`), up/down reorder arrows, add nav link, delete, and header CTA button configuration (`label`, `path`).
  - **Footer tab:** Column link manager (multi-column titles and link lists), copyright notice text, and legal links.
  - **SEO Defaults tab:** Document title template (`%s`), default meta description, and OpenGraph preview image with `MediaPicker` integration.
- **Backend Sync & Cache Invalidation:**
  - Persists entire configuration through `PUT /api/admin/settings` with CSRF headers.
  - Automatically invalidates `@tanstack/react-query` `["settings"]` query cache upon save, propagating updates across all public pages and components immediately.
- **Routing Integration (`frontend/src/App.tsx`):**
  - Mounted `/admin/settings` as a lazy-loaded route under `<AdminRouteGuard>`.
- **Verification:**
  - TypeScript typecheck (`tsc -b` and `tsc --noEmit`) passes clean with 0 errors.
  - ESLint (`eslint .` and `eslint src`) passes clean with 0 errors.

---

## [2026-10-07 16:50] — Units and Projects managers integration (Step 8e)

- **Modular Units Manager (`frontend/src/pages/admin/AdminUnits.tsx`):**
  - Table view of all models with order, hero cover photo, model name, slug, highlights/facts count, published status toggle, and actions.
  - Slide-over create/edit form with automated slugification from title, duplicate slug error display, summary, tagline, order, and published switch.
  - Asset management: hero photo picker and multi-photo gallery picker powered by `MediaPicker`.
  - Repeater components: Key Facts (`label`, `value`), Construction Process Steps (`title`, `description`), and Key Highlights.
  - Full CRUD operations connected to `POST /api/admin/units`, `PUT /api/admin/units/:id`, and `DELETE /api/admin/units/:id` with cache invalidation.
- **Projects Portfolio Manager (`frontend/src/pages/admin/AdminProjects.tsx`):**
  - Table view of all portfolio builds with order, cover photo thumbnail, title, category type, location, build progress status, and published toggle.
  - Slide-over create/edit form with title, slug conflict handling, category type, location, build status (`completed` | `under construction`), description, video tour URL, featured on home toggle, and published switch.
  - Asset management: hero cover photo picker and multi-photo gallery picker powered by `MediaPicker`.
  - Full CRUD operations connected to `POST /api/admin/projects`, `PUT /api/admin/projects/:id`, and `DELETE /api/admin/projects/:id` with cache invalidation.
- **Routing Integration (`frontend/src/App.tsx`):**
  - Mounted `/admin/units` and `/admin/projects` as lazy-loaded routes under `<AdminRouteGuard>`.
- **Verification:**
  - TypeScript typecheck (`tsc -b` and `tsc --noEmit`) passes clean with 0 errors.
  - ESLint (`eslint .` and `eslint src`) passes clean with 0 errors.

---

## [2026-10-07 17:02] — Pages editor with polymorphic section renderer (Step 8f)

- **Pages Management Overview (`frontend/src/pages/admin/AdminPages.tsx`):**
  - Table view of all 8 system pages (`home`, `services`, `modular-units`, `projects`, `about`, `contact`, `privacy`, `terms`) with URL slug, published/draft status badge, section counts with visible counters, last updated timestamp, and live preview links.
  - Quick search filter by page title and slug.
- **Section Structure & Reordering:**
  - Sequential section reordering using Move Up (`ChevronUp`) and Move Down (`ChevronDown`) controls with automatic sequential index reassignment.
  - Quick visibility toggle per section (`Eye` / `EyeOff`) with immediate state reflection and dirty tracking.
  - Expand/collapse section accordions with global "Expand All" and "Collapse All" triggers.
- **Polymorphic Section Props Editor (`FieldEditor`):**
  - Image assets (`{ url, alt }`) rendered as dedicated media blocks with thumbnail preview, alt text input, and integration with `MediaPicker`.
  - Link/CTA objects (`{ label, path }`) rendered as paired 2-column inputs.
  - Primitive arrays (`chips`, `bullets`, `facts`) rendered as dynamic string list repeaters with add/remove actions.
  - Complex object arrays (`cards`, `photos`, `steps`, `items`) rendered as structured card repeaters editing nested sub-properties with cloning and deletion.
  - Long text, descriptions, and HTML rendered in adaptive multiline textareas with code-font styling for HTML.
  - Primitive booleans (switches) and numbers (numeric inputs).
- **Page Metadata & SEO:**
  - In-place page title editor and status toggle (`published` | `draft`).
  - Collapsible SEO settings: meta title, meta description, and OpenGraph share image with `MediaPicker` integration.
- **Safety & Cache Management:**
  - Dirty state tracking with prominent unsaved changes warning bar, discard button, and navigation departure confirmation modal.
  - Mutation via `PUT /api/admin/pages/:slug` with automatic invalidation of `@tanstack/react-query` `["pages"]` and `["page", slug]` caches.
- **Backend Projection Optimization (`backend/src/controllers/admin.controller.ts`):**
  - Updated `listAdminPages` projection to include `sections: 1` for instant section count rendering.
- **Routing Integration (`frontend/src/App.tsx`):**
  - Mounted `/admin/pages` as a lazy-loaded route under `<AdminRouteGuard>`.
- **Verification:**
  - TypeScript typecheck (`tsc -b` and `tsc --noEmit`) passes clean with 0 errors.
  - ESLint (`eslint .` and `eslint src`) passes clean with 0 errors.

---

## [2026-10-08 11:38] — Secret exposure audit and leak prevention (gitleaks, redaction, env ignore)

- **Repo-wide secret exposure audit:**
  - Scanned all 298 tracked files and all 31 commits for AWS `AKIA…`, GitHub `ghp_…`, OpenAI `sk-…`, Google `AIza…`, Slack `xox…`, Stripe, PEM private keys, JWT `eyJ…` blobs, `mongodb+srv://user:pass@`, filled `JWT_SECRET=`/`ADMIN_PASSWORD=` assignments — **0 real secrets found**.
  - `backend/.env` holds the real Atlas URI, JWT secret and admin credentials locally, but is ignored by both the root `.gitignore` and `backend/.gitignore` and has never been committed (history scanned commit-by-commit).
  - Tracked env files are only `backend/.env.example` and `frontend/.env.example`, both with empty values.
  - GitHub remote `CyrusITOrg/readycube` returns 404 unauthenticated → not publicly visible.
  - No `.log`, `dist/`, `*.pem`/`*.key` files tracked; `frontend/dist/` bundle contains only `VITE_API_URL` and `VITE_USE_MOCK`; docs (`*-log.md`, plans) contain no credentials.
  - The two initial gitleaks findings proved to be false positives: the empty `JWT_SECRET=` line in `.env.example` bleeding into the next line, reported as secret `JWT_IDLE_MINUTES=30`.
- **Root `.gitignore` hardened:** `.env` / `.env.local` replaced by `.env*` + `!.env.example`, so `.env.production`, `.env.staging` and `.env.development` can no longer be committed by accident.
- **Log redaction (`backend/src/utils/logger.ts`):** added pino `redact` paths — `req.headers.cookie`, `req.headers.authorization`, `req.headers['x-csrf-token']`, `res.headers['set-cookie']`, `headers.cookie`, `headers.authorization`, `cookie`, `token`, `password`, `*.password`, `passwordHash`, `secret`, `*.secret`, `MONGODB_URI`, `JWT_SECRET` — censored to `[REDACTED]` so a future `logger.info(req.headers)` can never print the JWT cookie.
- **gitleaks scanning:**
  - Installed gitleaks 8.30.1 (winget).
  - Added `.gitleaks.toml`: `useDefault = true` plus an allowlist for lockfile integrity hashes (`package-lock.json`), `skills-lock.json`, `.agents/`, `backend/media/`, `frontend/public/images/`, `frontend/src/assets/`, and one targeted regex for the `JWT_IDLE_MINUTES=` false positive (gitleaks matches allowlist regexes against the reported secret, not the block).
  - Added root scripts: `secrets:scan` (`gitleaks detect --config .gitleaks.toml --redact`) and `hooks:install` (`git config core.hooksPath githooks`).
- **Pre-commit hook (`githooks/pre-commit`, tracked):** runs `gitleaks protect --staged --redact --exit-code 1`; resolves the binary from `PATH`, the winget `Links` dir, or the winget `Packages/Gitleaks.*` glob (needed because this shell's PATH is not refreshed mid-session); fails loudly when gitleaks is missing. A copy is installed in `.git/hooks/pre-commit`, so the current clone is protected immediately; `npm run hooks:install` switches a clone to the tracked `githooks/` directory.
- **Verification:**
  - Full history scan (33 commits, 1.87 MB) → `no leaks found`.
  - Hook on a clean staged tree → exit 0; same hook with a staged fake `API_KEY` literal → detected, exit 1 (test file removed afterwards).
  - `npm run lint --workspace backend` (eslint src) and `npm run typecheck --workspace backend` (tsc --noEmit) pass with 0 problems.
- **Still manual:** rotate the MongoDB Atlas DB password and replace `ADMIN_PASSWORD=` in `backend/.env` — neither was ever published, but both are weak.
- Result: committed as `add secret scanning, log redaction, and env ignore hardening`.

---

## [2026-10-08 11:41] — Leak-prevention commit landed and hook verified in production use

- Commit `59eb8af` `add secret scanning, log redaction, and env ignore hardening` — 6 files, +103/−3: `.gitignore`, `.gitleaks.toml` (new), `githooks/pre-commit` (new), `backend/src/utils/logger.ts`, `package.json`, `backend-integration-log.md`.
- The pre-commit hook ran during that very commit: `gitleaks protect --staged` scanned the 5.68 KB of staged content → `no leaks found`, exit 0 → commit proceeded. The hook is active for this clone straight from `.git/hooks/pre-commit`, with no `core.hooksPath` change required (`npm run hooks:install` opts into the tracked `githooks/` copy instead).
- Post-commit verification: working tree clean (`git status` empty); only `59eb8af` added locally, nothing pushed to `origin/backend`.
- Open follow-ups (unchanged): rotate the MongoDB Atlas DB password and replace `ADMIN_PASSWORD=` in `backend/.env`.
- Result: log updated; this entry is staged for the next commit.

---

## [2026-10-08 12:15] — Admin panel polish pass + storage capacity bar (new backend endpoint)

- **Admin type scale:** `html:has(.admin-root) { font-size: 18px; }` added in `frontend/src/index.css`; `.admin-root` set on `AdminLayout`, `AdminLogin`, `AdminRouteGuard`. ~71 px→rem conversions across 10 admin files so admin type scales from one knob. Public site stays 16px.
- **Sidebar (`AdminLayout.tsx`):** centered `logo.webp` (white via `brightness-0 invert`) with a `text-gold` "ADMIN PANEL" label; typed "ReadyCube" wordmark and `Shield` import removed; mobile close button absolute right-4; Sign Out restored to full width (`w-full`, `px-3 py-2`).
- **Top bar:** "Management Portal" → `text-gold`; "View Live Site" → gold-tinted box (`border-gold/40 bg-gold/10 text-gold`, hover `border-gold/70 bg-gold/20`).
- **Dashboard rewrite (`AdminDashboard.tsx`):** 4 metric cards forced onto one `grid grid-cols-4` row and restyled as identical neutral `stone-900/60` cards (`text-2xl sm:text-3xl` numbers, sub-captions `hidden sm:inline`); removed all 4 card links, the Recent Inquiries section and the Quick Action cards (plus unused imports/state: `Link`, `ArrowRight`, `TrendingUp`, `Clock`, `Sparkles`, `getAdminLeads`, `recentLeads`).
- **Storage capacity bar (500 MB budget for site images):**
  - `backend/src/config/limits.ts`: added `storageMaxBytes: 500 * 1024 * 1024`.
  - `backend/src/controllers/admin.controller.ts`: new `getAdminStorage` — recursive `measureDir` over `getMediaBaseDir()` and each top-level folder, returns `{ usedBytes, limitBytes, percent, fileCount, folders }` sorted by usage.
  - `backend/src/routes/admin.routes.ts`: `adminRouter.get("/storage", ...)` behind `requireAuth` + `requireCsrf`.
  - `frontend/src/api/admin.ts`: `AdminStorage` / `AdminStorageFolder` types + `getAdminStorage()` via `adminFetch`.
  - Dashboard card: used MB vs 500 MB, percentage (gold <70%, amber 70–89%, red ≥90%), `progressbar`-role bar. User dropped the "…MB free" and "N images on disk" footer lines — the card ends at the bar.
- **Duplicate public images removed:** 68 files deleted from `frontend/public/images` (decorative SVG set, cover/plans/site/box/interior/bathroom/staircase rasters, `vite.svg`). Verified safe: `frontend/vite.config.ts` already proxies `/images/{bathroom,box,cover,interior,plans,site,staircase}` → `localhost:5000`, and every referenced path exists in `backend/media`; `frontend/public/images/brand/*` (6 files) retained because it is not proxied and is used by `AdminLayout`/Hero. No code references any of the deleted `.svg` files.
- **Verification:** backend `eslint src` + `tsc --noEmit` clean (one `no-useless-assignment` fixed in `getAdminStorage`); frontend `eslint .` + `tsc -b` + `vite build` clean. Actual disk state measured: 39 files / 27.13 MB under `backend/media`.
- Result: log updated; this entry rides along with the changes below in one commit.

---

## [2026-10-08 13:26] — Admin UX pass: pages editor guidance, centered editors, contact-only settings

- **Pages editor de-clutter (`frontend/src/pages/admin/AdminPages.tsx`):**
  - Removed the list search box, the `Showing 8 of 8 pages` counter, the `search` state/filter and the `Search` icon import; empty state now reads `No pages yet.`
  - Removed the page-switcher `<select>` ("About Us (/about)") and both breadcrumb arrows (`ArrowLeft` "Pages", `ChevronRight`) plus their now-dead handlers; replaced by a plain text `Back to list` button that still routes through the unsaved-changes confirm dialog.
  - Dropped the `/{slug}` mono subtitle under the edit-page title (header now shows only the page title).
- **Pages editor made friendly:**
  - `SECTION_GUIDE` — friendly title + one-line plain-English blurb for all 12 section types (`hero`, `pageHero`, `imageTextRow`, `richText`, `cardsGrid`, `finalCta`, …), shown on every section card and in its expanded body.
  - `PAGE_GUIDE` — a "What this page is for" card above the section list, per slug (8 pages).
  - `FIELD_GUIDE` — 40+ field keys renamed (`cta` → "Button", `primary` → "Main button", `quoteBar` → "Customer quote", …) with a hint under every control, delivered by a new `FieldEditor` wrapper around `FieldEditorInner`.
  - Raw dev text removed: section type badge + `id: hero-1`, `Section Configuration: {type}` and `{n} properties`.
  - Status hints: `{visible} of {total} visible` badge, "hidden sections are not shown on the live page" note, hidden-section warning inside the expanded editor, richer empty state.
- **Units & Projects editors (`AdminUnits.tsx`, `AdminProjects.tsx`):** edit/create slide-over drawer → centered popup window (`max-w-2xl`, `max-h-[90vh]`, scrollable, backdrop/X to close) on both pages; sidebar label `Units` → `Modular Units` (`AdminLayout.tsx:57`).
- **Settings reduced to contact-only (`AdminSettings.tsx`, 1141 → 329 lines):** tab bar and the Brand, Theme & Palette, Navigation, Footer and SEO editors removed together with their dead code (`activeTab`, `CSS_VAR_MAP`, theme/nav handlers, `MediaPicker` state + JSX, tab icons). The page now holds only Contact Information (phone, email, address, WhatsApp) and Social Profiles (Instagram, YouTube, Facebook). Save still PUTs the whole loaded settings object, so `brand`/`theme`/`nav`/`footer`/`seoDefaults` stored in MongoDB are preserved — the backend merges with `{ $set: req.body }` (`admin.controller.ts:26`), only the editors are gone.
- **Verification:** frontend `eslint .`, `tsc -b` and `vite build` clean after each step; no backend changes in this round.
- Result: log updated; staged with these changes as `add pages editor guidance, centered unit/project editors, and contact-only settings`.

---

## [2026-10-08 13:45] � Full API wiring pass + admin session isolation (public site no longer hijacked)

- **Public site switched from mock JSON to the live API (`frontend/src/api/index.ts`):**
  - `USE_MOCK` flipped: `VITE_USE_MOCK !== "false"` ? `VITE_USE_MOCK === "true"`, so live Express API is the default and mocks are opt-in. `frontend/.env.example` rewritten (`VITE_USE_MOCK=false`, `VITE_API_URL` commented out � the Vite `/api` proxy is the default transport).
  - Deleted dead exports `getUnits` and `getTestimonials` plus their mock-adapter methods, the `testimonialsJson` import and the now-unused `Testimonial` type import (0 call sites; `/public/testimonials` route left in place per plan).
- **Root cause of "public site goes inactive and shows the admin logout panel":** `AdminAuthProvider` wraps the whole app (`App.tsx:57`), so on every public load `checkAuth()` called `GET /auth/me` ? 401 ? `adminFetch` dispatched `AUTH_EXPIRED_EVENT` ? handler navigated to `/admin/login?expired=1` from any route; and the global 28/30-min idle timers fired `navigate("/admin/login?expired=1")` from whatever public page the user was on. Bonus bug found while tracing: the provider also injected `<meta name="robots" content="noindex, nofollow">` document-wide, noindexing the entire public site.
- **Fix � everything admin-scoped gated on `isAdminPath = location.pathname.startsWith("/admin")` (`frontend/src/context/AdminAuthContext.tsx`, 174 lines changed):**
  - Auth probe runs only when entering `/admin`: public loads make zero auth requests (no 401, no redirect, no expired banner).
  - Warning/expiry timers arm only while `user && isAdminPath`; leaving `/admin` always clears them (`clearTimerHandles` in effect/cleanup � split out from `clearIdleTimers` so effects never call `set state`, satisfying `react-hooks/set-state-in-effect`). The public site can never be navigated away by session expiry.
  - Real inactivity tracking: `pointerdown`/`keydown`/`wheel`/`touchstart`/`scroll` listeners (admin + logged-in only) call `resetIdleTimers()`, so the "expires due to inactivity" banner is now truthful and an active admin is never cut off mid-work.
  - `AUTH_EXPIRED_EVENT` handler only navigates when `isAdminPathRef.current` (defense in depth).
  - `noindex,nofollow` meta applied only while on admin routes and removed on leave � public site is indexable again.
  - Silent bootstrap: `getAdminMe({ suppressAuthEvent: true })` for the probe + `hadSessionRef` � a first-ever visitor to `/admin` gets the plain login page (old plan item: "first visit shows session expired"), while a returning admin with a dead cookie still gets `?expired=1`.
  - Session clock scope: confirmed with user � clock runs only inside `/admin` (server still enforces the 8-hour absolute cap + sliding renewal).
- **API contract fixes:**
  - `backend/src/controllers/auth.controller.ts`: `login` and `getMe` now return `ok: true`, matching the client's declared `{ ok: boolean; user }`.
  - `frontend/src/api/admin.ts`: `adminFetch` gained a third arg `{ suppressAuthEvent? }`; 401s now parse the backend message instead of hardcoding "Session expired or unauthorized" (wrong password on `/auth/login` shows "Invalid email or password"), and the expired event is never dispatched for `/auth/login` (form error ? dead session).
  - `AdminSubscriber.subscribedAt` ? `createdAt`/`updatedAt` (the model only has timestamps); `AdminSubscribers.tsx` renders `item.createdAt`.
  - Units/projects typed: new `AdminUnitItem`/`AdminUnitInput`/`AdminProjectItem`/`AdminProjectInput` in `api/admin.ts`; `getAdminUnits/getAdminProjects/create*/update*` return those types instead of `Record<string, unknown>[]`. Local interfaces removed from `AdminUnits.tsx`/`AdminProjects.tsx` and all four `as unknown as` casts deleted.
- **Publish/Draft toggle wired (`AdminPages.tsx`):** new `handleStatusChange` calls `setAdminPageStatus(slug, status)` (PATCH `/admin/pages/:slug/status`) immediately, syncs `activePage`/`originalPage` status so dirty-tracking ignores it, invalidates `["page", slug]` + `["pages"]`, refreshes the list, surfaces errors via `saveError`, and disables both buttons with a spinner (`statusSaving`) while in flight. Save still includes `status` in its payload.
- **Verification � all green:**
  - Frontend: `eslint .`, `tsc -b`, `vite build` clean. Backend: `eslint src`, `tsc --noEmit`, `tsc` clean.
  - Live smoke matrix against `localhost:5000` (DB connected, admin `admin@readycube.lk`): public GET settings/pages/units/projects/testimonials 200; POST lead 201 + honeypot 400; newsletter 200; login ? `ok:true` ? `/auth/me` ? logout ? me 401; all 9 admin GETs 200 (settings, pages, units, projects, leads, leads/stats `newCount`, subscribers with `createdAt`, media, storage); CSRF negative (mutation without headers) 403; page `home` draft ? public 404 ? published ? public 200; unit create/partial-PUT/delete round-trip; project partial PUT; lead PATCH + delete; wrong password ? 401 "Invalid email or password"; Vite proxy `/api/health` 200.
  - Test artifacts cleaned from DB (smoke unit, smoke lead, smoke subscriber); `mixed-use-nyc.featured` was already `true` (no revert needed); `pages.home.status` restored to `published`.
- Result: 9 files, +257/-129; committed as `wire public/admin API contracts and isolate admin session from public site`.

---

## [2026-10-08 14:05] � Leads inbox detail view: right slide-over ? centered modal

- **`frontend/src/pages/admin/AdminLeads.tsx`:** the inquiry detail panel (select "View" on a lead) was a right-side slide-over (`absolute inset-y-0 right-0`, `w-screen max-w-lg border-l`); converted to a centered popup in the same style as the Units/Projects editors � `fixed inset-0 z-50 flex items-center justify-center p-4` overlay with backdrop click-to-close, and a `relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-800 bg-stone-950 p-6 shadow-2xl` panel (content scrolls inside the modal).
- Everything else untouched: header/X close, click-to-call/email buttons, client info grid, message, status buttons, notes textarea, Delete Record and Save Changes all carry over unchanged; one now-redundant wrapper `</div>` removed with the old right-dock structure. The separate delete-confirmation modal was already centered and is unaffected.
- **Verification:** frontend `eslint .` and `tsc -b` clean; `vite build` clean (? built in 2.70s).
- Result: 1 file, +12/-13; committed as `center the leads inbox detail panel`.

---

## [2026-10-08 16:04] - All media consolidated into one flat folder: `backend/media/uploads/`

- **Storage layout:** every image now lives in a single folder, `backend/media/uploads/<file>`. The 39 seeded content images moved out of `bathroom/ box/ cover/ interior/ plans/ site/ staircase/` and the accidental `uploads/uploads/` nesting is gone. All of them are served at `/images/uploads/<file>`. `frontend/public/images/brand/*` stays with the frontend (hard-coded logo/favicon assets, not backend media).
- **New `backend/src/utils/mediaPath.ts`** - the single source of truth for `getMediaBaseDir()`, `getMediaUploadDir()`, `toMediaUrl()`, `toMediaFileName()` and `resolveMediaPath()` (the last one rejects any url that would resolve outside the uploads folder). `app.ts` now mounts `express.static(getMediaBaseDir())` instead of carrying its own, slightly different, candidate list.
- **Upload (`POST /api/admin/media`):** writes `<media>/uploads/<uuid>.<ext>` flat. The `page` form field is now tag metadata only, so the `<page>` subfolder (and therefore `uploads/uploads/`) can no longer be created. If `Media.create` throws, the file that was just written is unlinked again, so disk and DB cannot drift apart.
- **Delete (`DELETE /api/admin/media/:id`):** removes the row first, then unlinks whatever file the row pointed at - any local media record, not just the old `/images/uploads/<page>/...` shape - routed through `resolveMediaPath()` for path-traversal safety. Seeded files are git-tracked, so an accidental delete is recoverable from the repo.
- **Seed:** `buildMediaDocs()` now walks `backend/media/uploads` (it used `frontend/public/images` + `CONTENT_FOLDERS`, which yielded 0 rows after Step 5 moved the imagery). The `Media.deleteMany({ uploadedBy: { $ne: "seed" } })` purge is gone; `Media` is synced to disk instead - upsert one row per file (`$set` for `url`/`origin`/`tags`, `$setOnInsert` so an admin row keeps its `alt` and `uploadedBy`) and prune every row whose file is no longer on disk.
- **References:** 85 occurrences of `/images/<folder>/` rewritten to `/images/uploads/` across the 11 mock JSON fixtures and `frontend/index.html`, plus 5 help/placeholder strings in `AdminPages.tsx`. Also fixed a pre-existing broken reference - `cover-1.webp` was never in `backend/media` (it was deleted from `frontend/public/images` in an earlier commit) - now `cover-1.jpg` in the `home` hero, `settings.json` `seoDefaults.ogImage` and the `index.html` `og:image`.
- **Vite dev proxy:** the 7 per-folder entries collapsed to one `"/images/uploads"` entry; `/images/brand/*` still resolves straight from `frontend/public/`.
- **Git:** dropped the `uploads/` rule from `backend/.gitignore` - left in place it would have silently untracked the 39 seeded images the moment they moved. All 40 media files are tracked again.
- **Verification:**
  - backend `eslint src` + `tsc --noEmit` clean; frontend `eslint .` + `tsc -b` + `vite build` clean (built in 2.48s).
  - `npm run seed` run twice: PASS both times (`media 39 -> 40 OK (initial load)`, then `40 -> 40 OK (idempotent)`); the first run logged `Pruned 39 media row(s) with no file on disk`.
  - Live round trip on `localhost:5000`: login -> `POST /admin/media` -> `201 /images/uploads/<uuid>.png` -> HEAD 200 -> file on disk -> `DELETE /admin/media/:id` -> `{ ok: true }` -> file gone -> HEAD 404 -> media count 40 before and after.
  - Every one of the 34 `/images/uploads/*` urls returned by the public settings/pages/units/projects endpoints answers HEAD 200; `/api/admin/storage` reports `fileCount: 40`, a single `uploads` folder, 5.5% of the 500 MB budget.
  - Vite proxy: `5173/images/uploads/box.webp` 200 and `5173/images/brand/logo.webp` 200.
- **Loose end left in place:** `backend/media/uploads/2e8ab642-81ff-4ca5-bc76-d15ead67715d.webp` is a leftover smoke-test upload (byte-identical to `plan-5.webp`) that had been sitting in the old `uploads/uploads/` nesting. It moved along with everything else and is now tracked like any other media file; it was deliberately not deleted here, pending the user's call.
- Result: 60 files, +253/-162; staged.

---

## [2026-10-09 14:05] - Dashboard reads collapsed into one aggregated call: `GET /api/admin/dashboard`

- **Problem:** mounting `AdminDashboard.tsx` fired five parallel requests (`/admin/leads/stats`, `/admin/pages`, `/admin/units`, `/admin/projects`, `/admin/storage`). The three list endpoints exist to be `.length`ed on the client, yet each ships full documents - `/admin/pages` alone returns every page's complete `sections`/props blob just to count 8 routes. Four integers plus a storage figure, five round trips and a lot of dead payload.
- **Backend - `backend/src/controllers/admin.controller.ts`:**
  - Storage math extracted out of `getAdminStorage` into a private `computeStorage()` (same numbers, same ordering); `GET /admin/storage` is unchanged and now just `res.json(await computeStorage())`.
  - New `getAdminDashboard` runs `Lead.countDocuments({ status: "new" })`, `Unit.countDocuments()`, `Project.countDocuments()`, `Page.countDocuments()` and `computeStorage()` in a single `Promise.all`, answering `{ newLeads, totalUnits, totalProjects, totalPages, storage }`.
  - Uses `countDocuments` rather than `find().lean()` - the DB does the counting, nothing is deserialized or transferred.
- **Backend - `backend/src/routes/admin.routes.ts`:** `GET /admin/dashboard` registered ahead of the settings block, under the existing `adminLimiter` / `requireAuth` / `requireCsrf` stack (GET needs no CSRF token, matching the other reads).
- **Frontend:**
  - `frontend/src/api/admin.ts`: `AdminDashboardStats` interface + `getAdminDashboard()`.
  - `frontend/src/pages/admin/AdminDashboard.tsx`: the 5-way `Promise.all` and its per-call `.catch` fallbacks replaced by a single `getAdminDashboard()`; failure semantics preserved (null -> zeroed cards + `storage: null`, `setLoading(false)` still in `finally`), mounted-guard untouched.
  - Nothing else migrated: `getAdminLeadsStats` still feeds the header badge in `AdminLayout.tsx`, `getAdminPages`/`getAdminUnits`/`getAdminProjects` still feed their editors, `getAdminStorage` still exists for `/admin/storage`.
- **Semantics deliberately unchanged:** `Page.countDocuments()` includes drafts, units/projects count everything - identical to the old `pages.length` / `units.length`, so the card values stayed `0 / 4 / 6 / 8`. The "published routes" / "models in catalog" subtitles remain labels, not filters (pre-existing, not addressed here).
- **Verification:**
  - backend `eslint src` + `tsc --noEmit` clean; frontend `eslint .` + `tsc -b` clean.
  - Live on `localhost:5000` (DB connected, `admin@readycube.lk`): login 200 -> `GET /api/admin/dashboard` 200 in 277 ms -> `{"newLeads":0,"totalUnits":4,"totalProjects":6,"totalPages":8,"storage":{"usedBytes":28632036,"limitBytes":524288000,"percent":5.5,"fileCount":40,"folders":[{"name":"uploads",...}]}}` - the exact numbers the four cards showed before, now one small response instead of five.
  - All five legacy endpoints still answer 200 (measured 187-411 ms each), so the other admin screens are unaffected.
- Result: 5 files, +101/-32; staged.

---

## [2026-10-09 14:12] - Admin login brand header uses the real logo

- **`frontend/src/pages/admin/AdminLogin.tsx`:** the amber `ShieldCheck` tile + serif "ReadyCube Admin" `<h1>` replaced with a centered lockup - `/images/brand/logo.webp` at `h-14` (white via `brightness-0 invert`, so it reads on the `stone-950` background) beside an uppercase, tracked-out amber "Admin Panel" label. The `ShieldCheck` import was dropped; everything else on the page (session-expired alert, card, fields, submit, footer) is untouched.
- The asset already ships with the frontend (`frontend/public/images/brand/logo.webp`, same file the site header and favicon use), so the login page makes no new network requests beyond that static file.
- **Verification:** frontend `eslint .` and `tsc -b` clean.
- Result: 1 file, +10/-6; staged.

---

## [2026-10-09 15:12] - Pages editor simplified + nav follows publish state

- **SEO editor removed from the Pages screen (`frontend/src/pages/admin/AdminPages.tsx`):** the "Edit Page SEO & Metadata" toggle and its drawer (Meta Title, Meta Description, OpenGraph share image) are gone, together with the `seoExpanded` state and the now-unused `Seo` type / `Sliders` icon imports. The stored `seo` object is still sent in the save payload, so the public `<Seo>` tags and seeded data are untouched - only the editing UI disappeared. Settings/Units/Projects never had an SEO editor to remove.
- **Nav now follows page publish state (`backend/src/controllers/settings.controller.ts`):** `GET /api/public/settings` maps every `nav.items[].path` to a page slug (`/` -> `home`, `/services` -> `services`; external/anchor links skipped), loads those slugs' statuses with a single projected `Page.find`, and drops any item whose page exists with `status: "draft"`. Items with no matching page document are kept as-is, so the admin settings document itself stays complete. `AdminPages.handleStatusChange` additionally invalidates `["settings"]`, so the header and mobile menu refresh the moment a Publish/Draft toggle lands.
- **Page Banner (`pageHero`) restricted:** only `title`, `subtitle` and `image` (incl. alt text) render as fields - `eyebrow` is hidden via `PAGE_HERO_EDITABLE_PROPS`. The banner is pinned first: its reorder buttons are replaced by a lock icon, `moveSection` refuses any move that would take it off index 0 or push another section above it, and section 2's "Move up" is disabled while a banner is pinned.
- **Text Block (`richText`) content is plain text:** the stored `html` prop is surfaced as a `Description` textarea. `htmlToDescription()` strips tags/entities/newlines into paragraphs; `descriptionToHtml()` re-wraps each blank-line-separated block in `<p>` (escaped, single newlines -> `<br>`), so the public `RichText` renderer keeps receiving HTML and no live markup changed. The HTML field, "HTML supported" hint and `Code` icon are gone from the editor.
- **Image & Text Row photo position is buttons:** `imageSide` left/right is no longer a free-text field - it now sits inside the image box as a two-button segmented control (`FIELD_CHOICES.imageSide`, active = gold), wired through new optional `imageSide` / `onImageSideChange` props on `FieldEditor`; the standalone `imageSide` field is filtered out of `editableProps`.
- **Verification:** `eslint` + `tsc` clean for both workspaces; `vite build` clean. Live smoke on `localhost:5000`: `PATCH /admin/pages/about/status -> draft` removed "About Us" from the public settings nav (`Home, Services, Modular Units, Projects, Contact Us`) and `-> published` brought it back; DB left as found.
- Result: 3 files, +245/-144; staged.

---

## [2026-10-09 15:51] - Nav label follows the page title; home page locked to its photo strip

- **Header link name follows the page title (`backend/src/controllers/admin.controller.ts`):** `updateAdminPage` now runs one `SiteSettings.updateOne({ key, "nav.items.path": path }, { $set: { "nav.items.$.label": title } })` after a save that carries a non-empty `title` - `home` maps to `/`, every other slug to `/<slug>`. Pages that are not in the nav (privacy, terms) match nothing, so it is a silent no-op and the settings document is otherwise untouched. `AdminPages.handleSave` also invalidates `["settings"]` alongside `["page"]`/`["pages"]`, so the header and mobile menu show the new name immediately.
- **Home page editor locked (`frontend/src/pages/admin/AdminPages.tsx`):** `HOME_EDITABLE_SECTION = "hero"` + `HOME_EDITABLE_PROPS = ["images"]` - on `slug === "home"` only the hero card is rendered and only its photo strip field survives the prop filter. The hero background image box, headline, eyebrow, tags, quote and the seven other home blocks are all hidden; `isHomeEditor` also swaps their reorder controls for the lock, hides the visibility toggle, and relabels the accordion button to "Edit Photo Strip". The list header shows a "Hero photo strip only" badge and a gold notice spells out what is fixed.
- **Image box slimmed:** the preview thumbnail (and its "No image" placeholder) are gone - the box is now Pick from Media + Image URL + Alt text, plus the left/right position buttons on Image & Text rows.
- **Every strip item has its own image button:** in the generic array-of-objects editor, an item that is an image asset now renders the full image box (its own "Pick from Media" -> library **Upload Image** / drag-drop, URL, alt) instead of bare `url`/`alt` text inputs, and its header falls back to the file name (`Item #n` otherwise). Applies to the hero photo strip, unit/project galleries and the About collage alike.
- **Pages table:** the Sections column (count + "N visible") is removed - the table is now Title / Slug / Status / Last Updated / Actions, `colSpan` 6 -> 5, with the unused `sectionCount`/`visibleCount` locals and the `Layers` import dropped.
- **Verification:** `eslint` + `tsc` clean for both workspaces; `vite build` clean after each step.
- Result: 3 files, +160/-103; staged.


---

## [2026-10-09 16:26] - The page editor lives in the URL, so Back returns to the list

- **Open pushes `/admin/pages?edit=<slug>` (`frontend/src/pages/admin/AdminPages.tsx`):** the editor was state-only, so the browser Back button left `/admin/pages` and landed on whatever admin screen was visited before (usually Projects). Clicking a row now pushes the editor into the URL, and history becomes *list -> editor*.
- **URL sync effect:** `?edit=<slug>` opens that page (deep-link and reload safe); dropping the parameter (browser Back) closes the editor, so Back/Forward drive the editor. `closeEditor()` (Back to list, discard-changes modal) clears state and strips `?edit=` with `replace: true` so no stale editor entry is left behind. The effect carries a scoped `eslint-disable react-hooks/set-state-in-effect`, because URL -> state sync is the only way to honour browser Back.
- **Verification:** `eslint` + `tsc -b` clean; `vite build` clean.
- Result: 1 file, +39/-6; staged.


---

## [2026-10-09 16:28] - Media library: tag every photo before it uploads

- **Upload tagging popup (`frontend/src/pages/admin/AdminMedia.tsx`):** picking or dropping images no longer uploads them blind - files are queued with local previews and a "Tag your photos" dialog asks for one tag per image (chips on each row, remove-from-queue button, "Apply a chosen tag to all", cancel revokes the object URLs). Upload runs sequentially, prepends the created items and reports per-file failures in the existing error banner; the file input now accepts multiple images.
- **Fixed tag list:** `MEDIA_TAGS` in `frontend/src/api/admin.ts` = Project Cover, Bathroom Models, Services, Stairwells, Projects, Modular Units. Tag chips are names only (no counts) and only these are offered as filters - the privacy, terms, settings, contact, about, home and other legacy tags are gone. `MediaPicker.tsx` uses the same list for its dropdown and drops the "All Tags (n)" count.
- **Search removed:** the "Search by alt or URL..." box is deleted from the library; filtering is tags only.
- **Server-side tags:** `uploadAdminMedia` (`backend/src/controllers/admin.controller.ts`) accepts a comma-separated `tags` field, trims and caps each value (8 max) and stores `[...chosenTags, "upload"]`, falling back to the legacy `page` tag when none are sent; `uploadAdminMedia()` in `frontend/src/api/admin.ts` passes the tags through the multipart body.
- **Verification:** `eslint` + `tsc` clean for both workspaces; `vite build` clean.
- Result: 6 files, +312/-86; staged (this commit also carries the 16:26 page-editor entry).

---

## [2026-10-12 12:37] - Admin chrome rework: WhatsApp field removed, collapsible icon-rail sidebar, brand moved to the top bar

- **WhatsApp contact field removed (admin settings):**
  - `frontend/src/pages/admin/AdminSettings.tsx`: the "WhatsApp Contact Link" input (`https://wa.me/...` placeholder) and its `whatsapp` key in the local `SiteSettingsState.contact` type are gone; the page now edits phone, email, address and the three social profiles only.
  - `frontend/src/types/index.ts`: `contact.whatsapp` dropped from the public `SiteSettings` contract; `frontend/src/mock/settings.json`: `whatsapp` key dropped from the mock contact block.
  - Backend untouched: `settings.model.ts` / `admin.schema.ts` / `contract.ts` still carry an optional `whatsapp` string, so the document already stored in MongoDB round-trips through `GET`/`PUT /admin/settings` unchanged (`$set: req.body` merge) - only the editor UI disappeared. Nothing on the public site read the field (0 remaining frontend references; verified by grep).
- **Collapsible sidebar (`frontend/src/components/admin/AdminLayout.tsx`):**
  - `collapsed` state initialised from `localStorage["admin-sidebar-collapsed"]` and written back on every toggle, so the choice survives reloads.
  - Collapsed (desktop only): `<aside>` shrinks `md:w-64` -> `md:w-16` on a `transition-[transform,width]`; nav labels hide (`md:hidden`) and links center (`md:justify-center md:px-0`) with native `title` tooltips; the new-leads badge relocates from the link's right edge onto the icon's top-right corner (absolute, `-top-1.5 -right-1.5`) - the badge cannot live inside the lucide `<Icon>` element, so it sits in a `relative` wrapper `<span>`; the user footer shows avatar only and Sign Out becomes icon-only (`md:px-0`, `title`).
  - Mobile drawer unchanged: every collapse class is `md:`-scoped, so the slide-in menu always opens full width.
- **Top bar re-layout:**
  - Brand moved out of the sidebar: the old sidebar brand header (logo + "Admin Panel" + close button) is deleted; the logo (`h-10`, `brightness-0 invert`) + gold "Admin Panel" now sit in the top bar's left group, after the mobile hamburger. The mobile drawer keeps its own absolute × close button, now inside the new sidebar header row.
  - "Management Portal" + the collapse/expand toggle moved into a new sidebar header row (`h-16`, bottom border): `PanelLeftClose`/`PanelLeftOpen` + "Collapse" label when expanded, icon-only + `title` when collapsed, `hidden md:flex`.
  - Sidebar footer gained a matching standalone collapse control earlier in the iteration; final state keeps the toggle only in the sidebar header. Top bar right side remains the gold "View Live Site" button.
- **Verification:** frontend `tsc --noEmit` and `eslint src/components/admin/AdminLayout.tsx` clean after every step in this round; no backend changes.
- Result: 4 files, +87/-46; staged.

---

## [2026-10-12 15:55] - Live edit preview: pages/units/projects editors get an unsaved-draft preview pane + admin crash containment

- **New `frontend/src/components/admin/EditPreview.tsx` (359 lines):**
  - `PreviewFrame` - bordered panel with a "Live Preview" caption bar and an independently scrolling white body wrapped in a `MemoryRouter` (public sections use react-router `Link`/`LinkButton`; the app's `QueryClientProvider` is already above).
  - `PagePreview` - renders the in-memory draft `page.sections` (sorted by `order`, missing-array safe) through the REAL public `SectionRenderer`/`sectionRegistry`, so hidden sections stay hidden and the preview matches the live site exactly.
  - `UnitPreview` / `ProjectPreview` - draft data laid out like the public `UnitDetail`/`ProjectDetail` templates (hero with gradient overlay, overview/highlights/facts card, gallery grid, numbered steps; project type/status pills, location, details card, video hint) with icon placeholders for empty images.
  - `PreviewBoundary` - per-section error boundary: a draft section with incomplete props that makes its public component throw shows a small amber "can't be previewed" card (section type + error message) instead of unmounting the app. The frame body is wrapped as a second line of defense.
- **Pages editor (`AdminPages.tsx`, 241 changed lines):** the inline editor became a centered popup (`fixed inset-0 z-50`, `max-w-[90rem]`, `max-h-[92vh`) opened by Edit/backdrops-close-through-confirm - **preview pane left (52%, stacks on top below `lg`), section editors right** with their own scroll. The modal header carries page title + slug, "Unsaved changes" pill, View Live Page, Discard, Save and an × close; save/error notifications moved inside the pane; the list header is list-only now. Editor still lives at `?edit=<slug>`, so browser Back returns to the list.
- **Units & Projects editors (`AdminUnits.tsx`, `AdminProjects.tsx`):** centered modals widened `max-w-2xl` -> `max-w-6xl`, body split `flex-col lg:flex-row` - `UnitPreview`/`ProjectPreview` left (52%), form right, both scrolling independently; preview stacks on top (`max-h-[45vh]`) on narrow windows.
- **Admin crash containment (`AdminErrorBoundary.tsx`, new; `AdminLayout.tsx`):** an async data-shape crash in any admin screen used to white-screen the ENTIRE React app (dead UI, Back button unresponsive) because no boundary existed. New class boundary wraps the `<Outlet>` in `AdminLayout`, keyed by `location.pathname` so navigating away resets it; it renders a recoverable card (error message, Try Again, Reload Admin) and the sidebar keeps working. `PagePreview` additionally shows "This page has no sections yet." for empty pages.
- **Verification:** frontend `tsc --noEmit` + `eslint` (all touched files) + `vite build` clean after each step; no backend changes.
- Result: 6 files, +648/-106; staged.

---

## [2026-10-12 16:21] - Fix: preview crashed on open - React Router v7 forbids a nested `<Router>`

- **Symptom:** opening any editor popup fired the new `AdminErrorBoundary` card - "You cannot render a <Router> inside another <Router>" - because `PreviewFrame` wrapped the preview body in a `MemoryRouter` while the whole app already renders inside `BrowserRouter` (`main.tsx:20`). React Router v7's `Router` component hard-invariants on `useInRouterContext()` (`chunk-GR4NQCSD.js`), so the very first preview render threw. The MemoryRouter was also unnecessary: the public section components' `<Link>`/`<LinkButton>` already resolve against the app's router context.
- **Fix (`frontend/src/components/admin/EditPreview.tsx`, +16/-7):** `MemoryRouter` removed (import + wrapper + the header comment that documented it). The preview body `<div>` gained an `onClickCapture` that calls `preventDefault()` when the click originated inside an `<a>`, so preview links/cards can no longer navigate the admin SPA away from the editor. Error boundaries (`PreviewBoundary` per section, frame body, `AdminErrorBoundary` around the admin `<Outlet>`) unchanged and this bug proved them working - the popup degraded to the recovery card instead of white-screening.
- **Verification:** frontend `tsc --noEmit`, `eslint src/components/admin/EditPreview.tsx` and `vite build` clean; no backend changes.
- Result: 1 file, +16/-7; staged.

---

## [2026-10-13 13:28] - Admin page editor: floating save panel removed; mobile hero re-stacked; mobile menu links smaller

- **Page editor one-click save & publish (`frontend/src/pages/admin/AdminPages.tsx`, commit `2af97bc`):** deleted the sticky "Floating Bottom Save Bar when dirty" - the duplicate unsaved-changes panel with its own Discard / "Save & Publish" buttons - from the page detail popup. The modal top bar's **Save Changes** is now the single save action: one click persists title/SEO/sections/status, invalidates the `page`/`pages`/`settings` caches and shows the "changes are live" success banner. The header "Unsaved changes" pill, Discard button and leave-confirmation modal are untouched (45 deletions, no new code). Same editor serves every page (home, modular units, projects, ...), so the fix applies to all of them. Cross-referenced in `frontend-integration-log.md` `[2026-10-13 13:08]`.
- **Mobile hero layout (`frontend/src/components/sections/Hero.tsx`):** below `md` the hero copy block now stacks and centers - logo on its own centered line, then eyebrow, title (`text-center`), subtitle (`mx-auto`) and chips (`justify-center`) underneath; from `md` up it reverts to the original row (logo left, copy right). Background slides, gradient, animations and the QuoteBar (still `min-[1281px]` only) unchanged.
- **Mobile menu font (`frontend/src/components/layout/MobileMenu.tsx`):** overlay nav link size `text-3xl` (30px) -> `text-lg` (18px); padding, dividers, contact block and socials unchanged.
- **Verification:** frontend `npm run lint` and `npm run build` (`tsc -b` + vite) clean; no backend changes.
- Result: 3 files (2 code + this log); staged.
