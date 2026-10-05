# Ready Cube LLC: Website Content and UI/UX Spec

Content source: https://www.readycubebuildings.com/
UI/UX reference: https://www.theninemirissa.com/ (Webflow luxury-hideaway site)

> **How to read this document**
> - **Observed** = taken from the pages' text and structure.
> - **Proposed** = my recommendation. I could only read page text, not the rendered CSS, so exact hex colors, fonts and spacing of The Nine are **not** extracted. The type and spacing below are proposed to match its look (calm, airy, premium). **The color palette is yours: #DFB16B, #132229, #D9D9D9.** If you send screenshots or the site's CSS, I can match it exactly.
> - Copy is paraphrased from the Ready Cube site. Replace it with your final wording.

---

## 1. What the reference site does (Observed)

The Nine Mirissa is a single long landing page with a repeating rhythm: **small eyebrow label, big heading, short paragraph, bullet list or cards, one CTA button, one large photo.**

| # | Section | Elements |
|---|---|---|
| 1 | Header | Green wordmark logo on the left; links Rooms & Villa, Massages, Food & Drink, Blog, Contact; language switcher (En/Esp/Fr); **"book now"** button; menu icon opens a full-screen overlay (links + address, phone, email, socials) |
| 2 | Hero | Full-bleed photo; H1 "Mirissa's Luxury Hideaway" plus one-line subtitle; small **local time** and **weather** widgets with line icons; **booking bar** (Check in, Check out, Adults, Children, Book now) |
| 3 | Welcome | Eyebrow "Welcome to Mirissa"; H1; paragraph with an inline link; Sri Lanka **map SVG**; **two overlapping photos** |
| 4 | Rooms & Suites | Eyebrow; H2; **horizontal carousel** of cards (image, "Room N", price/night, persons, bed type, "see details") with **left/right arrow icons**; last card is the whole villa |
| 5 | Massage experience | Eyebrow "Body and soul paradise"; **leaf SVG ornaments** left and right; H2; paragraph; **bullet list** of treatments; CTA "Discover Massages"; side photo |
| 6 | Dining | Eyebrow; H2; two paragraphs; CTA "Explore our menu"; photo |
| 7 | Live unforgettable moments | Leaf ornaments; intro paragraph; **3 columns** (Adventure / Relax / Local Culture); CTA |
| 8 | Special occasions | Eyebrow; H2; paragraph; short bullet list (Engagements, Private Events, Photoshoots); CTA |
| 9 | Quote band | One-line proverb and attribution |
| 10 | Newsletter | "Receive News and Special Offers" email signup with success and error states |
| 11 | Footer | Columns: address, contact, follow us, page links, legal links (Privacy, Cookies, Terms); floating **WhatsApp** button |

**Design traits to copy:**
- Generous white space and one idea per section.
- Eyebrow text above every heading.
- Alternating text and photo blocks.
- Nature-line ornaments (leaves) as dividers.
- A single primary CTA style repeated everywhere.
- A utility strip in the hero (time and weather) that makes the site feel alive.

---

## 2. Proposed visual system (Proposed)

### Colors (your palette)

| Token | Hex | Role |
|---|---|---|
| `--navy` | `#132229` | Header (after scroll), footer, hero overlay, headings on light sections, primary button fill, dark sections |
| `--gold` | `#DFB16B` | Accent: eyebrow labels on dark, buttons on dark, icons, thin dividers, hover states, leaf ornaments, active carousel dots |
| `--gray` | `#D9D9D9` | Alternate section background, card borders, input borders, dividers, secondary text on dark |

Supporting neutrals (derived so the three colors have room to breathe; adjust freely):

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F6F5F2` | Main page background (a very light warm gray, lighter than `--gray`) |
| `--white` | `#FFFFFF` | Cards, quote bar, forms |
| `--navy-700` | `#1D3540` | Cards or panels sitting on a navy background, hover on navy |
| `--gold-600` | `#C99A52` | Gold hover/pressed state |
| `--ink-muted` | `#5B686E` | Body-text secondary and captions on light backgrounds |

