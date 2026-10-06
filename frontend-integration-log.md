# ReadyCube — Frontend Integration Log

**Append-only journal.** Record every integration action with date and time.
Rules: never overwrite, delete, reorder or rewrite existing entries — append new entries at the bottom in the format:

```
## [YYYY-MM-DD HH:MM] — <action>
- **Command/files:** ...
- **Result:** ...
```

Corrections are appended as new entries, not edits.

---

## [2026-10-05 14:41] — Integration docs created

- **Command/files:** Created `frontend-integration-plan.md` (3-tier architecture, Contract A, shadcn + taste-skill integrations, build steps, log protocol) and this log file.
- **Result:** Integration plan and append-only log protocol in place before any tooling runs.

## [2026-10-05 14:43] — Installed taste-skill design skills

- **Command/files:** `npx skills add Leonxlnx/taste-skill --agent opencode -y` (first run without flags cancelled: non-TTY). Installed to `.agents\skills\` — 13 skills incl. `design-taste-frontend` (v2, install name), `design-taste-frontend-v1`, `minimalist-ui`, `redesign-existing-projects`, etc.
- **Result:** Success. Security assessments: all Safe / 0 alerts / Low Risk. The `design-taste-frontend` skill governs UI work per integration plan §4.2.

## [2026-10-05 14:51] — Scaffolded Vite + shadcn app (preset bxxFPLqpE)

- **Command/files:** `npx shadcn@latest init --preset bxxFPLqpE --template vite -n client -y` (run at repo root; two earlier attempts failed: no-TTY name prompt, then `dest already exists` because of a pre-created empty `client/` dir — removed it and retried). Creates `client/` with Vite 8 + React 19 + TypeScript 6 + Tailwind v4 + shadcn style `base-maia`, ESLint/Prettier, `button.tsx` + `lib/utils.ts`, `components.json`, `src/index.css`.
- **Preset decode:** `npx shadcn@latest preset decode bxxFPLqpE` → style `maia`, baseColor/theme/chart `neutral`, icon library `lucide`, fonts figtree / nunito-sans, radius small, menuAccent subtle.
- **Result:** App scaffolded in `client/`; deps installed (`npm install` ran as part of init).

## [2026-10-05 14:52] — Integration docs restored (file loss recovery)

- **Command/files:** `frontend-integration-plan.md` and `frontend-integration-log.md` were found missing from the repo root despite prior creation. Plan doc re-created from known content; this log re-created with all prior entries preserved verbatim.
- **Result:** Both docs restored. No entries lost.

## [2026-10-05 14:54] — Restructured repo to frontend/ + backend/ (3-tier layout)

- **Command/files:** User direction: "client unwanted — frontend and backend". Renamed `client/` → `frontend/` (Tiers 1), created `backend/` with a README placeholder (Tiers 2–3, Phase 2). Updated `frontend/package.json` name → `readycube-frontend`; `frontend-integration-plan.md` references updated `client/` → `frontend/`.
- **Result:** Root now: `frontend/`, `backend/`, integration docs, spec docs, `.agents/skills/`.

## [2026-10-05 15:00] — Step-by-step git commits started (repo had zero commits)

- **Command/files:** Created root `.gitignore`. Commits: (1) `dab5065` docs — spec, MERN plan, integration plan/log; (2) `385b628` taste-skill `.agents/` + `skills-lock.json`; (3) `d9ef4d3` scaffold — `frontend/` (Vite 8, React 19, TS, Tailwind v4, shadcn `base-maia`, app deps, shadcn components card/input/textarea/select/accordion/label/badge/separator), `backend/` placeholder, plus ReadyCube theme in `src/index.css`, Contract A `src/types/`, `src/lib/schemas.ts`, `src/mock/settings.json`. Fixed: `frontend/` had an embedded `.git` (added as gitlink) — removed nested repo and amended commit. Removed stray duplicate `frontend/frontend-integration-log.md`.
- **Result:** Repo history started; `git status` clean except new work in progress.

## [2026-10-05 15:09] — Contract A committed; docs file-shuffle anomaly recovered

- **Command/files:** Commit `531a673` feat(tier-1): Contract A — `src/types`, `src/lib/schemas.ts`, `src/api/` (mock/real adapter, `VITE_USE_MOCK` switch), `src/mock/` (6 pages, units, projects, testimonials, settings), hooks (`useSiteSettings`, `usePage`, `useSiteTheme`), `Seo.tsx` (react-helmet-async replaced — no React 19 support), 28 SVG placeholders in `public/images/`, `.env.example`. Typecheck passes (`tsc --noEmit`).
- **Anomaly:** `frontend-integration-plan.md` was found moved from repo root into `frontend/` (second doc shuffle this session); root log copy likewise briefly displaced earlier. Restored plan from git (`git checkout --`), deleted stray `frontend/` copy, verified UTF-8 clean (19 em-dashes intact). Root remains the authoritative location for both docs.
- **Result:** Contract A layer committed; docs restored at root.

## [2026-10-05 15:20] — Pages, routes and verification green

- **Command/files:** Added pages (`PageView` generic JSON renderer, `UnitDetail` single template, `ProjectsPage` with filters, `ProjectDetail`, `ContactPage` RHF+Zod form, `Legal`, `NotFound`), `App.tsx` routes with lazy loading, `main.tsx` providers (TanStack Query, BrowserRouter, light theme), `index.html` SEO tags, `social-icons.tsx` inline brand SVGs.
- **Build fixes:** `tsc --noEmit` was passing vacuously (solution-style tsconfig with references checks nothing in non-build mode) — switched verification to `npm run build` (`tsc -b`), which surfaced real errors: lucide-react v1 dropped brand icons (Facebook/Instagram/Youtube) → replaced with inline SVGs; `z.email()` top-level API unavailable on resolved zod entrypoint → `z.string().email()`; `Seo` returned `void` (invalid React 19 component type) → returns `null`.
- **Verification:** `npm run build` OK (2s, code-split routes), `npm run lint` OK, preview smoke: all routes (`/`, `/services`, `/modular-units/adu`, `/projects`, `/projects/mixed-use-nyc`, `/contact`, `/privacy`, 404 fallback) return 200 with SPA root + correct title; `/images/hero.svg` serves as `image/svg+xml`.
- **Note:** commit messages for this repo exclude step numbers/counting per maintainer direction.
- **Result:** Tier 1 complete against mock Contract A.

## [2026-10-06 09:45] — Real imagery from `p/` sorted into project structure + home cover carousel

- **Command/files:** Source folder `p/` (38 webp) sorted by filename prefix and copied into `frontend/public/images/<category>/` with kebab-case names, original numbers preserved (no re-index, no collisions): `cover/cover-1..4`, `plans/plan-1..6`, `interior/in.webp` + `in-2..7`, `bathroom/bathroom-1..2`, `staircase/stair-case.webp`, `box/box.webp` + `box-2..9`, `site/site.webp` + `site-1` + `site-3`, `brand/` (6 logos, `ready+(1).webp` → `ready-1.webp`, `single logo black whitw.webp` → `single-logo-black-white.webp`). `p/` kept as untouched source (still untracked).
- **Hero carousel:** `types/index.ts` `HeroProps` gained optional `images?: ImageAsset[]` (no zod change — `lib/schemas.ts` has no hero schema); `sections/Hero.tsx` renders stacked absolutely-positioned layers cross-fading on a 5s `setInterval`, paused when `useReducedMotion()`, first slide `fetchPriority="high"`, others `aria-hidden` + `decoding="async"`; falls back to single `image` when `images` absent. `mock/pages/home.json` hero now feeds `/images/cover/cover-1..4.webp` with descriptive alts.
- **Nav:** `mock/settings.json` `nav.items` gained `{ label: "Home", path: "/", order: 0 }` first — `Header.tsx` and `MobileMenu.tsx` both read this list, so desktop + mobile nav updated from one edit.
- **Cleanup:** removed 5 unreferenced duplicates from `public/images/` (`hero-cover.webp`, `hero-slide-2/3/4.webp`, root `logo.webp`, ~2.7 MB).
- **Verification:** `npm run typecheck`, `npm run lint`, `npm run build` all green; `dist/images/` contains all 8 category folders.

## [2026-10-06 09:47] — Logo wired with full details (header, mobile, footer, SEO)

- **Command/files:** `mock/settings.json` `brand.logoUrl` → `/images/brand/logo.webp` (real full-colour logo; `faviconUrl` stays `/images/logo.svg` for broad favicon support), `seoDefaults.ogImage` → `/images/cover/cover-1.webp`. `Header.tsx` + `MobileMenu.tsx`: fallback src → `/images/brand/logo.webp`, `alt=""` → `` `${brand.name} logo` ``. `Footer.tsx`: new brand block above the link columns — logo (h-12/md:h-14), brand name, gold tagline, address. `index.html`: `og:image` → `/images/cover/cover-1.webp`.
- **Result:** one canonical logo source (`public/images/brand/`) drives header, mobile menu, footer and social share image; typecheck/lint/build green.

## [2026-10-06 09:54] — White-glass navigation bar (full-area frosted bar)

- **Command/files:** `Header.tsx` rewritten: fixed header now holds a floating full-width rounded bar (`container-site` → `rounded-full border backdrop-blur-2xl`), i.e. the glass covers the whole nav area instead of separate pills. Glass stack: `bg-white/65` (top) / `bg-white/80` (scrolled), `border-white/60` / `border-gold/50`, `ring-1 ring-white/50` / `ring-gold/30`, `shadow-[0_8px_32px_...]`, plus a `before:` top-half `from-white/45` gradient sheen for the highlight; `overflow-hidden` keeps the sheen clipped to the pill.
- **Legibility:** hero cover image blurs through the frosted surface while text switches to navy for contrast over light _and_ dark pages — links `text-navy/80` (active `bg-navy text-white`), phone `text-navy/80` + `text-gold-600` icon, CTA stays gold, hamburger `border-navy/30`; individual glass chips around logo/nav/right cluster removed (redundant inside the full bar). Scrolled state adds gold hairline via bar border; full-width gold line removed.
- **Mobile menu:** overlay changed `bg-navy` → `bg-navy/85 backdrop-blur-xl` (page shows blurred behind), top row mirrors the desktop glass bar (same border/bg/ring/sheen), close button navy, link rows are glass pills (`bg-white/15 ring-white/25 backdrop-blur-xl`).
- **Verification:** `npm run lint` OK, `npm run build` OK (`tsc -b` + vite, 2.7s).

## [2026-10-06 12:27] — Hero content box width reduced (small/medium), high-res width restored

- **Command/files:** `sections/Hero.tsx` hero content wrapper (`motion.div` around logo + eyebrow/title/subtitle/chips). Requested from user inspection: the inner content box measured `960 × 213` and had to be narrower on smaller screens. Class change: `max-w-5xl` → `max-w-4xl` (960px → ~832px content width below 1281px). First pass also narrowed the large breakpoint (`min-[1281px]:max-w-4xl` → `max-w-3xl`); user asked for the previous width back at high resolution, so `min-[1281px]` now keeps `max-w-4xl` + `p-10` exactly as before (redundant `min-[1281px]:max-w-4xl` dropped since it matches the base value). Final: `mx-auto w-full max-w-4xl p-6 md:p-8 min-[1281px]:p-10`.
- **Result:** hero text box is narrower on small/medium viewports; ≥1281px layout unchanged from the previous design. `npm run typecheck` OK.
- **Note:** `p/` (raw 38-webp source, ~19MB) intentionally left untracked per maintainer — its files already live in `frontend/public/images/<category>/`.

## [2026-10-06 14:03] — Tighter page rhythm, leaf ornament removed, footer rebuilt, newsletter merged into final CTA

- **Section gaps:** `index.css` `.section` padding-block `4.5rem → 3rem` (mobile) and `7.5rem → 5rem` (≥768px) — every section-to-section gap on the site is ~33% tighter.
- **Leaf ornament removed everywhere:** `LeafDivider` usages deleted from `Footer`, `MobileMenu`, `PageHero`, `QuoteBand`, `FinalCta`, `ThreeColumnFeatures`, `FeatureListWithImage`, `ContactPage` (×2) and `UnitDetail`, plus all imports. `components/ui/leaf-divider.tsx` is left in the tree unused (kept for easy restore).
- **Footer rebuild (`layout/Footer.tsx`):** logo switched to `/images/brand/logo.webp` inside a small white rounded box (`rounded-2xl bg-white p-2 md:p-2.5`, `h-12 md:h-14`); company block now stacks logo → name → tagline → address → social icons; brand block sits inline with the nav columns as one centered group (`xl:justify-center`, no `flex-1`, `xl:gap-44`); nav columns rebuilt in `mock/settings.json` to **Pages | Contact Us | Follow us** (old Address/Contact columns merged — Contact Us carries the address + phone + email), widths pinned `lg:grid-cols-[200px_300px_1fr]` with `gap-x-4 gap-y-6`; bottom bar compressed (`mt-4 pt-3 gap-2`, `text-xs`) with its divider limited to content width (bar lives in its own `container-site`, not full-bleed); container `py-14 md:py-20` → `pt-12 pb-8` so the 1200×360 content block dropped to ~300px; copyright line is now `© 2026. Cyrus Information Technologies (Pvt) Ltd. All rights reserved.` with the company name hyperlinked to https://www.cyrusit.net/, colored `text-gray-brand` to match the Privacy / Terms links exactly.
- **Newsletter + FinalCta merged into one layout (home page):** form logic extracted into `components/sections/NewsletterForm.tsx` (shared); `FinalCtaProps` gained optional `newsletter?: { title }` (`types/index.ts`), so `FinalCta` renders the signup block and the "Let's build!" CTA inside a single section; `mock/pages/home.json` dropped the standalone `newsletter` section and passes `props.newsletter.title = "Get project updates and offers"` instead. FinalCta background is now a `from-navy via-navy/85 to-navy/95` gradient (seamless with the solid navy above) and its padding was matched to the newsletter rhythm (`pt-12 pb-16 md:pt-14 md:pb-24`). `Newsletter.tsx` is now a thin wrapper around the shared form. Pages without `props.newsletter` render the plain CTA as before.
- **Home page content:** removed the `quoteBand` section ("We deliver, and we succeed.") — `QuoteBand.tsx` component stays registered for future use; final CTA renumbered to `order: 9`.
- **Workflow note (maintainer):** do not run `npm run build` after every change — only when explicitly asked.
- **Verification:** `npm run build` OK (`tsc -b` + vite, 2.21s) after the merge; `home.json` / `settings.json` re-validated as JSON. `p/` left untracked per maintainer.

## [2026-10-06 15:09] — Real webp images wired into Services, Modular Units, Unit detail, and About pages

- **Files:** `mock/pages/services.json`, `mock/pages/modular-units.json`, `mock/units.json`, `mock/pages/about.json`
- **Services page:** `PageHero` gained `cover/cover-2.webp` as background. All 7 `imageTextRow` sections replaced SVG placeholders with real webps — Design: `interior/in.webp`, Build: `box/box.webp`, Perform: `interior/in-4.webp`, Protect: `site/site-1.webp`, Save: `plans/plan-2.webp`, Sustain: `interior/in-5.webp`, Support: `interior/in-2.webp`. Final CTA → `site/site.webp`.
- **Modular Units page:** `PageHero` gained `cover/cover-3.webp`. Card images: ADU → `box/box-4.webp`, Stairwell → `staircase/stair-case.webp`, Bathrooms → `bathroom/bathroom-1.webp`. CTA → `box/box-2.webp`.
- **Unit detail pages (`units.json`):** All four units given real heroImage + gallery webps — ADU: `box/box-5.webp` hero + box-4/6/7 gallery; Stairwell: `staircase/stair-case.webp` + in-3/in-6; Bathrooms: `bathroom-1/2.webp`; Custom Buildings: `box/box-9.webp` + `site/site-3.webp`.
- **About page:** `PageHero` → `cover/cover-4.webp`. Rows: Innovative Design → `interior/in-4.webp`, Speed → `box/box-6.webp`, Durability → `site/site-1.webp`, Cost Savings → `plans/plan-4.webp`. Final CTA → `site/site.webp`.
- **Result:** All SVG placeholder images replaced with real photography across Services, Modular Units, Unit detail, and About pages.

## [2026-10-06 15:13] — Real webp images wired into Projects page and all project cards

- **Files:** `mock/pages/projects.json`, `mock/projects.json`
- **Projects page hero:** `PageHero` gained `cover/cover-1.webp` as background.
- **Project heroImages (card thumbnails):** All 6 projects assigned cover images — Mixed Use NYC: `cover-1.webp`, Affordable Housing: `cover-2.webp`, Rear Addition: `cover-3.webp`, Senior Housing: `cover-4.webp`, Single Family: `cover-1.webp`, Mixed Use (Construction): `cover-2.webp`.
- **Project galleries (detail page):** Each project expanded from 1 SVG to 4 real webp gallery images — Mixed Use NYC: box-3/2/in-2/plan-2; Affordable Housing: in-7/in/box-4/plan-5; Rear Addition: box-8/site-3/box-7/in-3; Senior Housing: in-6/in-5/plan-6/box-5; Single Family: box/plan-3/box-9/in-4; Mixed Use (Construction): site-1/plan-1/site/box-6.
- **Result:** Projects listing shows high-quality cover photos on every card; detail pages display 4-image gallery grids with exterior + interior + plan shots.

## [2026-10-06 15:17] — PageHero redesigned: tall, image-forward, full cover visibility

- **Files:** `src/components/sections/PageHero.tsx`
- **Height:** Section now uses `min-h-[520px] min-h-[75svh]` (`flex-col justify-end`) — stretches to 75% viewport, minimum 520px on short screens (1280x720 and below).
- **Image clarity:** Cover image opacity raised `opacity-25` → `opacity-75`; `object-position` set to `object-[center_30%]` to show the most architectural part of each photo.
- **Gradient:** Heavy `bg-gradient-to-r from-navy via-navy/90 to-navy/60` replaced with bottom-up fade `from-navy/85 via-navy/30 to-transparent` — image visible in upper portion, text legible at bottom.
- **Top nav tint:** Reduced from `h-40` to `h-24` (mobile) / `h-32` (md+) — protects transparent header without obscuring the photo.
- **Text padding:** Responsive `pt-28 sm:pt-32 md:pt-40` instead of flat `pt-40` — text does not eat image space on 720p screens.
- **Conditional layout:** Pages without a cover image keep the original compact style; pages with an image get the tall cinematic layout.
- **Result:** PageHero cover images are clearly visible on first impression across all inner pages at all viewport sizes.

## [2026-10-06 15:30] — QuoteBar budget input & Contact pre-fill flow, Hero high-res scale, Nav CTA update

- **Files:** `src/types/index.ts`, `src/lib/schemas.ts`, `src/mock/settings.json`, `src/mock/pages/home.json`, `src/components/sections/QuoteBar.tsx`, `src/components/sections/Hero.tsx`, `src/pages/ContactPage.tsx`, `src/components/sections/FinalCta.tsx`
- **Nav CTA:** Changed navbar CTA copy from "Get a Free Quote" to "Let's Build!" in `mock/settings.json`.
- **Hero width:** Updated hero content box to `max-w-4xl` on regular screens and `min-[1281px]:max-w-5xl min-[1281px]:p-10` on high-resolution viewports.
- **QuoteBar overhaul:** Removed timeline selector, added free-text budget input with placeholder `e.g. $150k or Not sure`. Updated helper copy to explain project evaluation and detail delivery. On submit, encodes `projectType`, `location`, and `budget` into URL search params and navigates seamlessly to `/contact`.
- **Contact page integration:** Contact form reads search parameters on load (`useSearchParams`) and automatically pre-populates project type, location, and budget. Added an informative pre-fill badge notice, an "Estimated budget" field, updated confirmation text ("We'll evaluate your project details and send you a full breakdown shortly"), and added a 3-step "How it works" guidance block in the contact info card.
- **Result:** Complete end-to-end flow from hero estimate bar directly to pre-filled contact page; nav CTA updated to "Let's Build!".

## [2026-10-06 15:39] — Inner pages hero content centered over cover image

- **Files:** `src/components/sections/PageHero.tsx`, `src/pages/UnitDetail.tsx`, `src/pages/ProjectDetail.tsx`
- **Centered composition:** Updated `PageHero` (Services, Modular Units, Projects, About, Contact) as well as `UnitDetail` and `ProjectDetail` heroes to center title, eyebrow, subtitle, chips, and CTA buttons both vertically and horizontally (`items-center justify-center text-center`).
- **Balanced spacing:** Refined padding to `pt-28 pb-16 sm:pt-32 md:pt-36 md:pb-20` over high-contrast cover imagery (`object-[center_35%]` and balanced `from-navy/75 via-navy/40 to-navy/85` gradient overlay).
- **Result:** All inner pages have text and badges centered over the cover image across all device resolutions.

## [2026-10-06 15:40] — Removed small eyebrow text above main titles in inner page heroes

- **Files:** `src/components/sections/PageHero.tsx`, `src/pages/UnitDetail.tsx`
- **Clean header layout:** Removed the small eyebrow text component above the main `h1` titles across all inner pages (`PageHero` for Services, Modular Units, Projects, About, Contact) and the Unit detail hero (`UnitDetail`), creating a cleaner, more impactful title hierarchy centered over the cover photos.
- **Result:** Inner page heroes display clean, centered titles and descriptions without top eyebrow labels.

## [2026-10-06 15:42] — FinalCta: Rendered "Let's build!" title above action buttons on inner pages

- **Files:** `src/components/sections/FinalCta.tsx`, `src/mock/pages/services.json`, `src/mock/pages/modular-units.json`, `src/mock/pages/about.json`
- **Inner page CTA title:** Updated `FinalCta.tsx` so pages without the newsletter block (Services, Modular Units, About) render their section title (`props.title`) as a prominent heading above the action buttons (`Contact Us Today`, `Get a Free Quote`, etc.).
- **Consistent copy:** Standardized inner page CTA titles to `"Let's build!"` across `services.json`, `modular-units.json`, and `about.json`.
- **Result:** Inner pages show the bold "Let's build!" heading directly above the "Contact Us Today" / CTA buttons.



