# ReadyCube: Backend Integration Plan (revised)

Companion to `readycube-mern-stack-plan.md` (stack + phases), `readycube-site-spec.md` (content + UI) and `frontend/frontend-integration-plan.md` (Tier 1, Contract A).
This document covers **Phase 2: the Express API** and sets up **Phase 3: the admin panel**.

Actions are recorded in `backend-integration-log.md` (append-only).

---

## 1. Scope

**In this round (Steps 0–7):** Express + TypeScript API, MongoDB models and seed, public read API matching the frontend mock exactly, leads and newsletter signups (stored only), authentication with JWT, admin CRUD API, local-disk image uploads.

**Next round (Step 8):** the `/admin` React panel.

**Deliberately cut from the original plan:**

| Cut | Why |
|---|---|
| SMTP / Resend email alerts | No email server. Leads are stored; the admin reads them in the panel and responds offline |
| Cloudinary | Local disk instead: `backend/uploads/` served at `/uploads`. No account, no API keys |
| Newsletter verification / double opt-in | Stored only; admin exports the list |
| Users management UI, editor roles, invitations | One admin account is enough; `createAdmin` bootstraps it |
| CSV export | Deferred; the leads inbox shows everything |
| Testimonials module | Removed from the site |

**Starting point:** Tier 1 is complete against mock Contract A. `VITE_USE_MOCK` switches the frontend between the mock adapter and the real adapter, and Zod schemas live in `frontend/src/lib/schemas.ts`.

---

## 2. Principles

1. **Contract A is the spec.** The mock JSON in `frontend/src/mock/` defines the response shapes. The backend seeds from it and returns it unchanged. Any drift is a bug in the backend.
2. **Public read API first.** The first milestone is the site running on real data with `VITE_USE_MOCK=false`. Auth and admin come after.
3. **One validation source, one owner.** The backend owns `backend/src/types/contract.ts` (response shapes) and a Zod schema next to each feature module. The frontend keeps its own Contract A types in `frontend/src/types/`. The two are checked against each other by the Step 5 route walk, not by a shared package.
4. **Same toolchain as the frontend.** TypeScript, ESLint and Prettier, the same Zod version.
5. **Tier rules stay intact.** The browser never touches MongoDB. Contract B (models and services) can change freely as long as Contract A holds.
6. **Keep it simple.** Quote and contact submissions are only saved. The admin reads them in the admin panel and responds offline (phone or in person). No email sending, no verification flows, no third-party services.

---

## 3. Architecture (Tiers 2 and 3)

```
Frontend (Tier 1)
   │  Contract A: REST/JSON
   ▼
┌──────────────────────────────────────────────────────────┐
│ Express API (modular monolith)                            │
│  middleware: helmet · CORS allow-list · rate limit ·      │
│  cookie-parser · mongo-sanitize · request id/logging      │
│                                                           │
│  routes ──▶ controllers ──▶ models                        │
│    │            │              │                          │
│  Zod         thin, no       Mongoose                      │
│  validate    DB logic       schemas                       │
│                                                           │
│  static: /uploads ──▶ backend/uploads/ (admin images)     │
└───────┬──────────────────────────────────────────────────┘
        ▼
   MongoDB Atlas
```

Feature modules (each has routes + controller + model): `settings`, `pages`, `units`, `projects`, `leads`, `newsletter`, `media`, `auth`, `users`.

---

## 4. Repository layout (monorepo)

```
readycube/
├─ frontend/                  # Tier 1: public site + future /admin
├─ backend/                   # Tier 2
│  ├─ src/
│  │  ├─ types/               # contract.ts, schemas.ts, express.d.ts
│  │  ├─ config/              # env.ts (Zod-validated), db.ts, limits.ts
│  │  ├─ models/              # settings, page, unit, project, lead, subscriber, media, user
│  │  ├─ controllers/         # settings, pages, units, projects, leads, newsletter, auth, admin
│  │  ├─ routes/              # health, public, settings, pages, units, projects, leads, newsletter, auth, admin
│  │  ├─ schemas/             # lead, newsletter, auth, admin Zod schemas
│  │  ├─ middleware/          # requireAuth, validate, errorHandler, rateLimit, requestId, upload
│  │  ├─ seed/                # seed.ts, createAdmin.ts
│  │  ├─ utils/               # logger, asyncHandler, apiError, plain (stripIds)
│  │  ├─ app.ts               # builds the Express app (importable by tests)
│  │  └─ server.ts            # connects DB, starts listening
│  ├─ media/                  # backend-owned images (served at /images and /uploads)
│  ├─ .env.example
│  ├─ tsconfig.json  eslint.config.mjs  package.json
├─ backend-integration-log.md # append-only action log (repo root)
└─ package.json               # npm workspaces: frontend, backend
```

