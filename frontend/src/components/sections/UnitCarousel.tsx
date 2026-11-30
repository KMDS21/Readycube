import useEmblaCarousel from "embla-carousel-react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { useCallback } from "react"
import type { UnitCarouselProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton } from "@/components/ui/link-button"

/** Horizontal scroll-snap carousel with arrow buttons (spec §4.3). */
export function UnitCarousel({ props }: { props: UnitCarouselProps }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: false,
    containScroll: "trimSnaps",
  })

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  return (
    <section className="section bg-white">
      <Container>
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>{props.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-navy">{props.title}</h2>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Previous units"
              className="inline-flex size-11 items-center justify-center rounded-full border border-gray-brand text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy"
            >
              <ArrowLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next units"
              className="inline-flex size-11 items-center justify-center rounded-full border border-gray-brand text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy"
            >
              <ArrowRight className="size-5" />
            </button>
          </div>
        </Reveal>

        <div className="mt-10 overflow-hidden" ref={emblaRef}>
          <div className="flex gap-6">
            {props.cards.map((card) => (
              <article
                key={card.slug}
                className="group min-w-0 flex-[0_0_85%] overflow-hidden rounded-2xl border border-gray-brand bg-white shadow-[0_10px_30px_rgba(19,34,41,0.06)] transition-shadow hover:shadow-[0_10px_30px_rgba(19,34,41,0.14)] sm:flex-[0_0_46%] lg:flex-[0_0_31%]"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={card.image.url}
                    alt={card.image.alt}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-navy">{card.name}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{card.tagline}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {card.facts.map((fact) => (
                      <li
                        key={fact}
                        className="rounded-full bg-paper px-3 py-1 text-xs text-ink-muted"
                      >
                        {fact}
                      </li>
                    ))}
                  </ul>
                  <LinkButton
                    to={card.cta.path}
                    variant="outline"
                    className="mt-6 h-10 px-6 text-xs"
                  >
                    {card.cta.label}
                  </LinkButton>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
