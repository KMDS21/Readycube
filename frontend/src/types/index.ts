/**
 * Contract A — payload types shared between Tier 1 (this app) and
 * Tier 2 (Express API, Phase 2). Shapes match readycube-mern-stack-plan.md §4/§8.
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

export interface Testimonial {
  id: string
  name: string
  role: string
  quote: string
  photo?: string
  featured: boolean
  published: boolean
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
  website?: string // honeypot — must be empty
}

export interface Lead extends LeadInput {
  id: string
  status: "new" | "contacted" | "closed"
  createdAt: string
}

export interface NewsletterInput {
  email: string
  website?: string // honeypot
}

export type SectionPropsOf<T extends SectionType> =
  T extends keyof SectionVariantMap
    ? SectionVariantMap[T]
    : Record<string, unknown>

/* Explicit props per section type (used by section components) */

export interface QuoteBarProps {
  projectTypes: string[]
  locationLabel: string
  budgetLabel: string
  cta: string
  source: string
}

export interface HeroProps {
  eyebrow: string
  title: string
  subtitle: string
  image: ImageAsset
  /** Background slides cross-faded behind the hero; falls back to `image`. */
  images?: ImageAsset[]
  chips: string[]
  quoteBar: QuoteBarProps
}

export interface AboutIntroProps {
  eyebrow: string
  title: string
  text: string
  imageNote: string
  photos: ImageAsset[]
  chips: { title: string; text: string }[]
  cta: { label: string; path: string }
}

export interface UnitCardData {
  slug: string
  name: string
  tagline: string
  image: ImageAsset
  facts: string[]
  cta: { label: string; path: string }
}

export interface UnitCarouselProps {
  eyebrow: string
  title: string
  cards: UnitCardData[]
}

export interface FeatureListWithImageProps {
  eyebrow: string
  title: string
  text: string
  bullets: string[]
  cta: { label: string; path: string }
  image: ImageAsset
  backgroundImage?: ImageAsset
}

export interface StepsRowProps {
  eyebrow: string
  title: string
  text: string
  steps: { number: string; title: string; description: string }[]
  cta: { label: string; path: string }
  image?: ImageAsset
}

export interface ThreeColumnFeaturesProps {
  eyebrow: string
  title: string
  features: { icon: string; title: string; text: string }[]
  cta: { label: string; path: string }
}

export interface ProjectsTeaserProps {
  eyebrow: string
  title: string
  projectTypes: string[]
  cta: { label: string; path: string }
  slugs: string[]
}

export interface TestimonialsProps {
  eyebrow?: string
  items: { quote: string; name: string; role: string }[]
}

export interface QuoteBandProps {
  quote: string
  attribution?: string
}

export interface NewsletterProps {
  title: string
}

export interface FinalCtaProps {
  title: string
  primary: { label: string; path: string }
  secondary: { label: string; path: string }
  image: ImageAsset
  newsletter?: { title: string }
}

export interface RichTextProps {
  eyebrow?: string
  title?: string
  html: string
}

export interface ImageTextRowProps {
  eyebrow?: string
  title: string
  text: string
  image: ImageAsset
  imageSide: "left" | "right"
  bullets?: string[]
}

export interface FaqProps {
  eyebrow?: string
  title: string
  items: { question: string; answer: string }[]
}

export interface PageHeroProps {
  eyebrow?: string
  title: string
  subtitle?: string
  image?: ImageAsset
}

export interface CardsGridProps {
  eyebrow?: string
  title: string
  text?: string
  cards: { title: string; text: string; image?: ImageAsset; path?: string }[]
}

interface SectionVariantMap {
  hero: HeroProps
  aboutIntro: AboutIntroProps
  unitCarousel: UnitCarouselProps
  featureListWithImage: FeatureListWithImageProps
  stepsRow: StepsRowProps
  threeColumnFeatures: ThreeColumnFeaturesProps
  projectsTeaser: ProjectsTeaserProps
  testimonials: TestimonialsProps
  quoteBand: QuoteBandProps
  newsletter: NewsletterProps
  finalCta: FinalCtaProps
  richText: RichTextProps
  imageTextRow: ImageTextRowProps
  faq: FaqProps
  pageHero: PageHeroProps
  cardsGrid: CardsGridProps
  quoteBar: QuoteBarProps
}
