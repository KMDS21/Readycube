import type { FinalCtaProps } from "@/types"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton, ExternalLinkButton } from "@/components/ui/link-button"
import { NewsletterForm } from "@/components/sections/NewsletterForm"

function renderCta(cta: { label: string; path: string }, dark: boolean) {
  if (/^tel:|^mailto:/.test(cta.path)) {
    return (
      <ExternalLinkButton
        href={cta.path}
        variant={dark ? "gold" : "outline"}
      >
        {cta.label}
      </ExternalLinkButton>
    )
  }
  if (/^https?:/.test(cta.path)) {
    return (
      <ExternalLinkButton
        href={cta.path}
        target="_blank"
        rel="noreferrer"
        variant={dark ? "gold" : "outline"}
      >
        {cta.label}
      </ExternalLinkButton>
    )
  }
  return (
    <LinkButton to={cta.path} variant={dark ? "gold" : "outline"}>
      {cta.label}
    </LinkButton>
  )
}

/** Full-width photo with overlay, "Let's build!" and two buttons (spec §4.10). */
export function FinalCta({ props }: { props: FinalCtaProps }) {
  return (
    <section className="relative isolate overflow-hidden">
      <img
        src={props.image.url}
        alt={props.image.alt}
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy via-navy/85 to-navy/95" />
      <div className="container-site pt-12 pb-16 text-center md:pt-14 md:pb-24">
        {props.newsletter && (
          <Reveal className="mx-auto max-w-2xl">
            <NewsletterForm title={props.newsletter.title} />
          </Reveal>
        )}
        <Reveal className={props.newsletter ? "mt-14" : undefined}>
          <h2 className="text-white">{props.title}</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {renderCta(props.primary, true)}
            {renderCta(props.secondary, false)}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
