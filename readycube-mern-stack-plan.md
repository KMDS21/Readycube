# Ready Cube LLC: MERN Stack Plan

Companion to `readycube-site-spec.md` (content, UI and colors).
Goal: a public marketing website plus a backend and an **admin panel where the admin can customize the site** (content, images, colors, navigation, units, projects, testimonials, leads).
Build order: **frontend first**, then backend, then admin panel.

---

## 1. Stack choices

| Layer | Choice | Why |
|---|---|---|
| Frontend | **React 18 + Vite** | Fast dev, simple build, easy to deploy anywhere |
| Routing | React Router v6 | Public routes + lazy-loaded `/admin` routes |
| Styling | **Tailwind CSS + CSS variables** | Your palette (`#132229`, `#DFB16B`, `#D9D9D9`) lives in CSS variables, so the admin can change colors at runtime |
| Animation | Framer Motion | Fade-up on scroll, carousel, menu overlay |
| Data fetching | TanStack Query (React Query) + Axios | Caching, loading and error states, easy invalidation after admin edits |
| Forms | React Hook Form + Zod | Quote form, contact form, admin forms with shared validation |
| Carousel | Embla Carousel | Light, touch-friendly, scroll-snap feel for the Modular Units carousel |
| SEO | react-helmet-async | Per-page title and description (the current site lacks these) |
| Backend | **Node.js + Express** | Standard MERN REST API |
| Database | **MongoDB Atlas + Mongoose** | Flexible documents suit a section-based page builder |
| Auth | JWT in httpOnly cookie, bcrypt password hashing | Safer than localStorage tokens |
| Validation | Zod (same schemas as the frontend where possible) | One source of truth for rules |
| Uploads | Multer + **Cloudinary** | Image hosting, resizing and CDN without managing files on the server |
| Email | Nodemailer (SMTP) or Resend | Notify the admin of new quote requests |
| Security | helmet, cors (allow-list), express-rate-limit, express-mongo-sanitize | Basic hardening for public forms and login |
| Admin UI | Same React app under `/admin` (lazy-loaded) | Reuses components, theme and API layer; split later if needed |
| Hosting | Frontend: Vercel or Netlify. API: Render or Railway. DB: Atlas. Media: Cloudinary | All have free or cheap tiers |

---

## 2. Architecture

```
Browser (React SPA)
  ├─ Public site  ──GET──▶  /api/public/*   (no auth, cached)
  └─ Admin panel  ──CRUD─▶  /api/admin/*    (JWT cookie, role check)
                               │
                          Express API ──▶ MongoDB Atlas
                               │
                               └──▶ Cloudinary (images), SMTP (emails)
```

**Key idea, content-driven pages.** Pages are not hard-coded. Each page is a document with an ordered list of **sections** (hero, about, unit carousel, steps, features, project grid, testimonials, CTA, etc.). The frontend maps each section `type` to a React component and passes its `props`. The admin edits the props, reorders sections, and toggles them on or off. This is what makes the site customizable.

---

## 2a. Architecture decision: 3-tier (confirmed)

We are building a **3-tier application**, not microservices.

| Tier | Technology | Responsibility |
|---|---|---|
| Presentation | React SPA (public site + `/admin`) | UI, routing, forms, admin editors |
| Application | One Express API (modular monolith) | Business logic, auth, validation, uploads, email |
| Data | MongoDB Atlas (+ Cloudinary for images) | Content, settings, users, leads, media records |

- The backend is a single deployable app, organized by feature (pages, units, projects, leads, media, users) and layered as routes, controllers, services.
- Reason: small load, closely related data, faster to build, debug and host.
- If a part grows later (for example leads/email or media processing), its feature module can be extracted into its own service.

---

## 3. Repository layout (monorepo)