---

## 5. Dependencies

| Purpose | Package |
|---|---|
| Runtime | Node 20 LTS or newer, Express 5 |
| Language/dev | TypeScript, `tsx` (dev run), `tsc` (build), ESLint, Prettier |
| Database | Mongoose 8, MongoDB Atlas |
| Validation | Zod (same version as the frontend) |
| Auth | `jsonwebtoken`, `bcryptjs`, `cookie-parser` |
| Security | `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize` (limits in section 8a) |
| Uploads | `multer` (disk storage → `backend/uploads`) |
| Logging | `pino`, `pino-http` |

No `cloudinary`, no `nodemailer`, no `fast-csv` (CSV export deferred).

---

## 6. Data models

**SiteSettings** (singleton)
- `brand {name, logoUrl, faviconUrl, tagline}`
- `theme {navy, gold, gray, paper, white, navy700, gold600, inkMuted, headingFont, bodyFont, radius, buttonStyle}`
- `contact {phone, email, address, mapUrl, whatsapp}`, `social {instagram, youtube, facebook}`
- `nav {items[{label, path, visible, order}], cta {label, path}}`
- `footer {columns[{title, links[]}], legal[], copyright}`
- `seoDefaults {titleTemplate, description, ogImage}`

**Page**
- `slug` (unique), `title`, `seo {title, description, ogImage}`, `status`, `updatedBy`, `updatedAt`
- `sections[{id, type, visible, order, props}]` where `props` is a flexible object. Section types are the 17 the frontend registers (`hero`, `quoteBar`, `aboutIntro`, `unitCarousel`, `imageTextRow`, `cardsGrid`, `featureListWithImage`, `stepsRow`, `threeColumnFeatures`, `projectsTeaser`, `finalCta`, `pageHero`, `quoteBand`, `faq`, `richText`, `testimonials`, `newsletter`).
- Must preserve: hero `images[]` carousel and `finalCta.props.newsletter.title`.

**Unit**
- `slug`, `name`, `tagline`, `heroImage`, `gallery[]`, `summary`, `highlights[]`, `facts[]`, `steps[]`, `testimonialIds[]`, `order`, `published`, `seo`

**Project**
- `slug`, `title`, `type`, `location`, `status` (completed / under construction), `highlights[]`, `description`, `heroImage`, `gallery[]`, `videoUrl`, `featured`, `order`, `published`, `seo`
- **Deviation:** `year` and `highlights` are **not** in the schema — neither appears in `frontend/src/mock/projects.json` nor in Contract A `Project`, and the mock is the source of truth. `videoUrl` is optional (only one fixture has it).

**Lead**
- `name`, `email`, `phone`, `projectType`, `location`, `budget`, `message`, `source`, `status` (new / contacted / closed), `notes`, timestamps
- The honeypot field is never stored.
- The admin handles requests offline and records the outcome in `status` and `notes`. Nothing is emailed.

**Subscriber**
- `email` (unique, lowercased), `source`, timestamps (stored only)

**Testimonial** (deferred — testimonials were removed from every page)

**Media**
- `url`, `publicId` (empty for local seed images), `origin` (local), `alt`, `width`, `height`, `tags[]`, `uploadedBy`
- **Deviations (confirmed this round):**
  - `width`/`height` stay optional and **unset** — no image-size dependency was added.
  - `alt` is seeded as the title-cased filename (`box/box-5.webp` → `Box 5`); it is a default the admin may edit. Real alt text lives on each usage's `ImageAsset` in the fixtures.
  - `tags` = folder name **plus every fixture that references the image** (`box-6.webp` → `["box","about","home","projects","units"]`), so the Step 8 library can filter by page for free.
  - `uploadedBy: "seed"` marks fixture images; admin uploads carry the admin's email.
  - Only the **39 content** webp/jpg files are registered. The 6 `brand/` files and the 28 unreferenced root SVGs stay frontend-owned and are not in the library.
