import { usePage } from "@/hooks/usePage"
import { Seo } from "@/components/Seo"
import { SectionRenderer } from "@/lib/sectionRegistry"
import { Container } from "@/components/ui/container"

interface PageViewProps {
  slug: string
  /** Extra content rendered after the page sections (custom blocks). */
  children?: React.ReactNode
}

/** Renders a content-driven page from Contract A JSON (sectionRegistry). */
export function PageView({ slug, children }: PageViewProps) {
  const { data: page, isLoading, isError } = usePage(slug)

  if (isLoading) {
    return (
      <div className="pt-32 pb-24 md:pt-44">
        <Container>
          <div className="h-4 w-32 animate-pulse rounded bg-white/10" />
          <div className="mt-5 h-12 w-2/3 max-w-xl animate-pulse rounded bg-white/10" />
          <div className="mt-4 h-5 w-1/2 max-w-lg animate-pulse rounded bg-white/5" />
        </Container>
      </div>
    )
  }

  if (isError || !page) {
    return <NotFoundBlock />
  }

  return (
    <>
      <Seo
        title={page.seo.title ?? page.title}
        description={page.seo.description}
        ogImage={page.seo.ogImage}
      />
      {page.sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
      {children}
    </>
  )
}

export function NotFoundBlock() {
  return (
    <section className="flex min-h-[70svh] items-center bg-navy pt-24">
      <Container className="text-center">
        <p className="font-heading text-7xl text-gold">404</p>
        <h1 className="mt-4 text-white">Page not found</h1>
        <p className="mt-4 text-gray-brand">
          The page you are looking for does not exist or was moved.
        </p>
        <a
          href="/"
          className="mt-8 inline-flex h-11 items-center rounded-full bg-gold px-8 text-sm font-semibold uppercase tracking-wider text-navy transition-colors hover:bg-gold-600"
        >
          Back home
        </a>
      </Container>
    </section>
  )
}
