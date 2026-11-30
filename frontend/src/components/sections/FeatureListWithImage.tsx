import { Check } from "lucide-react"
import type { FeatureListWithImageProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton } from "@/components/ui/link-button"

/** Bullet list + side photo with leaf ornaments (spec §4.4). */
export function FeatureListWithImage({
  props,
}: {
  props: FeatureListWithImageProps
}) {
  return (
    <section className="section relative isolate overflow-hidden bg-navy">
      {props.backgroundImage && (
        <>
          <img
            src={props.backgroundImage.url}
            alt={props.backgroundImage.alt}
            loading="lazy"
            className="absolute inset-0 -z-10 size-full object-cover object-[center_35%] opacity-55"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/80 via-navy/55 to-navy/85" />
        </>
      )}
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <div className="flex items-center gap-4">
              <Eyebrow dark>{props.eyebrow}</Eyebrow>
            </div>
            <h2 className="mt-4 text-white">{props.title}</h2>
            <p className="mt-4 text-gray-brand md:text-lg">{props.text}</p>
            <ul className="mt-7 space-y-3">
              {props.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-white/90"
                >
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gold text-navy">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {bullet}
                </li>
              ))}
            </ul>
            <LinkButton
              to={props.cta.path}
              variant="gold"
              className="mt-8"
            >
              {props.cta.label}
            </LinkButton>
          </Reveal>

          <Reveal delay={0.1} className="relative">
            <img
              src={props.image.url}
              alt={props.image.alt}
              loading="lazy"
              className="aspect-[3/4] w-full rounded-2xl object-cover md:aspect-[4/3] lg:aspect-[3/4]"
            />
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