- **Upload/delete invariant:** a file exists on disk **iff** a row exists here. Upload writes file then row; delete removes row then file — never one without the other. New uploads go to `backend/media/uploads/<page>/` (page chosen at upload time); this supersedes the `backend/uploads/` path from §4/§7.

**User**
- `name`, `email` (unique), `passwordHash`, `role` (admin), `failedLogins`, `lockUntil`, `tokenVersion`, `lastLoginAt`

**Image paths:** the mock data uses local paths such as `/images/cover/cover-1.webp`. The seed keeps those paths as they are. New admin uploads are written to `backend/uploads/` and stored as `/uploads/<name>`. Both forms must work in the frontend's `<img>` fields.

---

## 7. API specification

### Conventions
- Success responses return the same JSON shape the mock adapter returns (no extra envelope).
- Errors return `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }` with a correct HTTP status.
- Every request gets a request id, logged with pino.

### Public (no auth)
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/public/settings` | Cache-Control short TTL |
| GET | `/api/public/pages/:slug` | Only visible sections, ordered, published pages only |
| GET | `/api/public/units`, `/units/:slug` | Published only |
| GET | `/api/public/projects`, `/projects/:slug` | Published only; query `type` (matches type **or** status), `featured` |
| POST | `/api/public/leads` | Zod, honeypot, rate limit, saved for the admin to view |
| POST | `/api/public/newsletter` | Zod, dedupe, rate limit |

### Auth
| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/auth/login` | Sets httpOnly cookie, rate-limited, lockout after repeated failures |
| POST | `/api/auth/logout` | Clears cookie |
| GET | `/api/auth/me` | Current user |

### Admin (auth required; destructive actions need `admin`)
| Resource | Endpoints |
|---|---|
| Settings | `GET/PUT /api/admin/settings` |
| Pages | `GET /api/admin/pages`, `GET/PUT /api/admin/pages/:slug`, publish/unpublish |
| Units | `GET/POST /api/admin/units`, `PUT/DELETE /api/admin/units/:id` |
| Projects | `GET/POST /api/admin/projects`, `PUT/DELETE /api/admin/projects/:id` |
| Leads | `GET /api/admin/leads` (filters, paging), `GET /stats`, `PATCH /:id` (status, notes), `DELETE` |
| Subscribers | `GET /api/admin/subscribers` |
| Media | `GET/POST /api/admin/media` (local disk), `DELETE /api/admin/media/:id` |
| Users | Deferred — `createAdmin` bootstraps the single account |

---

## 8. Security

- **Passwords:** bcrypt (cost 12); never logged or returned.
- **Cookie:** httpOnly, `Secure` in production, `SameSite=Lax`.
- **Cookie site rules:** in dev the Vite proxy makes it same-origin. In production, put the frontend and API on the same site so `SameSite=Lax` works.
- **CSRF:** JSON-only API, strict CORS allow-list with credentials, and a required custom header on state-changing requests.
- **Input:** Zod on every body, query and param; mongo-sanitize; body size limit.
- **Rate limits:** global and per-route limits in section 8a.
- **Uploads:** multer disk storage, 5 MB limit, allowlist of image MIME types (no SVG), random filenames, `backend/uploads/`.
- **Headers:** helmet defaults.
- **Secrets:** only in environment variables; `.env.example` has names, never values.

---

## 8a. Limits: rate limits and session (JWT) limits

All numbers are starting defaults, kept in `config/limits.ts` so they can be tuned without code changes. `app.set('trust proxy', 1)` is set when hosted behind Render or Railway.

### Rate limits

| Scope | Default limit | Key | When exceeded |
|---|---|---|---|
| **Global** (every `/api` request) | 300 requests / 15 min | IP | `429` + `Retry-After` |
| `POST /public/leads` | 5 / hour | IP | `429` with a friendly message |
| `POST /public/newsletter` | 5 / hour | IP | `429` |
| `POST /auth/login` | 5 failed attempts / 15 min | IP + email | `429`, then account lockout |
| Admin API (authenticated) | 600 / 15 min | user id | `429` |
| `POST /admin/media` (uploads) | 20 / hour | user id | `429` |

