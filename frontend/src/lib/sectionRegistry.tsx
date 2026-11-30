import type { ComponentType } from "react"
import type { Section, SectionType } from "@/types"
import { Hero } from "@/components/sections/Hero"
import { AboutIntro } from "@/components/sections/AboutIntro"
import { UnitCarousel } from "@/components/sections/UnitCarousel"
import { FeatureListWithImage } from "@/components/sections/FeatureListWithImage"
import { StepsRow } from "@/components/sections/StepsRow"
import { ThreeColumnFeatures } from "@/components/sections/ThreeColumnFeatures"
import { ProjectsTeaser } from "@/components/sections/ProjectsTeaser"
import { Testimonials } from "@/components/sections/Testimonials"
import { QuoteBand } from "@/components/sections/QuoteBand"
import { Newsletter } from "@/components/sections/Newsletter"
import { FinalCta } from "@/components/sections/FinalCta"
import { RichText } from "@/components/sections/RichText"
import { ImageTextRow } from "@/components/sections/ImageTextRow"
import { Faq } from "@/components/sections/Faq"
import { PageHero } from "@/components/sections/PageHero"
import { CardsGrid } from "@/components/sections/CardsGrid"

/**
 * Maps section `type` → component, so pages render purely from JSON
 * (stack plan §2 "content-driven pages").
 */
export const sectionRegistry: Record<
  SectionType,
  ComponentType<{ props: never }>
> = {
  hero: Hero as ComponentType<{ props: never }>,
  quoteBar: (() => null) as ComponentType<{ props: never }>,
  aboutIntro: AboutIntro as ComponentType<{ props: never }>,
  unitCarousel: UnitCarousel as ComponentType<{ props: never }>,
  featureListWithImage: FeatureListWithImage as ComponentType<{
    props: never
  }>,
  stepsRow: StepsRow as ComponentType<{ props: never }>,
  threeColumnFeatures: ThreeColumnFeatures as ComponentType<{ props: never }>,
  projectsTeaser: ProjectsTeaser as ComponentType<{ props: never }>,
  testimonials: Testimonials as ComponentType<{ props: never }>,
  quoteBand: QuoteBand as ComponentType<{ props: never }>,
  newsletter: Newsletter as ComponentType<{ props: never }>,
  finalCta: FinalCta as ComponentType<{ props: never }>,
  richText: RichText as ComponentType<{ props: never }>,
  imageTextRow: ImageTextRow as ComponentType<{ props: never }>,
  faq: Faq as ComponentType<{ props: never }>,
  pageHero: PageHero as ComponentType<{ props: never }>,
  cardsGrid: CardsGrid as ComponentType<{ props: never }>,
}

export function SectionRenderer({ section }: { section: Section }) {
  const Component = sectionRegistry[section.type]
  if (!Component || !section.visible) return null
  return <Component props={section.props as never} />
}
