# ReadyCube Testing Plan

Scope: the whole system — Tier 1 frontend (`frontend/`, public site + admin panel) and Tier 2/3 backend (`backend/`, Express API + MongoDB). This plan defines the approach, the API/functional coverage and the UI checks, and is the reference for the test suite that will be added under `backend/src/__tests__`, `frontend/src/__tests__` and `e2e/`.

No test framework is installed yet — §2 proposes the stack, §12 defines how it is rolled out.

---

## 1. Goals and quality gates

| Goal | Measure |
|---|---|
| Every endpoint in the API spec (backend plan §7) covered by at least one happy-path + one rejection test | 100% endpoint coverage |
| Every error code (backend plan §12) exercised at least once | 8/8 codes |
| Zero regressions in the admin panel's publish flow (one-click save & publish, live preview) | E2E suite green |
| Public site renders identically against API data and against the mock adapter (Contract A) | Parity suite green |
| Quality gate for merge | `lint` + `typecheck` + unit/API suites green; E2E green on `main` |

Principles: tests assert on **behaviour and the Contract A shapes**, never on internals; every test owns its data (seeded fixtures, unique slugs/emails per run); no test depends on execution order.

---

## 2. Test strategy (pyramid)

| Level | Tooling (proposed) | What it covers | Runs |
|---|---|---|---|
| **Unit** | Vitest | Pure logic: zod schemas, `stripIds`/plain shaping, media path + magic-byte checks, rate-limit config, section registry mapping, slug utils | every commit |
| **API integration** | Vitest + Supertest + `mongodb-memory-server` (or a dedicated Atlas test DB) | Real Express app + real Mongo: routes, middleware chain, auth, validation, error envelope, rate limits | every commit |
| **UI component** | Vitest + @testing-library/react + jsdom | Section components with fixture props, form validation, admin field editors, mobile menu | every commit |
| **End-to-end** | Playwright (Chromium/Firefox/WebKit) | Full stacks: public journeys, admin CRUD journeys, responsive views | nightly + before release |
| **Manual / exploratory** | Checklist (§10) | Visual polish, motion, cross-browser quirks, content accuracy | per milestone |

Why Vitest: same Vite pipeline as the frontend, TS-native, one runner for both workspaces. Why Playwright: handles the httpOnly-cookie auth, viewport matrix and file uploads the admin needs.

---

## 3. Environments and test data

- **Backend tests:** `NODE_ENV=test`, in-memory Mongo (port per worker), `JWT_SECRET` fixed test value, tiny rate-limit overrides where the test needs to trip a limiter fast (config is centralised in `config/limits.ts` so limits can be injected).
- **Frontend tests:** mock adapter on (`VITE_USE_MOCK=true`) for component tests; real API for E2E.
- **Fixtures:** `backend/src/seed/seed.ts` is idempotent — reuse it as the base fixture (pages, units, projects, settings, media rows); E2E adds uniquely-suffixed records (`e2e-${Date.now()}`) to avoid collisions on a shared DB.
- **Accounts:** one seeded admin per environment; E2E logs in through the real login endpoint (no bypass middleware in test mode — the auth path itself is under test).
- **Images:** a tiny valid JPEG/PNG/WebP (correct magic bytes) plus deliberately corrupt files for the negative upload tests.

---

## 4. Backend API test plan

Auth legend: **P** = public (no cookie), **A** = admin cookie required, **C** = admin cookie + CSRF header required.

### 4.1 Health

| Endpoint | Cases |
|---|---|
| `GET /api/health` (P) | 200 with `db: connected`; boots without `MONGODB_URI` → `db: "not configured"`, still 200 |

### 4.2 Public API

