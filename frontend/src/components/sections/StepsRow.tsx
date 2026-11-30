import type { StepsRowProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton, ExternalLinkButton } from "@/components/ui/link-button"

/** Numbered process steps (spec §4.5). */
export function StepsRow({ props }: { props: StepsRowProps }) {
  const isExternal = /^https?:/.test(props.cta.path)

  return (
    <section className="section bg-paper">
      <Container>
        <Reveal className="max-w-2xl">
          <Eyebrow>{props.eyebrow}</Eyebrow>
          <h2 className="mt-4 text-navy">{props.title}</h2>
          <p className="mt-4 text-ink-muted md:text-lg">{props.text}</p>
        </Reveal>

        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {props.steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.08}>
              <li className="relative rounded-2xl border border-gray-brand bg-white p-7 shadow-[0_10px_30px_rgba(19,34,41,0.06)]">
                <span className="font-heading text-5xl text-gold">
                  {step.number}
                </span>
                <h3 className="mt-3 text-navy">{step.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">
                  {step.description}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-10">
          {isExternal ? (
            <ExternalLinkButton
              href={props.cta.path}
              target="_blank"
              rel="noreferrer"
              variant="outline"
            >
              {props.cta.label}
            </ExternalLinkButton>
          ) : (
            <LinkButton to={props.cta.path} variant="outline">
              {props.cta.label}
            </LinkButton>
          )}
        </Reveal>
      </Container>
    </section>
  )
}
