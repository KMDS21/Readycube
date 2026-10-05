import { motion, useReducedMotion } from "framer-motion"
import type { HeroProps } from "@/types"
import { QuoteBar } from "@/components/sections/QuoteBar"
import { Eyebrow } from "@/components/ui/eyebrow"

export function Hero({ props }: { props: HeroProps }) {
  const reduced = useReducedMotion()

  return (
    <section className="relative isolate overflow-hidden" aria-label="Hero">
      <img
        src={props.image.url}
        alt={props.image.alt}
        className="absolute inset-0 -z-10 size-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/85 via-navy/70 to-navy/95" />

      <div className="container-site flex min-h-[92svh] flex-col justify-end pt-32 pb-8 md:min-h-[100svh] md:pt-40 md:pb-10">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <Eyebrow dark>{props.eyebrow}</Eyebrow>
          <h1 className="mt-4 text-white">{props.title}</h1>
          <p className="mt-5 max-w-xl text-base text-gray-brand md:text-xl">
            {props.subtitle}
          </p>
          <ul className="mt-7 flex flex-wrap gap-3">
            {props.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-gold/50 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-gold"
              >
                {chip}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
          className="mt-10 md:mt-14"
        >
          <QuoteBar props={props.quoteBar} />
        </motion.div>
      </div>
    </section>
  )
}