| Endpoint | Happy path | Validation / negative | Edge |
|---|---|---|---|
| `GET /api/public/settings` (P) | 200, Contract A shape; nav sorted, `key` stripped | — | Nav item whose page is **draft** is hidden; external/hash links kept; empty nav OK |
| `GET /api/public/pages/:slug` (P) | 200, published page, only visible sections, ordered | Bad slug format → 400; unknown slug → 404 `NOT_FOUND` | Draft slug → 404; page with hidden sections → excluded; home slug `""`/`home` mapping |
| `GET /api/public/units` (P) | 200 list, published only, sorted by `order` | — | Unpublished unit excluded; empty collection → `[]` |
| `GET /api/public/units/:slug` (P) | 200 full doc (facts, steps, gallery) | Bad slug → 400; unknown → 404 | Draft unit → 404 |
| `GET /api/public/projects` (P) | 200 published, sorted | Unknown `type` → `[]` | `type` filter matches **type or status** (`completed`, `under construction`, `All`) |
| `GET /api/public/projects/:slug` (P) | 200 | Bad slug → 400; unknown → 404 | Draft → 404 |
| `POST /api/public/leads` (P) | 201, returns created lead, forced `status: "new"`, `notes: ""` | Invalid body → 400 `VALIDATION_ERROR` with `details`; honeypot `website` filled → 400 `"Invalid submission"` | `message` capped at 2000; 6th submit in the hour → 429 |
| `POST /api/public/newsletter` (P) | 201, idempotent upsert, email lowercased | Invalid email → 400; honeypot → 400 `"Invalid submission"` | Same email twice → one row; 6th in the hour → 429 |
| `GET /api/public/testimonials` (P) | 200 `[]` (stub) | — | — |

### 4.3 Auth

| Endpoint | Happy path | Negative / security |
|---|---|---|
| `POST /api/auth/login` (P) | 200, sets `readycube_token` httpOnly cookie, `lastLoginAt` written | Wrong password → 401 `UNAUTHORIZED`; 5 failures → lockout 15 min → 429 `TOO_MANY_REQUESTS`; lock expires → login works; body validated (`VALIDATION_ERROR`) |
| `POST /api/auth/logout` (P) | 204/200, cookie cleared; subsequent `me` → 401 | Logout twice → no error |
| `GET /api/auth/me` (A) | 200 profile | No cookie → 401 `"Authentication required"`; tampered JWT → 401; expired JWT → 401; `tokenVersion` bumped → 401 `"Session has been invalidated"` (global logout); user deleted → 401; hard 8 h cap → 401; sliding renewal re-issues the cookie at half the idle window |

### 4.4 Admin API

Every admin route additionally verifies the router guards: **no cookie → 401**, **cookie but missing `X-Requested-With`/`X-ReadyCube-Admin` on a mutation → 403 `FORBIDDEN`**, **rate cap 600/15 min → 429** (spot-check on one route).

| Resource | Happy path | Negative / edge |
|---|---|---|
| `GET /api/admin/dashboard` (A) | 200 with newLeads/counts/storage | — |
| `GET /api/admin/settings` (A) | 200 incl. `key` | — |
| `PUT /api/admin/settings` (C) | 200, upsert on `key: "site"`, partial merge; theme round-trips as `Record<string,string>` | Invalid body → 400 with per-field details |
| `GET /api/admin/pages` (A) | List incl. drafts | — |
| `GET /api/admin/pages/:slug` (A) | Draft page returned | Unknown → 404 |
| `PUT /api/admin/pages/:slug` (C) | Updates title/seo/sections/status; `updatedAt` written | Invalid section `type` → 400; unknown slug → 404 |
| `PUT /api/admin/pages/:slug` — **nav sync** | Renaming a page updates the matching `nav.items.$.label` (`home` ↔ `/`, others ↔ `/<slug>`) | Renaming a page with no nav entry → no-op, no error |
| `PATCH /api/admin/pages/:slug/status` (C) | Draft ⇄ published persists; public endpoint reflects it immediately | Invalid status → 400 |
| `GET/POST /api/admin/units` (A/C) | Create with full body; list sorted | Duplicate slug → 409 `CONFLICT`; invalid body → 400; missing required `heroImage.url` → 400 |
| `PUT/DELETE /api/admin/units/:id` (C) | Update/delete by ObjectId **and** by slug | Bad id → 400 `"Invalid identifier"`; missing → 404 |
| `GET/POST /api/admin/projects` (A/C) | Same pattern as units, incl. `featured`, `status` enum | Duplicate slug → 409; invalid enum → 400 |
| `GET /api/admin/leads` (A) | Pagination (`page`, `limit` ≤ 50), `status` filter, newest first | `limit` > 50 → 400; invalid status → 400 |
| `GET /api/admin/leads/stats` (A) | `{ newCount }` matches seeded data | — |
| `PATCH /api/admin/leads/:id` (C) | Status + notes only | Body with `name`/`email` → stripped/400; bad id → 400; missing → 404 |
| `DELETE /api/admin/leads/:id` (C) | Removed | Missing → 404 |
| `GET /api/admin/subscribers` (A) | Newest first | — |
| `GET /api/admin/media` (A) | Newest first | — |
| `POST /api/admin/media` (C) | File + row created, `url` under `/images/uploads/`, tags sanitised (≤ 8, ≤ 40 chars), `alt` defaults to filename stem; file served at that URL | No `file` field → 400; > 5 MB → 400 (see §12.4 gap — currently 500, test should encode the desired 400); spoofed EXE renamed `.jpg` → 400 magic-byte rejection; GIF → 400; 21st upload in the hour → 429 |
| `DELETE /api/admin/media/:id` (C) | Row + file both gone | Missing row → 404; file already missing on disk → row still deleted, 2xx (non-fatal cleanup) |
| `GET /api/admin/storage` (A) | Usage vs 500 MB budget, per-folder | — |