**Usage rules (contrast checked by calculation):**
- Gold text on navy passes comfortably (about 8:1). Use gold for eyebrows and links **on dark sections only**.
- Gold text on white or paper is weak (about 2:1). On light backgrounds use navy text, and use gold only for lines, icons and fills.
- Navy text on gold buttons and on `#D9D9D9` is fine (about 8:1 and 11:1).
- Rhythm for the home page: hero (navy overlay) > paper > gray > navy band > paper > gray > navy footer.

**Component colors:**
- Primary button on light: navy fill, white text, gold on hover. On dark: gold fill, navy text, lighter gold on hover.
- Secondary button: 1px gold outline, text navy (light bg) or gold (dark bg).
- Header: transparent over the hero with white text and a gold "Get a Free Quote" button; after scroll, a navy background with a thin gold bottom line.
- Cards: white with a 1px `#D9D9D9` border and a soft navy shadow `0 10px 30px rgba(19,34,41,.10)`.
- Form inputs: white, `#D9D9D9` border, gold focus ring.
- Floating contact button: gold circle with a navy icon.

**CSS variables:**

```css
:root {
  --navy: #132229;
  --gold: #DFB16B;
  --gray: #D9D9D9;
  /* derived */
  --paper: #F6F5F2;
  --white: #FFFFFF;
  --navy-700: #1D3540;
  --gold-600: #C99A52;
  --ink-muted: #5B686E;
}
```

### Typography (suggested Google Fonts)
- **Headings:** `Cormorant Garamond` or `Playfair Display`, weight 500, with tight tracking.
- **Body and UI:** `Jost` or `Inter`, weight 400/500.
- **Eyebrow:** body font, uppercase, `letter-spacing: .18em`, 12-13px, gold on dark sections and navy on light ones.
- **Scale:** H1 64/72px (desktop), H2 44px, H3 28px, body 17px/1.7. Drop to 40/32/22/16 on mobile.

### Shape, spacing and motion
- Section padding 120px vertical (desktop), 72px (mobile); container max-width 1200px.
- Buttons: pill shape (radius 999px), 14px uppercase text, 16x32px padding. Colors are defined in the color section above.
- Cards: 16px radius, soft shadow `0 10px 30px rgba(19,34,41,.10)`, image on top at a 4:3 ratio.
- Motion: fade-up on scroll (400ms), image zoom 1.04 on hover, smooth carousel scroll-snap.

---

## 3. Site map and page layouts

```
/                    Home (long landing page, Section 4)
/services            Services
/modular-units       Modular Units hub
  /adu               ADUs
  /stairwell         Stairwell Modules
  /bathrooms         Prefab Bathrooms
/projects            Projects gallery
  /projects/:slug    Project detail (missing on the current site, so build it)
/about               About Us
/contact             Contact and quote form
/privacy, /terms     Legal (reference site has these)
```

### Global header (adapted from The Nine)
- Logo (Ready Cube) on the left.
- Links: **Services, Modular Units, Projects, About Us, Contact**.
- Right side: phone `(917) 831 9687` and primary button **"Get a Free Quote"** (replaces "book now"; gold fill, navy text).
- Menu icon opens a full-screen overlay with the links, phone, email and social icons.
- The language switcher is optional; drop it unless you need multiple languages.
- Header is transparent over the hero and turns navy with a thin gold bottom line after scrolling.

### Global footer
- Navy (`#132229`) background with gray and gold text.
- Columns: **Address** (New York; fill in), **Contact** (phone, email), **Follow us** (Instagram @readycubellc, YouTube @ReadyCubeBuildingsLLC, Facebook), **Pages** (Services, Modular Units, Projects, About, Contact), **Legal**.
- Floating round button, bottom right: call or WhatsApp, like The Nine.

---

## 4. Home page, section by section