```
readycube/
├─ client/                     # React app (public site + /admin)
│  ├─ src/
│  │  ├─ api/                  # axios instance, endpoint functions, mock adapter
│  │  ├─ components/
│  │  │  ├─ layout/            # Header, Footer, MobileMenu, FloatingContact
│  │  │  ├─ sections/          # Hero, AboutIntro, UnitCarousel, StepsRow, ...
│  │  │  ├─ ui/                # Button, Eyebrow, SectionHeading, Card, Input, LeafDivider
│  │  │  └─ admin/             # AdminLayout, Table, Editor panels, MediaPicker
│  │  ├─ pages/                # Home, Services, ModularUnits, UnitDetail, Projects, ProjectDetail, About, Contact
│  │  ├─ pages/admin/          # Login, Dashboard, Pages, Units, Projects, Testimonials, Leads, Media, Settings
│  │  ├─ hooks/                # useSiteSettings, usePage, useTheme
│  │  ├─ lib/                  # sectionRegistry.js, theme.js, zod schemas
│  │  ├─ mock/                 # JSON content used in Phase 1
│  │  └─ styles/               # tailwind.css, tokens.css
│  └─ vite.config.js
├─ server/
│  ├─ src/
│  │  ├─ config/               # env, db connection, cloudinary
│  │  ├─ models/               # User, SiteSettings, Page, Unit, Project, Testimonial, Lead, Media
│  │  ├─ routes/               # public.routes.js, admin.routes.js, auth.routes.js
│  │  ├─ controllers/
│  │  ├─ middleware/           # auth, role, validate, errorHandler, upload, rateLimit
│  │  ├─ services/             # email, media, seed
│  │  └─ app.js / server.js
│  └─ .env.example
├─ package.json                # workspaces + scripts (dev runs both)
└─ README.md
```

---

## 4. Data models (MongoDB / Mongoose)

**SiteSettings** (single document)
- `brand`: name, logoUrl, faviconUrl, tagline
- `theme`: `navy`, `gold`, `gray`, `paper`, `white`, `navy700`, `gold600`, `inkMuted`, `headingFont`, `bodyFont`, `radius`, `buttonStyle`
- `contact`: phone, email, address, mapUrl, whatsapp
- `social`: instagram, youtube, facebook
- `nav`: array of `{label, path, visible, order}` + header CTA `{label, path}`
- `footer`: columns (links), legal links, copyright text
- `seoDefaults`: title template, description, ogImage

**Page**
- `slug` (home, services, about, contact, modular-units), `title`, `seo {title, description, ogImage}`
- `sections`: array of `{id, type, visible, order, props}`. `props` is a flexible object validated per `type`.
- `status` (draft / published), `updatedAt`

**Unit** (ADU, Stairwell, Bathroom, Custom, plus any the admin adds)
- `slug`, `name`, `tagline`, `heroImage`, `gallery[]`, `summary`, `highlights[]`, `facts[]`, `steps[]`, `testimonialIds[]`, `order`, `published`, `seo`

**Project**
- `slug`, `title`, `type` (mixed use, affordable housing, senior housing, single family, addition), `location`, `status` (completed / under construction), `description`, `heroImage`, `gallery[]`, `videoUrl`, `featured`, `order`, `published`, `seo`

**Testimonial**
- `name`, `role/location`, `quote`, `photo`, `featured`, `published`

**Lead** (quote and contact submissions)
- `name`, `email`, `phone`, `projectType`, `location`, `timeline`, `message`, `source` (hero bar, contact page, ADU page, ...), `status` (new / contacted / closed), `notes`, `createdAt`

**Media**
- `url`, `publicId`, `alt`, `width`, `height`, `tags[]`, `uploadedBy`

**User** (admin accounts)
- `name`, `email`, `passwordHash`, `role` (`admin` / `editor`), `lastLoginAt`

---

## 5. API design

### Public (no auth, cacheable)
| Method | Endpoint | Returns |
|---|---|---|
| GET | `/api/public/settings` | Brand, theme, nav, footer, contact, social |
| GET | `/api/public/pages/:slug` | Page with visible, ordered sections |
| GET | `/api/public/units` / `/:slug` | Published units / one unit |
| GET | `/api/public/projects` / `/:slug` | Published projects (filter by `type`, `featured`) |
| GET | `/api/public/testimonials` | Published testimonials |
| POST | `/api/public/leads` | Create lead (rate-limited, validated, honeypot field) |
| POST | `/api/public/newsletter` | Optional email signup |

### Auth
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Sets httpOnly cookie |
| POST | `/api/auth/logout` | Clears cookie |
| GET | `/api/auth/me` | Current user |