### 4.5 Cross-cutting backend checks

- **Error envelope (plan §12):** every 4xx/5xx above returns `{ error: { code, message, details? } }`; all 8 codes produced at least once; dev-only `debug` absent in prod mode.
- **Normalisation:** raw `ZodError`, Mongoose `ValidationError`, E11000 and `CastError` all map to the documented codes.
- **Response shaping:** every GET matches the Contract A mock shapes field-for-field (`stripIds`: no `_id`/`__v`, Dates → ISO, ObjectId → string) — a parity test diffs API JSON against `frontend/src/mock/*.json` keys.
- **Security:** CORS rejects an unknown origin with credentials; helmet headers present; JSON body > 100 KB → 400; SQL/NoSQL injection strings in slugs/filters are neutralised by zod stripping.
- **Seed:** `npm run seed` twice → no duplicate documents; media rows match files on disk after each run.
- **Graceful behaviour:** unhandled route → 404 `"Route not found: METHOD /path"`.

---

## 5. Frontend UI test plan

### 5.1 Public site (component tests + E2E)

| Area | Checks |
|---|---|
| Routing | `/`, `/services`, `/modular-units`, `/modular-units/:slug`, `/projects`, `/projects/:slug`, `/about`, `/contact`, `/privacy`, `/terms` render; unknown path → 404 page; lazy routes load |
| Section registry | Each of the 17 section types renders with fixture props; unknown type → skipped safely; hidden sections not rendered |
| Hero | Carousel cross-fades every 5 s, respects `prefers-reduced-motion` (no auto-advance), first slide `fetchPriority="high"`; **mobile (< 768px): logo centered with title/subtitle/chips stacked and centered; ≥ 768px: original row layout** |
| Header / MobileMenu | Desktop glass bar, active link state; **mobile overlay: links `text-lg`, close button, body scroll locked, contact + socials present**; nav comes from settings and hides draft pages |
| Footer | CMS columns, legal links, copyright, brand block |
| Contact form | Valid submit → success state, request hits `/api/public/leads`; field errors inline (RHF + zod); honeypot field hidden from users; double-submit prevented while pending |
| Newsletter | Valid/invalid email, success message, idempotent re-submit |
| Projects page | Filters (type/status), card grid, popup modal opens/closes (ESC, backdrop), gallery thumbnails switch |
| SEO | Document title `Ready Cube LLC | <Page>` per route, meta description, OG tags, favicon |
| Mock/API parity | Same screens render with `VITE_USE_MOCK=true` and against the real API — no missing-data crashes |

### 5.2 Admin panel (E2E, logged in through `/admin/login`)