### 4.1 Hero
- **Photo:** full-bleed exterior, e.g. the mixed-use project render with the rooftop garden (`6-+Mixed_Use_Project_UnderConstruction_.jpeg`), with a navy (`#132229`) gradient overlay.
- **Eyebrow:** Ready Cube LLC
- **H1:** Build Sustainable Today
- **Subtitle:** Zero-emission, net-zero, green modular buildings, made in a factory and delivered ready to place.
- **Utility strip** (replaces time/weather): three small icon chips, e.g. Factory-built, Net-zero ready, Fast on-site install. Check these claims before publishing.
- **Quote bar** (replaces the booking bar), a white floating bar at the bottom of the hero with:
  - Project type (ADU / Stairwell / Bathroom / Mixed-use / Custom)
  - Location or ZIP
  - Timeline
  - Button: **Get Free Estimate**

### 4.2 Who we are (matches "Welcome to...")
- **Eyebrow:** Who are we
- **H2:** A better way to build
- **Text:** Ready Cube builds with prefabricated modules, which cuts waste, build time and cost while giving you a comfortable, economical building.
- **Visual:** **US map SVG** with New York highlighted (projects) and a note that ADUs are available across the U.S. (replaces the Sri Lanka map). Two overlapping photos on the right: the glass-facade affordable housing building (`2-Affordable_Housing_Mixed_Use.JPG`) and the small-lot house (`5-+Single_Family_in_a_Small_Lot.jpeg`).
- **Three value chips:** Innovative, Reliable, Empowering (one line each).
- **CTA:** About Us

### 4.3 Modular Units carousel (matches "Rooms & Suites")
- **Eyebrow:** Built to fit your site
- **H2:** Modular Units
- **Cards** (horizontal scroll-snap with arrow buttons):

| Card | Image | Tagline | Facts row (instead of price/persons/bed) | CTA |
|---|---|---|---|---|
| ADUs | modern backyard unit render | Backyard home, delivered ready to live in | Delivered fully built / Rental, office or guest use | See details |
| Stairwell Modules | `stairwell_five.jpg` | Prebuilt, delivered, installed | Code-compliant / Craned into place | See details |
| Prefab Bathrooms | `Bathroom_hero.jpg` | Prebuilt, hygienic, hassle-free | Plumbing + electrical integrated / Installed in a day | See details |
| Custom Buildings | `1-Mixed_Use_Project_NYC.jpg` | Residential, commercial or specialized | Fully custom design | Talk to us |

- No prices are shown on the Ready Cube site, so use "Request a quote" instead.

### 4.4 Sustainable performance (matches the Massage section, with leaf ornaments)
- **Eyebrow:** Built in harmony with nature
- **Leaf SVG ornaments** (gold line art) left and right of the heading.
- **H2:** Performance that pays you back
- **Text:** Energy-efficient systems and materials that lower emissions and running costs.
- **Bullet list:** High-performance insulation / Energy-efficient windows / Solar-ready power / Rainwater harvesting / Natural light (skylights, large windows)
- **CTA:** See sustainability features
- **Photo:** right side, tall crop of the rooftop garden or greenery-covered balconies.

### 4.5 How we build (matches "Dining")
- **Eyebrow:** From design to delivery
- **H2:** Factory-built, site-ready
- **Text:** Modules are built in a controlled factory for precision and quality, then transported and assembled on site with far less noise and disruption.
- **3 numbered steps** (from the Stairwell page): 1. Design & Approval, 2. Offsite Fabrication, 3. Delivery & Installation.
- **CTA:** Watch the process (links to the YouTube channel).
- **Photo or video:** factory or crane image; embed a YouTube video thumbnail.

### 4.6 Why Ready Cube (matches the "Adventure / Relax / Local Culture" three columns)
- **Eyebrow:** Why choose us
- **H2:** Built to last, priced to win
- **Three columns with line icons and leaf ornaments:**
  1. **Resilience & Safety:** engineered for fire, flood, hurricane and earthquake; every module tested.
  2. **Speed & Less Disruption:** shorter schedules, less on-site noise and dust.
  3. **Cost Savings:** competitive pricing, lower labor and financing costs, possible insurance savings.
