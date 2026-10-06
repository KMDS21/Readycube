import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import type { CardsGridProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { cn } from "cn"

/** Card grid — modular units hub, "why choose" lists. */
export function CardsGrid({ props }: { props: CardsGridProps }) {
  const hasImages = props.cards.some((card) => card.image)

  return (
    <section
      className={cn("section", hasImages ? "bg-white" : "bg-paper")}
    >
      <Container>
        <Reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
          {props.eyebrow && (
            <Eyebrow className="mb-4 block">{props.eyebrow}</Eyebrow>
          )}
          <h2 className="text-navy">{props.title}</h2>
          {props.text && (
            <p className="mt-4 text-ink-muted md:text-lg">{props.text}</p>
          )}
        </Reveal>

        <div
          className={cn(
            "mt-10 grid gap-6",
            hasImages ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4",
          )}
        >
          {props.cards.map((card, index) => {
            const body = (
              <>
                {card.image && (
                  <div className="aspect-[4/3] overflow-hidden rounded-t-2xl">
                    <img
                      src={card.image.url}
                      alt={card.image.alt}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                )}
                <div
                  className={cn(
                    "p-6",
                    hasImages ? "text-left" : "flex flex-col items-center text-center",
                  )}
                >
                  <h3 className="text-navy">{card.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{card.text}</p>
                  {card.path && (
                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-600">
                      See details
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  )}
                </div>
              </>
            )

            return (
              <Reveal key={card.title} delay={index * 0.06}>
                {card.path ? (
                  <Link
                    to={card.path}
                    className={cn(
                      "group block h-full overflow-hidden rounded-2xl border border-gray-brand bg-white shadow-[0_10px_30px_rgba(19,34,41,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(19,34,41,0.14)]",
                      hasImages ? "text-left" : "text-center",
                    )}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="h-full rounded-2xl border border-gray-brand bg-white text-center shadow-[0_10px_30px_rgba(19,34,41,0.06)]">
                    {body}
                  </div>
                )}
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
