import { useState, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  getAdminProjects,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
  type AdminProjectItem,
} from "@/api/admin"
import { MediaPicker } from "@/components/admin/MediaPicker"
import { ProjectPreview } from "@/components/admin/EditPreview"
import {
  FolderGit2,
  Plus,
  Trash2,
  Edit2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Star,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react"

const DEFAULT_PROJECT: Omit<AdminProjectItem, "_id" | "id"> = {
  slug: "",
  title: "",
  type: "Residential",
  location: "New York, NY",
  status: "completed",
  description: "",
  heroImage: { url: "", alt: "" },
  gallery: [],
  videoUrl: "",
  featured: false,
  order: 0,
  published: true,
  seo: { title: "", description: "", ogImage: "" },
}

export function AdminProjects() {
  const queryClient = useQueryClient()
  const [projects, setProjects] = useState<AdminProjectItem[]>([])
  const [loading, setLoading] = useState(true)

  // Drawer / Form state
  const [editingProject, setEditingProject] = useState<AdminProjectItem | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  // MediaPicker state
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    "hero" | "gallery" | null
  >(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = await getAdminProjects()
        if (!ignore) setProjects(data)
      } catch {
        // Silently catch
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [])

  function handleOpenCreate() {
    setIsNew(true)
    setEditingProject({
      ...DEFAULT_PROJECT,
      order: projects.length,
    })
    setFormError(null)
    setSaveSuccess(false)
  }

  function handleOpenEdit(project: AdminProjectItem) {
    setIsNew(false)
    setEditingProject({
      ...project,
      gallery: project.gallery || [],
      seo: project.seo || {},
    })
    setFormError(null)
    setSaveSuccess(false)
  }

  function handleCloseDrawer() {
    setEditingProject(null)
    setIsNew(false)
    setFormError(null)
  }

  async function handleTogglePublished(project: AdminProjectItem) {
    const id = project._id || project.id || project.slug
    const nextPublished = !project.published
    try {
      await updateAdminProject(id, { published: nextPublished })
      setProjects((prev) =>
        prev.map((p) =>
          (p._id || p.id || p.slug) === id ? { ...p, published: nextPublished } : p,
        ),
      )
      queryClient.invalidateQueries({ queryKey: ["projects"] })
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to toggle status")
    }
  }

  async function handleSaveForm() {
    if (!editingProject) return
    setFormError(null)

    if (!editingProject.title.trim()) {
      setFormError("Project title is required")
      return
    }
    if (!editingProject.slug.trim()) {
      setFormError("Slug identifier is required")
      return
    }
    if (!editingProject.heroImage?.url) {
      setFormError("A hero image is required for the project")
      return
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await createAdminProject(editingProject)
        setProjects((prev) => [...prev, created])
      } else {
        const id = editingProject._id || editingProject.id || editingProject.slug
        const updated = await updateAdminProject(id, editingProject)
        setProjects((prev) =>
          prev.map((p) =>
            (p._id || p.id || p.slug) === id ? updated : p,
          ),
        )
      }

      await queryClient.invalidateQueries({ queryKey: ["projects"] })
      setSaveSuccess(true)
      setTimeout(() => {
        setSaveSuccess(false)
        handleCloseDrawer()
      }, 1000)
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save project. Check if slug is unique.",
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    const id = deleteTarget._id || deleteTarget.id || deleteTarget.slug
    setDeleting(true)
    try {
      await deleteAdminProject(id)
      setProjects((prev) =>
        prev.filter((p) => (p._id || p.id || p.slug) !== id),
      )
      await queryClient.invalidateQueries({ queryKey: ["projects"] })
      setDeleteTarget(null)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete project")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100">
            Portfolio &amp; Projects
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Showcase completed architectural installations, residential ADUs, and commercial builds
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Projects Table */}
      <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/50 shadow-xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-800 bg-stone-900/90 text-[0.6875rem] font-medium tracking-wider text-stone-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Progress</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-stone-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                      <span>Loading projects...</span>
                    </div>
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    <FolderGit2 className="mx-auto mb-2 h-8 w-8 text-stone-600" />
                    <span>No projects found. Click "Add New Project" to create one.</span>
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr
                    key={project._id || project.id || project.slug}
                    className="transition hover:bg-stone-800/30"
                  >
                    <td className="px-5 py-4 font-mono text-stone-500">
                      {project.order}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-800 bg-stone-950">
                          {project.heroImage?.url ? (
                            <img
                              src={project.heroImage.url}
                              alt={project.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-stone-700">
                              <ImageIcon className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-stone-100">
                              {project.title}
                            </span>
                            {project.featured && (
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            )}
                          </div>
                          <div className="mt-0.5 font-mono text-[0.6875rem] text-stone-500">
                            /{project.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-stone-300">
                      <span className="rounded bg-stone-800 px-2 py-0.5 text-[0.625rem]">
                        {project.type || "General"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-stone-400">
                      {project.location || "N/A"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="capitalize text-[0.6875rem] text-stone-400">
                        {project.status || "completed"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleTogglePublished(project)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.625rem] font-medium transition ${
                          project.published
                            ? "bg-emerald-950/40 text-emerald-400 ring-1 ring-emerald-800/40"
                            : "bg-stone-800 text-stone-400 ring-1 ring-stone-700"
                        }`}
                      >
                        {project.published ? (
                          <>
                            <Eye className="h-3 w-3" />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(project)}
                          className="flex items-center gap-1 rounded bg-stone-800 px-2.5 py-1 text-xs text-stone-300 hover:bg-stone-700 hover:text-stone-100"
                        >
                          <Edit2 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeleteTarget(project)}
                          className="rounded p-1 text-stone-500 hover:bg-red-950/30 hover:text-red-400"
                          title="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Centered Editor Modal ── */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            onClick={handleCloseDrawer}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
          />

          <div className="relative flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-stone-800 bg-stone-950 shadow-2xl">
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {/* ── Live Preview (left) ── */}
              <div className="shrink-0 border-b border-stone-800 bg-white lg:w-[52%] lg:border-r lg:border-b-0">
                <ProjectPreview project={editingProject} className="max-h-[45vh] rounded-none border-0 shadow-none lg:max-h-none lg:h-full" />
              </div>

              {/* ── Form (right) ── */}
              <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                <div>
                  <h2 className="font-serif text-xl font-light text-stone-100">
                    {isNew ? "Create Project" : `Edit: ${editingProject.title}`}
                  </h2>
                  <p className="text-xs text-stone-400">
                    Project photography, category type, location, and details
                  </p>
                </div>
                <button
                  onClick={handleCloseDrawer}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {formError && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                  <span>{formError}</span>
                </div>
              )}

              {saveSuccess && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-950/40 p-3 text-xs text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Project saved successfully</span>
                </div>
              )}

              {/* Form Fields */}
              <div className="mt-6 space-y-6 text-xs">
                {/* Title & Slug */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-stone-300 font-medium">Project Title *</label>
                    <input
                      type="text"
                      value={editingProject.title}
                      onChange={(e) => {
                        const title = e.target.value
                        setEditingProject((prev) => {
                          if (!prev) return null
                          const slug = isNew
                            ? title
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, "-")
                                .replace(/(^-|-$)/g, "")
                            : prev.slug
                          return { ...prev, title, slug }
                        })
                      }}
                      placeholder="e.g. Modern Meadow Residence"
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Slug Identifier *</label>
                    <input
                      type="text"
                      value={editingProject.slug}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          slug: e.target.value,
                        })
                      }
                      placeholder="e.g. modern-meadow-residence"
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Category & Status */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-stone-300 font-medium">Category Type</label>
                    <input
                      type="text"
                      value={editingProject.type}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          type: e.target.value,
                        })
                      }
                      placeholder="e.g. Residential or Commercial"
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Location</label>
                    <input
                      type="text"
                      value={editingProject.location}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          location: e.target.value,
                        })
                      }
                      placeholder="e.g. Hudson Valley, NY"
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Build Status</label>
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as "completed" | "under construction",
                        })
                      }
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-stone-200 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="completed">Completed</option>
                      <option value="under construction">Under Construction</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-stone-300 font-medium">Project Description</label>
                  <textarea
                    rows={4}
                    value={editingProject.description}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        description: e.target.value,
                      })
                    }
                    placeholder="Architectural overview, site challenges, and modular execution..."
                    className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 p-3 text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Cover Hero Photo */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                    Hero Cover Photo *
                  </span>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-stone-800 bg-stone-950">
                      {editingProject.heroImage?.url ? (
                        <img
                          src={editingProject.heroImage.url}
                          alt={editingProject.heroImage.alt || "Hero preview"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-stone-700">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={editingProject.heroImage?.url || ""}
                        readOnly
                        placeholder="Choose from media library..."
                        className="w-full rounded border border-stone-800 bg-stone-950 px-2.5 py-1.5 font-mono text-[0.6875rem] text-stone-400"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget("hero")}
                        className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs text-stone-200 hover:bg-stone-700"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        <span>Select Cover Photo</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Multi-Image Gallery */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                      Gallery Images ({editingProject.gallery?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget("gallery")}
                      className="flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-500/20"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Gallery Photo</span>
                    </button>
                  </div>

                  {editingProject.gallery && editingProject.gallery.length > 0 ? (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {editingProject.gallery.map((img, idx) => (
                        <div
                          key={idx}
                          className="group relative aspect-4/3 overflow-hidden rounded-lg border border-stone-800 bg-stone-950"
                        >
                          <img
                            src={img.url}
                            alt={img.alt || `Gallery ${idx}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextGallery = editingProject.gallery.filter(
                                (_, i) => i !== idx,
                              )
                              setEditingProject({
                                ...editingProject,
                                gallery: nextGallery,
                              })
                            }}
                            className="absolute top-1 right-1 rounded bg-black/70 p-1 text-stone-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                            title="Remove photo"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[0.6875rem] text-stone-500">
                      No gallery images added yet.
                    </p>
                  )}
                </div>

                {/* Video URL */}
                <div>
                  <label className="block text-stone-300 font-medium">Video Tour URL (Optional)</label>
                  <input
                    type="text"
                    value={editingProject.videoUrl || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        videoUrl: e.target.value,
                      })
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Featured, Order & Published */}
                <div className="grid grid-cols-1 gap-4 border-t border-stone-800 pt-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-stone-300 font-medium">Display Order</label>
                    <input
                      type="number"
                      value={editingProject.order}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          order: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded border border-stone-800 bg-stone-900 px-3 py-1.5 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Featured Status</label>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="featured"
                        checked={editingProject.featured}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            featured: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-stone-800 bg-stone-900 text-amber-500 focus:ring-amber-500"
                      />
                      <label htmlFor="featured" className="text-stone-300">
                        Feature on Home page
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Visibility</label>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="projPublished"
                        checked={editingProject.published}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            published: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-stone-800 bg-stone-900 text-amber-500 focus:ring-amber-500"
                      />
                      <label htmlFor="projPublished" className="text-stone-300">
                        Published on website
                      </label>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 border-t border-stone-800 pt-5">
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="rounded-lg border border-stone-800 px-4 py-2 text-xs text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveForm}
                    className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{saving ? "Saving..." : isNew ? "Create Project" : "Save Changes"}</span>
                  </button>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MediaPicker Modal ── */}
      <MediaPicker
        isOpen={Boolean(mediaPickerTarget)}
        onClose={() => setMediaPickerTarget(null)}
        onSelect={(img) => {
          if (!editingProject) return
          if (mediaPickerTarget === "hero") {
            setEditingProject({
              ...editingProject,
              heroImage: { url: img.url, alt: img.alt || editingProject.title },
            })
          } else if (mediaPickerTarget === "gallery") {
            const nextGallery = [
              ...(editingProject.gallery || []),
              { url: img.url, alt: img.alt || editingProject.title },
            ]
            setEditingProject({ ...editingProject, gallery: nextGallery })
          }
          setMediaPickerTarget(null)
        }}
      />

      {/* ── Delete Confirmation Modal ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setDeleteTarget(null)}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-stone-800 bg-stone-900 p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="font-serif text-lg font-light text-stone-100">
                Delete Project
              </h3>
            </div>
            <p className="mt-2 text-xs text-stone-400">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This will permanently remove the project from the portfolio.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-stone-800 px-3.5 py-1.5 text-xs text-stone-400 hover:bg-stone-800 hover:text-stone-200"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default AdminProjects
