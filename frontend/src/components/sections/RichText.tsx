import type { RichTextProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"

/** Prose band (service approach, about intro). */
export function RichText({ props }: { props: RichTextProps }) {
  return (
    <section className="section bg-paper">
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          {props.eyebrow && (
            <Eyebrow className="mb-4 block">{props.eyebrow}</Eyebrow>
          )}
          {props.title && <h2 className="text-navy">{props.title}</h2>}
          <div
            className="prose-readycube mx-auto mt-5 text-ink-muted md:text-lg [&_a]:text-gold-600 [&_a]:underline [&_p+p]:mt-4"
            dangerouslySetInnerHTML={{ __html: props.html }}
          />
        </Reveal>
      </Container>
    </section>
  )
}