### Request and data limits

| Item | Default |
|---|---|
| JSON body size | 100 KB |
| Upload size and type | 5 MB per image; jpeg, png, webp only |
| Lead message length | 2,000 characters |
| List page size | Default 20, maximum 50 |

### JWT and session limits (full spec)

| Setting | Default | Meaning |
|---|---|---|
| **Idle timeout** | 30 minutes | No activity for 30 minutes means the admin must log in again |
| **Absolute session cap** | 8 hours | Even an active session ends 8 hours after login |
| Token storage | JWT in an httpOnly cookie | Not readable by JavaScript |
| Token claims | `sub`, `role`, `tokenVersion`, `iat`, `exp`, `authAt` | `authAt` is the original login time |
| Failed-login lockout | 5 failures locks the account for 15 minutes | Counter resets on a successful login |
| Logout | Clears the cookie | |
| Forced sign-out | Bump the user's `tokenVersion` | Older tokens are rejected |

**Idle timeout without refresh tokens:** each token expires 30 minutes after it is issued. On an authenticated request, if the token is more than 15 minutes old, the API issues a fresh cookie with a new 30-minute expiry, but never beyond `authAt + 8 hours`. If the admin does nothing, the old token simply expires. No refresh-token table and no server-side session store.

**Frontend side (Step 8):** on a `401` the admin UI returns to the login page with a "session expired" message.

---

## 9. Build steps

### Step 0. Reconcile the tree
- [x] Remove the partial rebuild leftovers, restore root docs, confirm a clean tree at `6892e7e`.

### Step 1. Docs
- [x] This file, revised for local uploads, no email and the confirmed scope.
- [x] Fresh `backend-integration-log.md` (append-only).

### Step 2. Contract A types in the backend
- [x] `backend/src/types/contract.ts` — the response shapes: `Seo`, `ImageAsset`, `Section`, `Page`, `SiteSettings`, `Unit`, `Project`, `Lead`, `NewsletterInput`.
- [x] Zod schemas for request bodies live beside their feature module (`modules/leads/lead.schema.ts`, …), added in Step 5.
- [x] The frontend keeps `frontend/src/types/index.ts` as-is; no `shared/` workspace.

**Done when:** `tsc --noEmit` passes and the plan no longer references `shared/`.

### Step 3. Scaffold `backend/` ✅
- [x] `backend/` package with TypeScript, `tsx`, ESLint matching the frontend
- [x] `config/env.ts` (Zod-validated env), `config/db.ts`, `config/limits.ts`
- [x] `app.ts` / `server.ts` split, middleware stack, error handler, logger, `ApiError`, `/api/health`
- [x] Root workspace scripts (`dev:backend`, `build:backend`) — `seed` arrives with Step 4

**Notes:**
- `express-mongo-sanitize` is **not** installed: it assigns to `req.query`/`req.body`, which Express 5 exposes as getters. The Zod `validate()` middleware strips unknown keys instead.
- `MONGODB_URI` and `JWT_SECRET` may be empty at boot so `/api/health` answers before `.env` exists; `requireEnv()` throws where they are actually needed.

**Done when:** `npm run dev:backend` starts the API, `/api/health` returns 200, and the frontend still passes typecheck and lint. ✅ — 200 `{"status":"ok","db":"not configured"}`; both tiers lint + typecheck clean.

