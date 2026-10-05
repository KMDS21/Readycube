import type { FinalCtaProps } from "@/types"
import { LeafDivider } from "@/components/ui/leaf-divider"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton, ExternalLinkButton } from "@/components/ui/link-button"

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
      <div className="absolute inset-0 -z-10 bg-navy/85" />
      <div className="container-site py-20 text-center md:py-28">
        <Reveal>
          <LeafDivider className="mx-auto" />
          <h2 className="mt-6 text-white">{props.title}</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {renderCta(props.primary, true)}
            {renderCta(props.secondary, false)}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