- **CTA:** Explore our services

### 4.7 Projects teaser (matches "Special Occasions")
- **Eyebrow:** What we have built
- **H2:** Our projects
- **Three large tiles with hover zoom:**
  1. Mixed Use Project, NYC
  2. Affordable Housing, Mixed Use
  3. Multi-Family Rear Addition
- **Sub-list of types:** Mixed use / Affordable housing / Senior housing / Single family / Multi-family additions.
- **CTA:** View all projects

### 4.8 Testimonials
Two cards (the reference has a quote band here):
- "Installing this ADU added a beautiful rental unit and doubled our home value." (Emily R., Jackson, PA)
- A Buddhist meditation center on Staten Island, NY praising the care, quality and mindfulness of the work.
- Quote band on a navy background with gold text, using the company line **"We deliver, and we succeed."**

### 4.9 Newsletter / lead strip
- **H3:** Get project updates and offers
- Email field plus **Subscribe** button, with success ("Thank you for signing up!") and error states.

### 4.10 Final CTA and footer
- Full-width photo with an overlay, the line "Let's build!", and buttons **Get a Free Quote** and **Call (917) 831 9687**.
- Footer as in Section 3 (navy).

---

## 5. Inner pages

### Services (`/services`)
- Hero with H1 "Our Services" and a subtitle.
- Alternating text/photo rows (photo left, then right), one per service:
  1. Custom Design Solutions (residential, commercial, specialized)
  2. Modular Construction (factory prefabrication)
  3. Performance Enhancements (energy efficiency, natural lighting)
  4. Resilience & Safety (disaster resistance, quality assurance)
  5. Cost-Effective Solutions (transparent pricing)
  6. Sustainability & Eco-Friendliness (rainwater harvesting, renewables)
  7. Comprehensive Support (project management, customer service)
- Band: **Client-centric approach**: personalized service, transparency and communication, customer satisfaction.
- CTA: Contact Us Today

### Modular Units hub (`/modular-units`)
- H1 "Explore Modular Living Solutions" with a subtitle.
- Three large cards: ADUs, Stairwell Modules, Prefab Bathrooms.
- "Why choose our modular systems": Fast installation / Cost-effective design / Sustainable construction / Customization options.
- CTA: Get in touch

### ADU (`/modular-units/adu`)
- Hero: "Your modern backyard home, delivered ready to live in."
- Explainer: what an ADU is (an independent mini home for rentals, offices or guests).
- Three feature cards: Delivered fully built / Premium materials / Energy-efficient design.
- Testimonials (Section 4.8).
- Form: **Free estimate and site evaluation**.

### Stairwell (`/modular-units/stairwell`)
- Hero: "Prefab Stairwell Modules: Prebuilt. Delivered. Installed."
- Benefits (4 checkmarks): faster timelines, built to local codes, craned into place, less on-site labor and weather delay.
- Image trio labelled Sleek / Customizable / Convenient.
- How it works: 3 steps (Section 4.5).
- Contact form.

### Bathrooms (`/modular-units/bathrooms`)
- Hero: "Prefab Bathroom Modules: Prebuilt. Hygienic. Hassle-free."
- Benefits (4 checkmarks): integrated plumbing, electrical and finishes; clean controlled build; installed in one day; minimal disruption.
- How it works: Tailored Design, Factory Assembly, Onsite Installation. **Note:** all three steps use the same placeholder text on the live site, so write real copy for each.
- Contact form.

### Projects (`/projects`)
- Filter chips: All / Mixed use / Housing / Single family / Under construction.
- Masonry grid of six NYC projects:
  1. Mixed Use Project
  2. Affordable Housing, Mixed Use
  3. Multi-Family Rear Addition
  4. Senior Housing Facility
  5. Single Family (Small Lot)
  6. Mixed Use Project (under construction)
- Each tile links to a **new detail page** (large hero image, type, location, short description, gallery, CTA).
- Bottom section: "The manufacturing process and on-site build" with embedded videos and a link to YouTube.