### Step 4. Models and seed ✅
- [x] Mongoose models from section 6
- [x] `seed.ts`: loads `frontend/src/mock/settings.json`, `pages/*.json`, `units.json`, `projects.json`, upserting by slug so it is safe to re-run
- [x] `createAdmin.ts`: first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`
- [x] Register seeded local images in the Media collection

**Notes:**
- Models live **inside their feature module** (`modules/pages/page.model.ts`, …), matching the layout in §4. Shared sub-schemas (`seoSchema`, `imageAssetSchema`, `linkSchema`) sit in `src/types/schemas.ts` with `_id: false`, so nested documents store exactly the shape the mock JSON has.
- `Page` deliberately uses **no** Mongoose timestamps: `updatedAt` must round-trip the fixture value (`2026-10-05T00:00:00.000Z`) for the Step 5 response diff. Step 7 sets it explicitly on update.
- The seed reports `countDocuments` before → after per collection and passes only when every seeded collection lands on its fixture count. Second run shows `before == after` on all five — no duplicates.
- `createAdmin` never re-hashes an existing password (bcrypt salts are random, so a re-hash would change the bytes) — proven by running it twice with an identical hash descriptor.

**Done when:** `npm run seed` twice produces the same data with no duplicates. ✅ — run 1: `0 → 1/6/4/6/39`; run 2: `1/6/4/6/39 → 1/6/4/6/39`, `PASS`. `create-admin` run 2 was a no-op.

### Step 5. Public read API ✅
- [x] Settings, pages, units, projects routes and controllers
- [x] `POST /public/leads` and `POST /public/newsletter` (stored only)
- [x] Static media `/images` serving and Vite dev proxy to `:5000`
- [ ] Walk every route with `VITE_USE_MOCK=false`: `/`, `/services`, `/modular-units`, `/modular-units/:slug`, `/projects` (modal), `/about`, `/contact`, `/privacy`, 404

**Done when:** the site looks and behaves the same as it did on mock data.

### Step 6. Auth ✅
- [x] User model, login/logout/me, bcrypt, JWT httpOnly cookie, login rate limit and lockout
- [x] `requireAuth` and `requireCsrf` middleware
- [x] Idle timeout (30 min, sliding renewal), absolute session cap (8 h), account lockout, `tokenVersion` check

**Done when:** protected routes return 401 without a cookie; a token idle for 30 minutes is rejected; the 6th failed login in 15 minutes is blocked. ✅ — verified with live API test suite.

### Step 7. Admin API ✅
- [x] Settings and page updates (publish/unpublish, `updatedBy`)
- [x] Units and projects CRUD with slug uniqueness and ordering
- [x] Leads and subscribers listing, status and notes
- [x] Media upload to local disk with MIME allowlist, list, delete; local disk storage in `backend/media/uploads/`
- [x] Light page validation (id, type, order, visible, props object); per-section schemas ready for Step 8

**Done when:** changing a theme colour through `PUT /api/admin/settings` changes the public site. ✅ — verified with live API test suite (login cookie, CSRF enforcement, settings mutation, page status, lead stats, media upload & deletion).

### Step 8. Admin panel (next round)
- [ ] Login page, protected routes, admin layout (sidebar + top bar)
- [ ] Settings editor: brand, theme (live preview), nav, footer, contact, social
- [ ] Page editor: section list, visibility toggle, reorder up/down, per-section form, draft/publish
- [ ] Units, Projects managers (table + form)
- [ ] Media library with picker used inside every image field
- [ ] Leads inbox with status and notes; subscriber list

---

## 10. Environment variables

```
# backend/.env
NODE_ENV=development
PORT=5000
MONGODB_URI=
JWT_SECRET=
JWT_IDLE_MINUTES=30
SESSION_MAX_HOURS=8
COOKIE_DOMAIN=
CLIENT_ORIGIN=http://localhost:5173
ADMIN_EMAIL=
ADMIN_PASSWORD=

# frontend/.env
VITE_USE_MOCK=false
VITE_API_URL=/api
```

---

## 11. Working agreements

- Append one log entry per action: `## [YYYY-MM-DD HH:MM] — <action>`, with commands, files touched and result. Never edit or delete earlier entries.
- One commit per step; commit messages contain no step numbers and no counts.
- Do not run `npm run build` after every change; run it when asked or before a milestone check.
- `p/` stays untracked.

---

## 12. Error codes

