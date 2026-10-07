import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, MapPin, ArrowRight, ExternalLink } from "lucide-react"
import { Link } from "react-router-dom"
import type { Project } from "@/types"
import { cn } from "cn"

interface ProjectModalProps {
  project: Project | null
  onClose: () => void
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [selection, setSelection] = useState<{ slug: string; url: string } | null>(null)

  const activeImage =
    selection && project && selection.slug === project.slug
      ? selection.url
      : (project?.heroImage.url ?? "")

  // Close on Escape key and lock body scroll
  useEffect(() => {
    if (!project) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [project, onClose])

  if (!project) return null

  const allImages = [
    project.heroImage,
    ...project.gallery.filter((g) => g.url !== project.heroImage.url),
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-project-title"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="absolute inset-0 bg-navy/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project modal"
            className="absolute top-4 right-4 z-20 flex size-10 items-center justify-center rounded-full bg-navy/80 text-white backdrop-blur-md transition-colors hover:bg-navy"
          >
            <X className="size-5" />
          </button>

          {/* Scrollable container */}
          <div className="overflow-y-auto">
            {/* Main Photo Display */}
            <div className="relative aspect-[16/9] w-full bg-navy sm:aspect-[21/10]">
              <img
                src={activeImage}
                alt={project.title}
                className="size-full object-cover transition-opacity duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />

              {/* Title & Badges overlaid on bottom of hero image */}
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">
                    {project.type}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider",
                      project.status === "under construction"
                        ? "border-gold/80 bg-gold/20 text-gold"
                        : "border-white/40 bg-white/10 text-white",
                    )}
                  >
                    {project.status}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-white/90">
                    <MapPin className="size-3.5 text-gold" />
                    {project.location}
                  </span>
                </div>
                <h2 id="modal-project-title" className="mt-3 text-2xl font-bold sm:text-3xl md:text-4xl text-white">
                  {project.title}
                </h2>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-6 sm:p-8">
              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div className="mb-6">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-ink-muted">
                    Project Gallery ({allImages.length} photos)
                  </p>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {allImages.map((img, idx) => (
                      <button
                        key={img.url + idx}
                        type="button"
                        onClick={() =>
                          setSelection({ slug: project.slug, url: img.url })
                        }
                        className={cn(
                          "relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                          activeImage === img.url
                            ? "border-gold ring-2 ring-gold/40 scale-[1.02]"
                            : "border-transparent opacity-70 hover:opacity-100",
                        )}
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="size-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-navy">
                  About This Project
                </h3>
                <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
                  {project.description}
                </p>
              </div>

              {/* Key Highlights Grid */}
              <div className="mt-6 grid gap-4 rounded-2xl bg-paper p-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-muted">Building Type</p>
                  <p className="mt-1 font-semibold text-navy">{project.type}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-muted">Location</p>
                  <p className="mt-1 font-semibold text-navy">{project.location}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-muted">Execution</p>
                  <p className="mt-1 font-semibold text-navy">Precision Factory Prefab</p>
                </div>
              </div>

              {/* Video Link if present */}
              {project.videoUrl && (
                <div className="mt-6">
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-navy/20 bg-paper px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:border-gold hover:bg-gold/10"
                  >
                    Watch Construction & Process Video
                    <ExternalLink className="size-3.5 text-gold-600" />
                  </a>
                </div>
              )}

              {/* Actions Footer */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-brand pt-6">
                <div className="text-xs text-ink-muted">
                  Ready to build something similar?
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-gray-brand px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:bg-paper"
                  >
                    Close
                  </button>
                  <Link
                    to={`/contact?projectType=${encodeURIComponent(project.type)}&location=${encodeURIComponent(project.location)}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-navy-700"
                  >
                    Get a Quote for this Type
                    <ArrowRight className="size-3.5 text-gold" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