### Admin (JWT required; `admin` role for destructive actions)
| Resource | Endpoints |
|---|---|
| Settings | `GET/PUT /api/admin/settings` |
| Pages | `GET /api/admin/pages`, `GET/PUT /api/admin/pages/:slug` (sections, reorder, visibility, publish) |
| Units | `GET/POST /api/admin/units`, `PUT/DELETE /api/admin/units/:id` |
| Projects | `GET/POST /api/admin/projects`, `PUT/DELETE /api/admin/projects/:id` |
| Testimonials | `GET/POST /api/admin/testimonials`, `PUT/DELETE /api/admin/testimonials/:id` |
| Leads | `GET /api/admin/leads`, `PATCH /api/admin/leads/:id` (status, notes), `DELETE`, CSV export |
| Media | `GET /api/admin/media`, `POST /api/admin/media` (upload), `DELETE /api/admin/media/:id` |
| Users | `GET/POST/PUT/DELETE /api/admin/users` (admin only) |

---

## 6. Admin panel: what "customizable" means

| Area | The admin can... |
|---|---|
| **Theme** | Change the three brand colors and supporting tokens with color pickers, pick heading and body fonts from a short list, set button style and corner radius. Preview live, then save. The frontend writes these values into CSS variables on load. |
| **Branding** | Upload logo and favicon, edit tagline. |
| **Navigation and footer** | Add, rename, hide and reorder menu items; edit the header CTA; edit footer columns and legal links. |
| **Pages** | Edit each section's text, images and buttons; **reorder** sections by drag and drop; **show or hide** sections; add a new section from a library of types; save as draft or publish. |
| **Units** | Create and edit ADUs, stairwells, bathrooms and any new unit type; each gets its own detail page. |
| **Projects** | Add projects with gallery, status, video link; mark featured ones for the home page. |
| **Testimonials** | Add, edit, feature or hide. |
| **Leads inbox** | View quote requests, change status, add notes, export CSV, get email alerts. |
| **Media library** | Upload, tag, add alt text, reuse images across the site. |
| **SEO** | Edit title, description and social image for every page, unit and project. |
| **Users** | Admin can invite editors; editors cannot delete or change users or settings. |

**Section types the admin can use (matches the UI spec):**
`hero`, `quoteBar`, `aboutIntro` (with map and overlapping photos), `unitCarousel`, `featureListWithImage`, `stepsRow`, `threeColumnFeatures`, `projectsTeaser`, `testimonials`, `quoteBand`, `newsletter`, `finalCta`, `richText`, `imageTextRow`, `faq`.

---

## 7. Build phases (frontend first)

### Phase 0: Setup (0.5 day)
- [ ] Monorepo, Vite React app, Tailwind, ESLint/Prettier
- [ ] `tokens.css` with the palette variables
- [ ] Fonts, base typography, container and section spacing utilities

### Phase 1: Frontend with mock data (core of the first stage)
Build everything against `client/src/mock/*.json` that has the **exact shape the API will return later**, behind `client/src/api/` functions. When the backend is ready, only the API adapter changes.

- [ ] UI kit: `Button`, `Eyebrow`, `SectionHeading`, `Card`, `Input`, `LeafDivider`, `Container`
- [ ] Layout: `Header` (transparent to navy on scroll), `MobileMenu` overlay, `Footer`, `FloatingContact`
- [ ] Home sections: Hero + QuoteBar, AboutIntro (map + overlap photos), UnitCarousel, Sustainable performance, Steps, ThreeColumnFeatures, ProjectsTeaser, Testimonials, QuoteBand, Newsletter, FinalCta
- [ ] Pages: Services, Modular Units hub, Unit detail (ADU / Stairwell / Bathrooms via one template), Projects (filters) and Project detail, About, Contact
- [ ] `sectionRegistry.js`: maps section `type` to component, so pages render from JSON
- [ ] Forms with validation and success/error states (submit to a mock for now)
- [ ] Responsive pass (mobile, tablet, desktop), scroll animations, image lazy-loading
- [ ] SEO via react-helmet-async, accessibility pass (focus states, alt text, contrast)
- [ ] Deploy preview to Vercel or Netlify

