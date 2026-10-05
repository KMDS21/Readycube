import type { ImageTextRowProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { cn } from "cn"

/** Alternating text/photo rows — photo left, then right (spec §5). */
export function ImageTextRow({ props }: { props: ImageTextRowProps }) {
  const imageFirst = props.imageSide === "left"

  return (
    <section className="section bg-white">
      <Container>
        <div
          className={cn(
            "grid items-center gap-10 lg:grid-cols-2 lg:gap-16",
          )}
        >
          <Reveal
            className={cn(
              imageFirst ? "lg:order-1" : "lg:order-2",
            )}
          >
            <img
              src={props.image.url}
              alt={props.image.alt}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-[0_10px_30px_rgba(19,34,41,0.10)]"
            />
          </Reveal>
          <Reveal
            delay={0.08}
            className={cn(
              imageFirst ? "lg:order-2" : "lg:order-1",
            )}
          >
            {props.eyebrow && (
              <Eyebrow className="mb-3 block">{props.eyebrow}</Eyebrow>
            )}
            <h2 className="text-navy">{props.title}</h2>
            <p className="mt-4 text-ink-muted md:text-lg">{props.text}</p>
            {props.bullets && (
              <ul className="mt-5 space-y-2">
                {props.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-3 text-navy"
                  >
                    <span className="size-1.5 rounded-full bg-gold" />
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
