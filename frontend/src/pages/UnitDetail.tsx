import { useParams, Navigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Check } from "lucide-react"
import { getTestimonials, getUnit } from "@/api"
import { Seo } from "@/components/Seo"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton } from "@/components/ui/link-button"

/**
 * One template drives ADU / Stairwell / Bathrooms detail pages from
 * Unit data (stack plan §4 "each gets its own detail page").
 */
export function UnitDetail() {
  const { slug = "" } = useParams()
  const { data: unit, isLoading, isError } = useQuery({
    queryKey: ["unit", slug],
    queryFn: () => getUnit(slug),
    staleTime: Infinity,
  })
  const { data: testimonials = [] } = useQuery({
    queryKey: ["testimonials"],
    queryFn: getTestimonials,
    staleTime: Infinity,
  })

  if (isLoading) {
    return (
      <div className="pt-32 pb-24 md:pt-44">
        <Container>
          <div className="h-12 w-2/3 animate-pulse rounded bg-white/10" />
        </Container>
      </div>
    )
  }
  if (isError || !unit) return <Navigate to="/modular-units" replace />

  const unitTestimonials = testimonials.filter((t) =>
    unit.testimonialIds.includes(t.id),
  )

  return (
    <>
      <Seo
        title={unit.seo.title ?? unit.name}
        description={unit.seo.description}
        ogImage={unit.heroImage.url}
      />

      {/* Hero */}
      <section className="relative isolate flex min-h-[480px] min-h-[60svh] flex-col items-center justify-center overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
        <img
          src={unit.heroImage.url}
          alt={unit.heroImage.alt}
          className="absolute inset-0 -z-10 size-full object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/40 to-navy/85" />
        <Container className="flex flex-col items-center text-center">
          <Reveal>
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <h1 className="mt-4 text-white">{unit.name}</h1>
              <p className="mt-4 max-w-2xl text-lg text-gold md:text-2xl">
                {unit.tagline}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <LinkButton to="/contact" variant="gold">
                  Free estimate & site evaluation
                </LinkButton>
                <LinkButton to="/modular-units" variant="outline" className="border-white/40 text-white hover:text-navy">
                  All units
                </LinkButton>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Summary + highlights */}
      <section className="section bg-white">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
            <Reveal>
              <Eyebrow>Overview</Eyebrow>
              <h2 className="mt-4 text-navy">Built offsite, ready on day one</h2>
              <p className="mt-4 text-ink-muted md:text-lg">{unit.summary}</p>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {unit.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-3 rounded-xl border border-gray-brand bg-paper p-4 text-sm text-navy"
                  >
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gold text-navy">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {highlight}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1}>
              <dl className="rounded-2xl bg-navy p-7 text-white">
                {unit.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="border-b border-white/10 py-4 last:border-0"
                  >
                    <dt className="text-xs uppercase tracking-widest text-gold">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-lg">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Gallery */}
      <section className="section bg-paper">
        <Container>
          <Reveal>
            <Eyebrow>Gallery</Eyebrow>
            <h2 className="mt-4 text-navy">See it up close</h2>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {unit.gallery.map((image, index) => (
              <Reveal key={image.url + index} delay={index * 0.06}>
                <img
                  src={image.url}
                  alt={image.alt}
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-2xl object-cover shadow-[0_10px_30px_rgba(19,34,41,0.10)]"
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Steps */}
      <section className="section bg-white">
        <Container>
          <Reveal className="max-w-2xl">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-4 text-navy">From design to installation</h2>
          </Reveal>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {unit.steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.08}>
                <li className="rounded-2xl border border-gray-brand p-7">
                  <span className="font-heading text-5xl text-gold">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3 text-navy">{step.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">
                    {step.description}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* Testimonials */}
      {unitTestimonials.length > 0 && (
        <section className="section bg-navy">
          <Container>
            <Reveal>
              <Eyebrow dark>Testimonials</Eyebrow>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {unitTestimonials.map((item) => (
                <Reveal key={item.id}>
                  <figure className="rounded-2xl bg-navy-700 p-7">
                    <blockquote className="font-heading text-xl text-gold md:text-2xl">
                      “{item.quote}”
                    </blockquote>
                    <figcaption className="mt-4 text-sm text-gray-brand">
                      <span className="font-semibold text-white">
                        {item.name}
                      </span>{" "}
                      — {item.role}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* CTA */}
      <section className="bg-navy-700 py-14 text-center">
        <Container>
          <h2 className="text-white">Ready for your {unit.name}?</h2>
          <div className="mt-6 flex justify-center">
            <LinkButton to="/contact" variant="gold">
              Free estimate and site evaluation
            </LinkButton>
          </div>
        </Container>
      </section>
    </>
  )
}
