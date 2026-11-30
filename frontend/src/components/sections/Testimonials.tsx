import { Quote } from "lucide-react"
import type { TestimonialsProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"

/** Two testimonial cards (spec §4.8). */
export function Testimonials({ props }: { props: TestimonialsProps }) {
  if (props.items.length === 0) return null

  return (
    <section className="section bg-white">
      <Container>
        <Reveal className="max-w-2xl">
          {props.eyebrow && (
            <Eyebrow className="mb-4 block">{props.eyebrow}</Eyebrow>
          )}
          <h2 className="text-navy">What clients say</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {props.items.map((item, index) => (
            <Reveal key={item.name} delay={index * 0.08}>
              <figure className="relative h-full rounded-2xl border border-gray-brand bg-paper p-8 shadow-[0_10px_30px_rgba(19,34,41,0.06)]">
                <Quote className="size-8 text-gold" aria-hidden="true" />
                <blockquote className="mt-4 font-heading text-xl leading-snug text-navy md:text-2xl">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-semibold text-navy">{item.name}</span>
                  <span className="text-ink-muted"> — {item.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
