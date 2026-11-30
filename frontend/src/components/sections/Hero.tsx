import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { cn } from "cn"
import type { HeroProps } from "@/types"
import { QuoteBar } from "@/components/sections/QuoteBar"
import { Eyebrow } from "@/components/ui/eyebrow"

const SLIDE_MS = 5000

export function Hero({ props }: { props: HeroProps }) {
  const reduced = useReducedMotion()
  const slides = props.images?.length ? props.images : [props.image]
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduced || slides.length < 2) return
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      SLIDE_MS,
    )
    return () => window.clearInterval(id)
  }, [reduced, slides.length])

  return (
    <section className="relative isolate overflow-hidden" aria-label="Hero">
      <div className="absolute inset-0 -z-10">
        {slides.map((slide, i) => (
          <img
            key={slide.url}
            src={slide.url}
            alt={slide.alt}
            aria-hidden={i !== index}
            fetchPriority={i === 0 ? "high" : "auto"}
            decoding="async"
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-in-out",
              i === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/85 via-navy/70 to-navy/95" />

      <div className="container-site flex min-h-[92svh] flex-col pt-28 pb-8 md:min-h-[100svh] md:pt-32 md:pb-10 min-[1281px]:pt-40">
        <div className="flex flex-1 items-center justify-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mx-auto w-full max-w-[900px] p-6 md:p-8 min-[1281px]:p-10"
          >
            {/* Mobile: stacked & centered — logo on top, then title and the rest.
                md+: original side-by-side row (logo left, copy right). */}
            <div className="flex flex-col items-center gap-5 text-center md:flex-row md:gap-3 md:text-left">
              <img
                src="/images/brand/single-logo-color.webp"
                alt={`${props.eyebrow} logo`}
                className="h-36 w-auto shrink-0 object-contain md:h-44 min-[1281px]:h-52"
              />
              <div className="text-center md:text-left">
                <Eyebrow dark className="text-[11px] tracking-[0.14em] min-[1281px]:text-xs min-[1281px]:tracking-[0.18em]">
                  {props.eyebrow}
                </Eyebrow>
                <h1 className="mt-3 text-5xl text-white sm:text-6xl min-[1281px]:mt-4 min-[1281px]:text-[4rem]">
                  {props.title}
                </h1>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-gray-brand md:mx-0 md:text-base min-[1281px]:mt-5 min-[1281px]:text-xl">
                  {props.subtitle}
                </p>
                <ul className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start min-[1281px]:mt-7 min-[1281px]:gap-3">
                  {props.chips.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-full border border-gold/50 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-gold min-[1281px]:px-4 min-[1281px]:py-1.5 min-[1281px]:text-xs"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
          className="hidden min-[1281px]:mt-14 min-[1281px]:block"
        >
          <QuoteBar props={props.quoteBar} />
        </motion.div>
      </div>
    </section>
  )
}