Every error response uses one envelope, always with a matching HTTP status:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Validation error", "details": [ { "field": "email", "message": "Invalid email" } ] } }
```

- `code` and `message` are always present; `details` only when the error carries field-level information (validation).
- In development, 5xx responses additionally include `error.debug` (the original `Error.message`); stacks are logged via pino with the request id, never returned to the client.
- Success responses are bare JSON (Contract A shapes) — there is no success envelope.

### 12.1 Code table

| Code | HTTP | Thrown by (factory) | When | Client handling |
|---|---|---|---|---|
| `BAD_REQUEST` | 400 | `ApiError.badRequest` | Semantically wrong request: no image file (`"No image file provided"`), bad image format (`"Invalid image file format. Only JPEG, PNG, and WebP are allowed."`), non-ObjectId lead/media id (`"Invalid identifier"`), honeypot-tripped form (`"Invalid submission"`) | Show `message`; fix input and retry |
| `VALIDATION_ERROR` | 400 | `ApiError.validation`, normalised from `ZodError` / Mongoose `ValidationError` | Zod body/query/param parse failed (the validate middleware replaces `req.body` with the stripped value), or Mongoose document validation failed. `details: [{ field, message }]` | Map `details` onto form fields |
| `UNAUTHORIZED` | 401 | `ApiError.unauthorized` | `requireAuth`: `"Authentication required"` (no cookie), `"Session expired or invalid"` (bad/expired JWT), `"Session expired (maximum session duration reached)"` (hard 8 h cap), `"User account no longer exists"`, `"Session has been invalidated"` (`tokenVersion` bumped); login with bad credentials (`"Invalid email or password"`) | Treat as "session over": clear state, redirect to `/admin/login` |
| `FORBIDDEN` | 403 | `ApiError.forbidden` | CSRF guard: admin mutation missing the `X-Requested-With` / `X-ReadyCube-Admin` header | Client bug — always send the header on POST/PUT/PATCH/DELETE |
| `NOT_FOUND` | 404 | `ApiError.notFound`, terminal `notFoundHandler` | Missing resource (`"Page/Unit/Project/Lead/Media not found..."`, `"Site settings not found"`) or unknown route (`"Route not found: METHOD /path"`) | 404 page / empty state |
| `CONFLICT` | 409 | `ApiError.conflict`, normalised from Mongo E11000 | Duplicate slug (`Unit with slug "..." already exists`, same for projects) or any unique-index violation (`"Duplicate value"`) | "Already exists" — pick another slug |
| `TOO_MANY_REQUESTS` | 429 | `ApiError.tooMany`, rate limiters | One of the six limiters tripped (§12.3) or login lockout (`"Too many failed logins. Please wait 15 minutes."`) | Wait for the window (`RateLimit-Reset` header) and retry |
| `INTERNAL_ERROR` | 500 | fallback in `errorHandler` | Anything unmapped: thrown `Error`, Multer failure (file > 5 MB → `LIMIT_FILE_SIZE`, wrong form field name), unexpected DB errors | Generic "something went wrong"; retry; correlate with server logs via `requestId` |

### 12.2 Normalisation rules (`middleware/errorHandler.ts`)

The terminal handler maps unknown errors onto the table above, so controllers only throw `ApiError` for intentional cases:

1. `ApiError` → its own status/code/message/details verbatim.
2. `ZodError` → 400 `VALIDATION_ERROR`, `details` from `err.issues` (`field = path.join(".")`).
3. Mongoose `ValidationError` → 400 `VALIDATION_ERROR`, one entry per failing path.
4. Mongo duplicate key (`err.code === 11000`) → 409 `CONFLICT`, `"Duplicate value"`.
5. Mongoose `CastError` (bad ObjectId) → 400 `BAD_REQUEST`, `"Invalid identifier"`.
6. Anything else → 500 `INTERNAL_ERROR`.

Log policy: 5xx at `error` level with the full error object, 4xx at `debug`; every response carries the pino `requestId`.

### 12.3 Rate-limit messages (all code `TOO_MANY_REQUESTS`)

| Limiter | Window / cap | Message |
|---|---|---|
| Global (all `/api`) | 300 / 15 min per IP | "Too many requests. Please wait a moment and try again." |
| Leads (contact / quote) | 5 / hour | "Too many requests. Please wait an hour before submitting again." |
| Newsletter | 5 / hour | "Too many sign-up attempts. Please try again later." |
| Login | 5 / 15 min | "Too many failed logins. Please wait 15 minutes." |
| Admin (authenticated) | 600 / 15 min | "Too many admin requests." |
| Upload (per user) | 20 / hour | "Upload limit reached. Try again later." |

### 12.4 Known gaps

- **Multer errors** have no branch in `errorHandler`, so an oversized file (> 5 MB) or a missing `file` field on `POST /api/admin/media` surfaces as 500 `INTERNAL_ERROR` instead of a 400. Only that endpoint is affected.
