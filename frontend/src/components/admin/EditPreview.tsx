import { Component } from "react"
import type { ReactNode } from "react"
import { MonitorPlay, Image as ImageIcon, MapPin, Check, AlertTriangle } from "lucide-react"
import type { Page } from "@/types"
import { SectionRenderer } from "@/lib/sectionRegistry"
import type { AdminUnitItem, AdminProjectItem } from "@/api/admin"

/**
 * Live edit previews: render the SAME components/section registry as the
 * public site, but from the in-memory draft - so unsaved edits show as
 * you type. Sections use react-router <Link>/<LinkButton>, which resolve
 * against the app's existing BrowserRouter (React Router v7 forbids a
 * nested <Router>); preview link clicks are swallowed so they cannot
 * navigate the admin SPA.
 */

/**
 * A draft section with incomplete props can make its public component
 * throw. Without a boundary that would unmount the WHOLE admin app
 * (white screen, Back dead). Per-section boundaries keep the damage to
 * one preview card.
 */
class PreviewBoundary extends Component<
  { children: ReactNode; label?: string },
  { error: Error | null }
> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="border-l-4 border-amber-400 bg-amber-50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {this.props.label
              ? `“${this.props.label}” can't be previewed`
              : "This content can't be previewed"}
          </p>
          <p className="mt-1 text-[0.6875rem] break-words text-amber-700">
            {this.state.error.message}
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

