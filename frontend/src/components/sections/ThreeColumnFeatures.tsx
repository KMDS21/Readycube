import { PiggyBank, Shield, Timer, type LucideIcon } from "lucide-react"
import type { ThreeColumnFeaturesProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { LeafDivider } from "@/components/ui/leaf-divider"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton } from "@/components/ui/link-button"

const icons: Record<string, LucideIcon> = {
  shield: Shield,
  timer: Timer,
  "piggy-bank": PiggyBank,
}

/** Three columns with line icons and leaf ornaments (spec §4.6). */
export function ThreeColumnFeatures({
  props,
}: {
  props: ThreeColumnFeaturesProps
}) {
  return (
    <section className="section bg-white">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center">
            <LeafDivider />
          </div>
          <Eyebrow className="mt-3 block">{props.eyebrow}</Eyebrow>
          <h2 className="mt-4 text-navy">{props.title}</h2>
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {props.features.map((feature, index) => {
            const Icon = icons[feature.icon] ?? Shield
            return (
              <Reveal key={feature.title} delay={index * 0.08}>
                <div className="h-full rounded-2xl border border-gray-brand bg-paper p-7 transition-colors hover:border-gold">
                  <span className="inline-flex size-12 items-center justify-center rounded-full bg-navy text-gold">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-navy">{feature.title}</h3>
                  <p className="mt-3 text-sm text-ink-muted">{feature.text}</p>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal className="mt-10 flex justify-center">
          <LinkButton to={props.cta.path} variant="outline">
            {props.cta.label}
          </LinkButton>
        </Reveal>
      </Container>
    </section>
  )
}
