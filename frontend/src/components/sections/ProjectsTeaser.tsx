import { useQuery } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { getProjects } from "@/api"
import type { ProjectsTeaserProps } from "@/types"
import { Container } from "@/components/ui/container"
import { Eyebrow } from "@/components/ui/eyebrow"
import { Reveal } from "@/components/ui/reveal"
import { LinkButton } from "@/components/ui/link-button"

/** Three large tiles with hover zoom (spec §4.7). */
export function ProjectsTeaser({ props }: { props: ProjectsTeaserProps }) {
  const { data: projects = [] } = useQuery({
    queryKey: ["projects", "teaser"],
    queryFn: () => getProjects(),
    staleTime: Infinity,
  })

  const featured = props.slugs
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  if (featured.length === 0) return null

  return (
    <section className="section bg-paper">
      <Container>
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>{props.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-navy">{props.title}</h2>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
              {props.projectTypes.map((type) => (
                <li key={type} className="after:ml-4 after:text-gold after:content-['/'] last:after:content-['']">
                  {type}
                </li>
              ))}
            </ul>
          </div>
          <LinkButton to={props.cta.path} variant="outline">
            {props.cta.label}
          </LinkButton>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featured.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.08}>
              <Link
                to={`/projects/${project.slug}`}
                className="group block overflow-hidden rounded-2xl bg-navy"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={project.heroImage.url}
                    alt={project.heroImage.alt}
                    loading="lazy"
                    className="size-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gold">
                      {project.type}
                    </p>
                    <h3 className="mt-1 text-lg text-white">{project.title}</h3>
                  </div>
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold transition-colors group-hover:bg-gold group-hover:text-navy">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