### About (`/about`)
- Hero with the headline "We deliver, and we succeed."
- Intro: prefabricated modules reduce waste and build time; competitively priced sustainable buildings.
- Four alternating feature rows:
  1. Innovative Design (custom design, 3D models and VR tours, flexible and expandable)
  2. Speed & Efficiency
  3. Durability & Safety
  4. Cost Savings (competitive price, lower labor, lower financing, insurance savings)

### Contact (`/contact`)
- H1 "Let's work together" with a short invitation.
- Form fields: Name, Email, Phone, Project type (select), Location, Message, **Send**. Success and error states, as the reference site does for its forms.
- Side card: phone `(917) 831 9687`, email (add), address (add), social icons.

---

## 6. Image asset map (from the Ready Cube site)

Base path: `https://images.squarespace-cdn.com/content/v1/66560b324ad7706e6baae0e6/`

| Use on new site | File / path |
|---|---|
| Hero | `1c0a2ab5-05c3-429c-8506-ea0531ff4ad3/6-+Mixed_Use_Project_UnderConstruction_.jpeg` |
| Project: Mixed Use NYC | `83a4f540-ae09-4ee5-829c-47d798e9845d/1-Mixed_Use_Project_NYC.jpg` |
| Project: Affordable Housing | `28851396-0d2b-410a-bde5-30b7addb3b8c/2-Affordable_Housing_Mixed_Use.JPG` |
| Project: Rear Addition | `d819049f-e125-49fe-804e-6cfbba5d1ec9/3-+Multi-Family_Rear_Addition.jpeg` |
| Project: Senior Housing | `69c72ee7-edfc-41d9-aa98-afab2f41a9f0/4-+Senior+Housing+Facility.JPG` |
| Project: Single Family | `406244bb-bfdd-43c4-9d9a-e95165667fe0/5-+Single_Family_in_a_Small_Lot.jpeg` |
| Stairwell hero | `18ef38d4-fd5e-40d6-a182-455133b94378/stairwell_five.jpg` |
| Stairwell gallery | `eaec5cf8-dbe8-416c-85de-177ff8219372/stairwell_four.jpg`, `a0795a9b-7c20-4598-8a58-7c38fb69d376/stairwell_six.jpg` |
| Bathroom hero | `ef190e9f-1455-401b-a01f-bb30a07b5bee/Bathroom_hero.jpg` |
| Logo | `881aa842-f88f-494e-bf50-290a76519709/Untitled+design.png` |

Use the original files from your own assets rather than hotlinking the CDN. Some images on the Services and Contact pages are stock photos and may carry their own licenses.

**Photo placement rules (from The Nine):**
- Hero is full-bleed.
- Alternate image sides row by row: text left/photo right, then flip.
- Use 4:3 images in cards, and tall 3:4 crops beside text blocks.
- Overlap two photos in "Who we are" for depth.

---

## 7. Recommended components

`Header`, `MobileMenuOverlay`, `Hero`, `QuoteBar`, `UtilityChips`, `Eyebrow`, `SectionHeading`, `LeafDivider`, `USMap`, `OverlapPhotos`, `UnitCarousel` + `UnitCard`, `FeatureList`, `StepsRow`, `ThreeColumnFeatures`, `ProjectTile` + `ProjectGrid`, `ProjectDetail`, `TestimonialCard`, `QuoteBand`, `NewsletterForm`, `ContactForm`, `FloatingContactButton`, `Footer`.

## 8. Content to fix or confirm before launch
- Add a real address and email (only the phone number and social links are public on the current site).
- Verify the "delivered in as little as a few days" claim and any disaster-resistance or net-zero claims.
- Write unique step copy for the Bathrooms page.
- Replace the missing project detail pages (`/cultural-center`, `/greenspacing`, `/float-house` returned a 404 or are unverified).
- Add SEO titles and descriptions to every page (several pages currently have default titles).
- Confirm you have rights to the photos and testimonials you reuse.
