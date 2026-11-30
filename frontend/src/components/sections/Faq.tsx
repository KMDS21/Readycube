import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { FaqProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"

export function Faq({ props }: { props: FaqProps }) {
  return (
    <section className="section bg-paper">
      <Container>
        <Reveal className="mx-auto max-w-3xl">
          {props.eyebrow && (
            <Eyebrow className="mb-4 block">{props.eyebrow}</Eyebrow>
          )}
          <h2 className="text-navy">{props.title}</h2>
          <Accordion className="mt-8 w-full">
            {props.items.map((item, index) => (
              <AccordionItem
                key={item.question}
                value={`faq-${index}`}
              >
                <AccordionTrigger className="text-left font-heading text-lg text-navy hover:text-gold-600 md:text-xl">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-ink-muted">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </Container>
    </section>
  )
}
