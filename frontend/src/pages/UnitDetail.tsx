import { useParams, Navigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Check } from "lucide-react"
import { getUnit } from "@/api"
import { Seo } from "@/components/Seo"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton, ExternalLinkButton } from "@/components/ui/link-button"
import { NewsletterForm } from "@/components/sections/NewsletterForm"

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

  return (
    <>
      <Seo
        title={unit.name}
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

      {/* CTA */}
      <section className="relative isolate overflow-hidden">
        <img
          src={unit.heroImage.url}
          alt={unit.heroImage.alt}
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/60 to-navy/85" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(223,177,107,0.18),transparent_60%)]" />
        <div className="container-site pt-14 pb-20 text-center md:pt-20 md:pb-28">
          <Reveal className="mx-auto max-w-2xl">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl md:p-8">
              <NewsletterForm title="Get project updates and offers" />
            </div>
          </Reveal>

          <div
            aria-hidden="true"
            className="mx-auto mt-10 mb-9 flex items-center justify-center gap-3"
          >
            <span className="h-px w-24 bg-gradient-to-r from-transparent to-gold/60" />
            <span className="size-2 rotate-45 bg-gold" />
            <span className="h-px w-24 bg-gradient-to-l from-transparent to-gold/60" />
          </div>

          <Reveal delay={0.08}>
            <div className="flex flex-wrap justify-center gap-4">
              <LinkButton to="/contact" variant="gold">
                Contact Us
              </LinkButton>
              <ExternalLinkButton
                href="tel:+19178319687"
                variant="outline"
                className="border-white/40 text-white! hover:text-navy!"
              >
                Call (917) 831 9687
              </ExternalLinkButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