function PreviewFrame({
  label,
  children,
  className = "",
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-stone-800 bg-stone-950 shadow-2xl ${className}`}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-stone-800 bg-stone-900/70 px-4 py-2.5">
        <MonitorPlay className="h-3.5 w-3.5 text-amber-400" />
        <span className="text-[0.6875rem] font-semibold tracking-wider text-stone-200 uppercase">
          Live Preview
        </span>
        <span className="truncate text-[0.625rem] text-stone-500">{label}</span>
        <span className="ml-auto hidden shrink-0 text-[0.625rem] text-stone-500 xl:block">
          Unsaved edits appear here as you type
        </span>
      </div>
      <div
        className="min-h-0 flex-1 overflow-y-auto bg-white"
        // The preview renders real public components whose <Link>s would
        // navigate the admin SPA. React Router v7 also forbids nesting a
        // MemoryRouter inside the app's BrowserRouter, so instead of a
        // second router we swallow in-preview link/button clicks.
        onClickCapture={(e) => {
          const target = e.target as HTMLElement
          if (target.closest("a")) e.preventDefault()
        }}
      >
        <PreviewBoundary label="preview">{children}</PreviewBoundary>
      </div>
    </div>
  )
}

/** Renders a page draft exactly like the public PageView (same registry). */
export function PagePreview({
  page,
  className,
}: {
  page: Page
  className?: string
}) {
  const sections = [...(page.sections ?? [])].sort((a, b) => a.order - b.order)
  return (
    <PreviewFrame
      label={`/${page.slug === "home" ? "" : page.slug}`}
      className={className}
    >
      {sections.length === 0 ? (
        <div className="px-6 py-16 text-center text-sm text-slate-400">
          This page has no sections yet.
        </div>
      ) : (
        sections.map((section) => (
          <PreviewBoundary key={section.id} label={section.type}>
            <SectionRenderer section={section} />
          </PreviewBoundary>
        ))
      )}
    </PreviewFrame>
  )
}

const PLACEHOLDER =
  "bg-linear-to-br from-stone-200 to-stone-300 flex items-center justify-center"

function PreviewHeroImage({
  url,
  alt,
  className = "",
}: {
  url: string
  alt: string
  className?: string
}) {
  if (!url) {
    return (
      <div
        className={`${PLACEHOLDER} ${className}`}
        role="presentation"
      >
        <ImageIcon className="h-8 w-8 text-stone-400" />
      </div>
    )
  }
  return (
    <img
      src={url}
      alt={alt}
      className={`object-cover ${className}`}
    />
  )
}

/** Draft unit rendered like the public UnitDetail page. */
export function UnitPreview({
  unit,
  className,
}: {
  unit: AdminUnitItem
  className?: string
}) {
  return (
    <PreviewFrame
      label={unit.slug ? `/modular-units/${unit.slug}` : "/modular-units/…"}
      className={className}
    >
      {/* Hero */}
      <section className="relative isolate flex min-h-[260px] flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
        <PreviewHeroImage
          url={unit.heroImage?.url || ""}
          alt={unit.heroImage?.alt || ""}
          className="absolute inset-0 -z-10 size-full opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/40 to-navy/85" />
        <h1 className="text-3xl text-white">{unit.name || "Untitled unit"}</h1>
        {unit.tagline && (
          <p className="mt-3 max-w-xl text-base text-gold">{unit.tagline}</p>
        )}
      </section>

      {/* Summary + highlights + facts */}
      <section className="bg-white px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="eyebrow">Overview</span>
            <p className="mt-3 text-sm text-ink-muted">
              {unit.summary || "No summary yet."}
            </p>
            {(unit.highlights || []).length > 0 && (
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {unit.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 rounded-xl border border-gray-brand bg-paper p-3 text-xs text-navy"
                  >
                    <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-gold text-navy">
                      <Check className="size-2.5" strokeWidth={3} />
                    </span>
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {(unit.facts || []).length > 0 && (
            <dl className="rounded-2xl bg-navy p-5 text-white">
              {unit.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="border-b border-white/10 py-3 last:border-0"
                >
                  <dt className="text-[0.625rem] uppercase tracking-widest text-gold">
                    {fact.label}
                  </dt>
                  <dd className="mt-0.5 text-sm">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* Gallery */}
      {(unit.gallery || []).length > 0 && (
        <section className="bg-paper px-6 py-10">
          <span className="eyebrow">Gallery</span>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {unit.gallery.map((image, index) =>
              image.url ? (
                <img
                  key={image.url + index}
                  src={image.url}
                  alt={image.alt}
                  loading="lazy"
                  className="aspect-4/3 w-full rounded-xl object-cover"
                />
              ) : (
                <div
                  key={`ph-${index}`}
                  className={`${PLACEHOLDER} aspect-4/3 w-full rounded-xl`}
                >
                  <ImageIcon className="h-6 w-6 text-stone-400" />
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {/* Steps */}
      {(unit.steps || []).length > 0 && (
        <section className="bg-white px-6 py-10">
          <span className="eyebrow">How it works</span>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {unit.steps.map((step, index) => (
              <li key={step.title + index} className="rounded-2xl border border-gray-brand p-4">
                <span className="font-heading text-3xl text-gold">
                  0{index + 1}
                </span>
                <h3 className="mt-2 text-sm text-navy">{step.title}</h3>
                <p className="mt-1 text-xs text-ink-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </PreviewFrame>
  )
}

/** Draft project rendered like the public ProjectDetail page. */
export function ProjectPreview({
  project,
  className,
}: {
  project: AdminProjectItem
  className?: string
}) {
  const underConstruction = project.status === "under construction"
  return (
    <PreviewFrame
      label={project.slug ? `/projects/${project.slug}` : "/projects/…"}
      className={className}
    >
      {/* Hero */}
      <section className="relative isolate flex min-h-[260px] flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
        <PreviewHeroImage
          url={project.heroImage?.url || ""}
          alt={project.heroImage?.alt || ""}
          className="absolute inset-0 -z-10 size-full opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/75 via-navy/40 to-navy/85" />
        <div className="flex flex-wrap items-center justify-center gap-2">
          {project.type && (
            <span className="rounded-full bg-gold px-3 py-1 text-[0.625rem] font-semibold tracking-wider text-navy uppercase">
              {project.type}
            </span>
          )}
          <span
            className={`rounded-full border px-3 py-1 text-[0.625rem] font-medium tracking-wider uppercase ${
              underConstruction
                ? "border-gold/60 text-gold"
                : "border-white/40 text-white/80"
            }`}
          >
            {project.status}
          </span>
        </div>
        <h1 className="mt-4 text-3xl text-white">
          {project.title || "Untitled project"}
        </h1>
        {project.location && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-brand">
            <MapPin className="size-3.5 text-gold" />
            {project.location}
          </p>
        )}
      </section>

      {/* Description + gallery + details */}
      <section className="bg-white px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="text-lg text-navy">About this project</h2>
            <p className="mt-3 text-sm text-ink-muted">
              {project.description || "No description yet."}
            </p>

            {(project.gallery || []).length > 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {project.gallery.map((image, index) =>
                  image.url ? (
                    <img
                      key={image.url + index}
                      src={image.url}
                      alt={image.alt}
                      loading="lazy"
                      className="aspect-4/3 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div
                      key={`ph-${index}`}
                      className={`${PLACEHOLDER} aspect-4/3 w-full rounded-xl`}
                    >
                      <ImageIcon className="h-6 w-6 text-stone-400" />
                    </div>
                  ),
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-paper p-5">
            <span className="eyebrow">Details</span>
            <dl className="mt-3 space-y-3 text-xs">
              <div>
                <dt className="text-[0.625rem] uppercase tracking-widest text-ink-muted">
                  Type
                </dt>
                <dd className="mt-0.5 text-navy">{project.type || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.625rem] uppercase tracking-widest text-ink-muted">
                  Location
                </dt>
                <dd className="mt-0.5 text-navy">{project.location || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.625rem] uppercase tracking-widest text-ink-muted">
                  Status
                </dt>
                <dd className="mt-0.5 text-navy">{project.status}</dd>
              </div>
            </dl>
            {project.videoUrl && (
              <div className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-navy/20 px-3 py-2 text-xs font-medium text-navy">
                ▶ Watch the process
              </div>
            )}
          </div>
        </div>
      </section>
    </PreviewFrame>
  )
}
