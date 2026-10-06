import { useParams, Link, Navigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, MapPin } from "lucide-react"
import { getProject } from "@/api"
import { Seo } from "@/components/Seo"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton, ExternalLinkButton } from "@/components/ui/link-button"
import { YoutubeIcon } from "@/components/ui/social-icons"
import { cn } from "cn"

/** New detail page — missing on the current site (spec §5). */
export function ProjectDetail() {
  const { slug = "" } = useParams()
  const { data: project, isLoading, isError } = useQuery({
    queryKey: ["project", slug],
    queryFn: () => getProject(slug),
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
  if (isError || !project) return <Navigate to="/projects" replace />

  return (
    <>
      <Seo
        title={project.seo.title ?? project.title}
        description={project.seo.description}
        ogImage={project.heroImage.url}
      />

      <section className="relative isolate flex min-h-[480px] min-h-[60svh] flex-col items-center justify-center overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
        <img
          src={project.heroImage.url}
          alt={project.heroImage.alt}
          className="absolute inset-0 -z-10 size-full object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/40 to-navy/85" />
        <Container className="flex flex-col items-center text-center">
          <Reveal>
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 text-sm text-gold hover:underline"
              >
                <ArrowLeft className="size-4" />
                All projects
              </Link>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <span className="rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">
                  {project.type}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider",
                    project.status === "under construction"
                      ? "border-gold/60 text-gold"
                      : "border-white/40 text-white/80",
                  )}
                >
                  {project.status}
                </span>
              </div>
              <h1 className="mt-5 text-white">{project.title}</h1>
              <p className="mt-3 flex items-center justify-center gap-2 text-gray-brand">
                <MapPin className="size-4 text-gold" />
                {project.location}
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="section bg-white">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <Reveal>
              <h2 className="text-navy">About this project</h2>
              <p className="mt-4 text-ink-muted md:text-lg">
                {project.description}
              </p>

              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {project.gallery.map((image, index) => (
                  <img
                    key={image.url + index}
                    src={image.url}
                    alt={image.alt}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-2xl object-cover shadow-[0_10px_30px_rgba(19,34,41,0.10)]"
                  />
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-2xl bg-paper p-7">
                <Eyebrow>Details</Eyebrow>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-ink-muted">
                      Type
                    </dt>
                    <dd className="mt-1 text-navy">{project.type}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-ink-muted">
                      Location
                    </dt>
                    <dd className="mt-1 text-navy">{project.location}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-widest text-ink-muted">
                      Status
                    </dt>
                    <dd className="mt-1 text-navy">{project.status}</dd>
                  </div>
                </dl>

                {project.videoUrl && (
                  <ExternalLinkButton
                    href={project.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    variant="outline"
                    className="mt-6 w-full justify-center"
                  >
                    <YoutubeIcon className="size-4" />
                    Watch the process
                  </ExternalLinkButton>
                )}

                <LinkButton to="/contact" className="mt-4 w-full justify-center">
                  Start a project like this
                </LinkButton>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  )
}