**Done when:** every page renders from mock JSON, looks right on mobile and desktop, and you can change a color variable and see the whole site update.

### Phase 2: Backend
- [ ] Express app, Atlas connection, env handling, error middleware
- [ ] Models from Section 4, Zod validation, seed script that loads the mock JSON into MongoDB
- [ ] Public routes, then switch the frontend API layer from mock to real
- [ ] Leads endpoint with rate limit, honeypot and email notification
- [ ] Auth (login, logout, me), role middleware
- [ ] Admin CRUD routes, Cloudinary upload route

### Phase 3: Admin panel
- [ ] Login page, protected routes, admin layout (sidebar + top bar)
- [ ] Settings editor: brand, theme (live preview), nav, footer, contact, social
- [ ] Page editor: section list, drag-and-drop reorder, visibility toggle, per-section form, draft/publish
- [ ] Units, Projects, Testimonials managers (table + form)
- [ ] Media library with picker used inside every image field
- [ ] Leads inbox with status, notes, CSV export
- [ ] Users management (admin only)

### Phase 4: Polish and launch
- [ ] Image optimization (Cloudinary transforms, responsive `srcset`)
- [ ] Sitemap, robots.txt, structured data (Organization, LocalBusiness)
- [ ] Error pages (404, 500), loading skeletons
- [ ] Tests: API (Jest + Supertest) for auth and leads, a few component tests
- [ ] Environment setup for staging and production, CORS allow-list, HTTPS-only cookies
- [ ] Analytics (Plausible or GA4), uptime check
- [ ] Domain, deploy, backup policy for Atlas

---

## 8. Frontend data contract (example)

Use this shape in Phase 1 mocks and keep it for the real API.

```json
{
  "slug": "home",
  "seo": { "title": "Ready Cube LLC | Build Sustainable Today", "description": "..." },
  "sections": [
    {
      "id": "hero-1",
      "type": "hero",
      "visible": true,
      "order": 1,
      "props": {
        "eyebrow": "Ready Cube LLC",
        "title": "Build Sustainable Today",
        "subtitle": "Zero-emission, net-zero, green modular buildings.",
        "image": { "url": "...", "alt": "..." },
        "chips": ["Factory-built", "Net-zero ready", "Fast on-site install"],
        "quoteBar": { "projectTypes": ["ADU", "Stairwell", "Bathroom", "Mixed-use", "Custom"], "cta": "Get Free Estimate" }
      }
    }
  ]
}
```

```js
// client/src/lib/sectionRegistry.js
export const sectionRegistry = {
  hero: Hero,
  aboutIntro: AboutIntro,
  unitCarousel: UnitCarousel,
  stepsRow: StepsRow,
  threeColumnFeatures: ThreeColumnFeatures,
  projectsTeaser: ProjectsTeaser,
  testimonials: Testimonials,
  finalCta: FinalCta,
};
```

```js
// client/src/hooks/useTheme.js (idea)
// Apply settings.theme to :root on load, so admin color changes take effect without a rebuild
Object.entries(theme).forEach(([k, v]) =>
  document.documentElement.style.setProperty(`--${k}`, v)
);
```

---

## 9. Environment variables

```
# server/.env
PORT=5000
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
SMTP_HOST=
SMTP_USER=
SMTP_PASS=
LEADS_NOTIFY_EMAIL=

# client/.env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=true     # Phase 1: true, later: false
```

---

## 10. Risks and decisions to confirm

- **Admin editing complexity:** a full drag-and-drop page builder is the biggest piece of work. Start with fixed page templates where the admin edits section content and toggles visibility, then add reordering and new sections.
- **One app or two for admin:** starting with `/admin` inside the client is simplest; split it only if bundle size or access control demands it.
- **Content rights:** reuse of Ready Cube photos and testimonials needs the owner's permission.
- **Language switcher:** The Nine has En/Esp/Fr; skip unless you need multilingual content (it would add `translations` to every content model).
- **TypeScript:** optional but recommended for the models and the section props if you are comfortable with it.
- **Next step:** confirm this plan, then start Phase 1 (UI kit, layout, Home page from mock JSON).
