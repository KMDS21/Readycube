/**
 * Contract A — the JSON shapes this API returns.
 *
 * Mirrors `frontend/src/types/index.ts` (the source of truth for what the
 * frontend expects) plus `frontend/src/mock/*.json`, which the seed loads.
 * Keep the two in step: the Step 5 route walk compares every response here
 * against the mock JSON it was seeded from.
 *
 * Deliberately omitted (backend does not need them):
 *  - Testimonial (module deferred)
 *  - per-section `*Props` interfaces and SectionVariantMap — the frontend's
 *    rendering concern. The API stores `sections[].props` as a flexible object.
 */

export interface Seo {
  title?: string
  description?: string
  ogImage?: string
}

export interface ImageAsset {
  url: string
  alt: string
}

export type SectionType =
  | "hero"
  | "quoteBar"
  | "aboutIntro"
  | "unitCarousel"
  | "featureListWithImage"
  | "stepsRow"
  | "threeColumnFeatures"
  | "projectsTeaser"
  | "testimonials"
  | "quoteBand"
  | "newsletter"
  | "finalCta"
  | "richText"
  | "imageTextRow"
  | "faq"
  | "pageHero"
  | "cardsGrid"

export interface Section<P = Record<string, unknown>> {
  id: string
  type: SectionType
  visible: boolean
  order: number
  props: P
}

export interface Page {
  slug: string
  title: string
  seo: Seo
  sections: Section[]
  status: "draft" | "published"
  updatedAt?: string
}

export interface NavLink {
  label: string
  path: string
  visible: boolean
  order: number
}

export interface FooterColumn {
  title: string
  links: { label: string; path: string }[]
}

export interface SiteSettings {
  brand: {
    name: string
    logoUrl: string
    faviconUrl: string
    tagline: string
  }
  theme: Record<string, string>
  contact: {
    phone: string
    email: string
    address: string
    mapUrl: string
    whatsapp: string
  }
  social: {
    instagram: string
    youtube: string
    facebook: string
  }
  nav: {
    items: NavLink[]
    cta: { label: string; path: string }
  }
  footer: {
    columns: FooterColumn[]
    legal: { label: string; path: string }[]
    copyright: string
  }
  seoDefaults: {
    titleTemplate: string
    description: string
    ogImage: string
  }
}

export interface UnitStep {
  title: string
  description: string
}

export interface Unit {
  slug: string
  name: string
  tagline: string
  heroImage: ImageAsset
  gallery: ImageAsset[]
  summary: string
  highlights: string[]
  facts: { label: string; value: string }[]
  steps: UnitStep[]
  testimonialIds: string[]
  order: number
  published: boolean
  seo: Seo
}

export interface Project {
  slug: string
  title: string
  type: string
  location: string
  status: "completed" | "under construction"
  description: string
  heroImage: ImageAsset
  gallery: ImageAsset[]
  videoUrl?: string
  featured: boolean
  order: number
  published: boolean
  seo: Seo
}

export interface LeadInput {
  name: string
  email: string
  phone?: string
  projectType?: string
  location?: string
  budget?: string
  timeline?: string
  message?: string
  source: string
  /** Honeypot — must be empty; never stored. */
  website?: string
}

export interface Lead extends LeadInput {
  id: string
  status: "new" | "contacted" | "closed"
  createdAt: string
}

export interface NewsletterInput {
  email: string
  /** Honeypot — must be empty; never stored. */
  website?: string
}

export interface NewsletterResult {
  ok: true
}
