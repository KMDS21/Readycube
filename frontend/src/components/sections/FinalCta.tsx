import type { FinalCtaProps } from "@/types"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton, ExternalLinkButton } from "@/components/ui/link-button"
import { NewsletterForm } from "@/components/sections/NewsletterForm"

function renderCta(
  cta: { label: string; path: string },
  dark: boolean,
  className?: string,
) {
  if (/^tel:|^mailto:/.test(cta.path)) {
    return (
      <ExternalLinkButton
        href={cta.path}
        variant={dark ? "gold" : "outline"}
        className={className}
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
        className={className}
      >
        {cta.label}
      </ExternalLinkButton>
    )
  }
  return (
    <LinkButton to={cta.path} variant={dark ? "gold" : "outline"} className={className}>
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
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/60 to-navy/85" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(223,177,107,0.18),transparent_60%)]" />
      <div className="container-site pt-14 pb-20 text-center md:pt-20 md:pb-28">
        {props.newsletter && (
          <Reveal className="mx-auto max-w-2xl">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl md:p-8">
              <NewsletterForm title={props.newsletter.title} />
            </div>
          </Reveal>
        )}
        {props.newsletter && (
          <div
            aria-hidden="true"
            className="mx-auto mt-10 mb-9 flex items-center justify-center gap-3"
          >
            <span className="h-px w-24 bg-gradient-to-r from-transparent to-gold/60" />
            <span className="size-2 rotate-45 bg-gold" />
            <span className="h-px w-24 bg-gradient-to-l from-transparent to-gold/60" />
          </div>
        )}

        {!props.newsletter && props.title && (
          <Reveal className="mx-auto mb-8 max-w-3xl">
            <h2 className="text-3xl text-white sm:text-4xl md:text-5xl">
              {props.title}
            </h2>
          </Reveal>
        )}

        <Reveal
          delay={0.08}
          className={props.newsletter ? undefined : "pt-2"}
        >
          <div className="flex flex-wrap justify-center gap-4">
            {renderCta(props.primary, true)}
            {renderCta(props.secondary, false, "text-white! hover:text-navy!")}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