| Screen | Checks |
|---|---|
| Login | Wrong password → error banner; lockout after 5 → 429 message; success → dashboard; cookie is httpOnly (not readable from JS) |
| Session | Idle warning appears near expiry, "Stay Signed In" renews, expired session bounces to login with a message |
| Pages editor | Open `?edit=<slug>`; edit a field → "Unsaved changes" pill + Discard appear; **top-bar Save Changes is the only save action (no floating panel)**, one click → success banner "changes are live", caches refreshed, public page shows the edit; hide/show section updates preview; reorder persists after reload; draft toggle hides the page from public nav; unsaved-changes guard on close/back |
| Live preview | Draft edits appear in the preview pane without saving; a broken section shows the contained error card, not a white screen |
| Units / Projects | Create (auto-slug), edit, gallery/tag fields, duplicate slug → 409 message, publish toggle flips public visibility, delete with confirmation |
| Media Library | Multi-upload queue, per-image tag dialog, "apply tag to all", tag filter, delete removes from list and public picker, oversized/corrupt file → error banner |
| Leads Inbox | Pagination, status filter, notes save, delete, sidebar badge decrements |
| Settings | Theme colour edit changes the public site colours after save; nav reorder/visibility affects header; brand logo swap propagates |
| Chrome | Sidebar collapse persists in `localStorage`; mobile drawer full-width; crash boundary shows recovery card on a deliberately broken record without killing the app |
| Logout | Cookie cleared; admin routes inaccessible afterwards |

### 5.3 Responsive & accessibility

- Viewports: 360×800, 390×844 (phones), 768×1024, 1024 (tablet), 1440, 1920 (desktop). Hero, menus, editors, modals and tables checked at each.
- Admin editors: preview stacks above form below `lg`; no horizontal overflow anywhere.
- A11y: keyboard-only path through nav, forms and the admin (visible focus, ESC closes modals, focus trap in dialogs), alt text on content images, labelled inputs, contrast of gold-on-navy and stone palettes, `prefers-reduced-motion` disables animation.
- Visual regression: Playwright screenshots of every public route + admin screen per viewport, compared against baselines.

---

## 6. Non-functional

| Area | Approach |
|---|---|
| Load / limits | Scripted bursts confirming each of the six limiters returns 429 with the documented message and `RateLimit-Reset` header |
| Performance budgets | Public route TTI on a cold cache; API p95 for `GET /api/public/*` < 200 ms on the seeded dataset; bundle size gate (initial JS budget) |
| Security review | Manual pass: cookie flags (`httpOnly`, `SameSite=Lax`, `Secure` in prod), CSRF header required on all admin mutations, path-traversal attempts on media URLs, upload spoofing, injection strings, auth bypass attempts on every admin route |
| Reliability | Kill Mongo mid-run → health reports disconnected, API fails gracefully; disk full on media delete → row still removed |
| Data integrity | After any admin mutation, disk/DB media invariant holds (row ⟺ file) |

---

## 7. CI / execution

1. **Per PR:** `npm run lint`, `npm run typecheck`, backend unit + API suites, frontend component suite.
2. **Nightly / pre-release:** full Playwright E2E against a seeded staging DB, all three browsers, visual regression diff.
3. **Reporting:** Vitest coverage (target: ≥ 80% statements on `backend/src`, branches on middleware/controllers), Playwright HTML report + traces on failure.
4. **Conventions:** test ids via `data-testid` for E2E selectors; describe blocks mirror the route map (`public/units`, `auth/login`, `admin/media`); every test self-cleans or uses unique suffixes; no `.only` in committed code (lint rule).

---

## 8. Rollout steps (when the suite is built)

1. Add Vitest + Supertest + `mongodb-memory-server` to `backend/`, wire `npm test` and a `test` workspace script at the root.
2. Implement §4 (API) first — it locks the Contract A shapes and the §12 error codes.
3. Add Testing Library to `frontend/` for §5.1 component tests.
4. Add Playwright (`e2e/`) for §5.2 admin journeys and §5.3 responsive/visual baselines.
5. Turn the quality gates on in CI once the suites are green.

## 9. Out of scope (for now)

- Testimonials (API stub returns `[]`; module deferred).
- Email delivery (newsletter stores only, no outbound mail yet).
- Multi-browser admin support beyond Chromium/Firefox/WebKit smoke.
- Load testing above limiter-tripping scale (single-tenant site).
