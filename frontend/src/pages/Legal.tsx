import { Seo } from "@/components/Seo"
import { Container } from "@/components/ui/container"
import { Reveal } from "@/components/ui/reveal"

const copy = {
  privacy: {
    title: "Privacy Policy",
    body: "Ready Cube LLC respects your privacy. Information you submit through our forms is used only to respond to your inquiry and is never sold. Contact us to request deletion of your data.",
  },
  terms: {
    title: "Terms of Service",
    body: "This site and its content are provided by Ready Cube LLC for general information. Project estimates are indicative and confirmed only in writing. Contact us for full terms.",
  },
} as const

export function Legal({ kind }: { kind: keyof typeof copy }) {
  const content = copy[kind]
  return (
    <>
      <Seo title={content.title} />
      <section className="section bg-paper pt-40">
        <Container>
          <Reveal className="max-w-3xl">
            <h1 className="text-navy">{content.title}</h1>
            <p className="mt-6 text-ink-muted md:text-lg">{content.body}</p>
            <p className="mt-4 text-sm text-ink-muted">
              Placeholder copy — replace with the final legal text before
              launch.
            </p>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
