import type { NewsletterProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Reveal } from "@/components/ui/reveal"
import { NewsletterForm } from "@/components/sections/NewsletterForm"

/** Email signup with success and error states (spec §4.9). */
export function Newsletter({ props }: { props: NewsletterProps }) {
  return (
    <section className="bg-navy pt-14 pb-12 md:pt-16 md:pb-14">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <NewsletterForm title={props.title} />
        </Reveal>
      </Container>
    </section>
  )
}
