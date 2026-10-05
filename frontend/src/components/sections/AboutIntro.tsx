import { MapPin } from "lucide-react"
import type { AboutIntroProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton } from "@/components/ui/link-button"

/** US map note + two overlapping photos (spec §4.2). */
export function AboutIntro({ props }: { props: AboutIntroProps }) {
  return (
    <section className="section bg-paper">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>{props.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-navy">{props.title}</h2>
            <p className="mt-5 text-ink-muted md:text-lg">{props.text}</p>

            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-gray-brand bg-white px-4 py-2 text-sm text-navy">
              <MapPin className="size-4 text-gold-600" />
              {props.imageNote}
            </p>

            <dl className="mt-8 grid gap-5 sm:grid-cols-3">
              {props.chips.map((chip) => (
                <div
                  key={chip.title}
                  className="border-l-2 border-gold pl-4"
                >
                  <dt className="font-heading text-lg text-navy">
                    {chip.title}
                  </dt>
                  <dd className="mt-1 text-sm text-ink-muted">{chip.text}</dd>
                </div>
              ))}
            </dl>

            <LinkButton to={props.cta.path} className="mt-8">
              {props.cta.label}
            </LinkButton>
          </Reveal>

          <Reveal delay={0.1} className="relative mx-auto w-full max-w-lg">
            <img
              src={props.photos[0]?.url}
              alt={props.photos[0]?.alt ?? ""}
              className="w-4/5 rounded-2xl shadow-[0_10px_30px_rgba(19,34,41,0.10)]"
              loading="lazy"
            />
            <img
              src={props.photos[1]?.url}
              alt={props.photos[1]?.alt ?? ""}
              className="absolute right-0 bottom-0 w-3/5 rounded-2xl border-4 border-paper shadow-[0_10px_30px_rgba(19,34,41,0.18)]"
              loading="lazy"
            />
            <span className="absolute -top-4 -right-2 size-24 rounded-full border border-gold/50" />
            <span className="absolute -bottom-6 -left-4 size-16 rounded-full bg-gold/20" />
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
