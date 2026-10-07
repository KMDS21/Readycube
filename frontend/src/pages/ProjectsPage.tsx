import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"
import { getProjects } from "@/api"
import { PageView } from "@/pages/PageView"
import { Container } from "@/components/ui/container"
import { Reveal } from "@/components/ui/reveal"
import { ProjectModal } from "@/components/ProjectModal"
import type { Project } from "@/types"
import { cn } from "cn"

const filters = [
  "All",
  "Mixed use",
  "Affordable housing",
  "Senior housing",
  "Single family",
  "Under construction",
]

/** Filter chips + grid of projects with popup detail modal. */
export function ProjectsPage() {
  const [filter, setFilter] = useState("All")
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", "all"],
    queryFn: () => getProjects(),
    staleTime: Infinity,
  })

  const visible = useMemo(() => {
    if (filter === "All") return projects
    if (filter === "Under construction") {
      return projects.filter((p) => p.status === "under construction")
    }
    return projects.filter((p) => p.type === filter)
  }, [projects, filter])

  return (
    <>
      <PageView slug="projects" />
      <section className="section bg-white pt-4 md:pt-6">
        <Container>
          <Reveal>
            <div
              className="flex flex-wrap gap-3"
              role="group"
              aria-label="Filter projects"
            >
              {filters.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setFilter(chip)}
                  className={cn(
                    "rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                    filter === chip
                      ? "border-navy bg-navy text-white"
                      : "border-gray-brand text-ink-muted hover:border-gold hover:text-navy",
                  )}
                >
                  {chip}
                </button>
              ))}
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((project, index) => (
              <Reveal key={project.slug} delay={(index % 3) * 0.06}>
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="group block h-full w-full cursor-pointer overflow-hidden rounded-2xl border border-gray-brand bg-white text-left shadow-[0_10px_30px_rgba(19,34,41,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(19,34,41,0.14)] focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={project.heroImage.url}
                      alt={project.heroImage.alt}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs uppercase tracking-widest text-gold-600">
                        {project.type}
                      </p>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          project.status === "under construction"
                            ? "bg-gold/20 text-navy"
                            : "bg-paper text-ink-muted",
                        )}
                      >
                        {project.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-navy">{project.title}</h3>
                    <p className="mt-1 text-sm text-ink-muted">
                      {project.location}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-600">
                      View project details
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>

          {visible.length === 0 && (
            <p className="mt-10 text-center text-ink-muted">
              No projects match this filter yet.
            </p>
          )}
        </Container>
      </section>

      {/* Project Details Popup Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  )
}
