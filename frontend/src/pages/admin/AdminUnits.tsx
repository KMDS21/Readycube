import { useState, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  getAdminUnits,
  createAdminUnit,
  updateAdminUnit,
  deleteAdminUnit,
  type AdminUnitItem,
} from "@/api/admin"
import { MediaPicker } from "@/components/admin/MediaPicker"
import { UnitPreview } from "@/components/admin/EditPreview"
import {
  Boxes,
  Plus,
  Trash2,
  Edit2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react"

const DEFAULT_UNIT: Omit<AdminUnitItem, "_id" | "id"> = {
  slug: "",
  name: "",
  tagline: "",
  heroImage: { url: "", alt: "" },
  gallery: [],
  summary: "",
  highlights: [],
  facts: [],
  steps: [],
  testimonialIds: [],
  order: 0,
  published: true,
  seo: { title: "", description: "", ogImage: "" },
}

export function AdminUnits() {
  const queryClient = useQueryClient()
  const [units, setUnits] = useState<AdminUnitItem[]>([])
  const [loading, setLoading] = useState(true)

  // Drawer / Form state
  const [editingUnit, setEditingUnit] = useState<AdminUnitItem | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<AdminUnitItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  // MediaPicker state
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    "hero" | "gallery" | "seo" | null
  >(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = await getAdminUnits()
        if (!ignore) setUnits(data)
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
    setEditingUnit({
      ...DEFAULT_UNIT,
      order: units.length,
    })
    setFormError(null)
    setSaveSuccess(false)
  }

  function handleOpenEdit(unit: AdminUnitItem) {
    setIsNew(false)
    setEditingUnit({
      ...unit,
      highlights: unit.highlights || [],
      facts: unit.facts || [],
      steps: unit.steps || [],
      gallery: unit.gallery || [],
      seo: unit.seo || {},
    })
    setFormError(null)
    setSaveSuccess(false)
  }

  function handleCloseDrawer() {
    setEditingUnit(null)
    setIsNew(false)
    setFormError(null)
  }

  async function handleTogglePublished(unit: AdminUnitItem) {
    const id = unit._id || unit.id || unit.slug
    const nextPublished = !unit.published
    try {
      await updateAdminUnit(id, { published: nextPublished })
      setUnits((prev) =>
        prev.map((u) =>
          (u._id || u.id || u.slug) === id ? { ...u, published: nextPublished } : u,
        ),
      )
      queryClient.invalidateQueries({ queryKey: ["units"] })
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to toggle status")
    }
  }

  async function handleSaveForm() {
    if (!editingUnit) return
    setFormError(null)

    if (!editingUnit.name.trim()) {
      setFormError("Model name is required")
      return
    }
    if (!editingUnit.slug.trim()) {
      setFormError("Slug identifier is required")
      return
    }
    if (!editingUnit.heroImage?.url) {
      setFormError("A hero image is required for the unit")
      return
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await createAdminUnit(editingUnit)
        setUnits((prev) => [...prev, created])
      } else {
        const id = editingUnit._id || editingUnit.id || editingUnit.slug
        const updated = await updateAdminUnit(id, editingUnit)
        setUnits((prev) =>
          prev.map((u) =>
            (u._id || u.id || u.slug) === id ? updated : u,
          ),
        )
      }

      await queryClient.invalidateQueries({ queryKey: ["units"] })
      setSaveSuccess(true)
      setTimeout(() => {
        setSaveSuccess(false)
        handleCloseDrawer()
      }, 1000)
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save unit. Check if slug is unique.",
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
      await deleteAdminUnit(id)
      setUnits((prev) =>
        prev.filter((u) => (u._id || u.id || u.slug) !== id),
      )
      await queryClient.invalidateQueries({ queryKey: ["units"] })
      setDeleteTarget(null)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete unit")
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
            Modular Units Catalog
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Manage architectural floorplans, specifications, pricing facts, and galleries
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Unit</span>
        </button>
      </div>

      {/* Catalog Table */}
      <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/50 shadow-xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-800 bg-stone-900/90 text-[0.6875rem] font-medium tracking-wider text-stone-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Unit Model</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Highlights &amp; Facts</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-stone-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                      <span>Loading units...</span>
                    </div>
                  </td>
                </tr>
              ) : units.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <Boxes className="mx-auto mb-2 h-8 w-8 text-stone-600" />
                    <span>No modular units found. Click "Add New Unit" to create one.</span>
                  </td>
                </tr>
              ) : (
                units.map((unit) => (
                  <tr
                    key={unit._id || unit.id || unit.slug}
                    className="transition hover:bg-stone-800/30"
                  >
                    <td className="px-5 py-4 font-mono text-stone-500">
                      {unit.order}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-800 bg-stone-950">
                          {unit.heroImage?.url ? (
                            <img
                              src={unit.heroImage.url}
                              alt={unit.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-stone-700">
                              <ImageIcon className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-stone-100">{unit.name}</div>
                          <div className="mt-0.5 text-[0.6875rem] text-stone-400 truncate max-w-xs">
                            {unit.tagline}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-stone-400">
                      /{unit.slug}
                    </td>
                    <td className="px-5 py-4 text-[0.6875rem] text-stone-400">
                      <span>{unit.highlights?.length || 0} highlights</span>
                      <span className="mx-1.5">&bull;</span>
                      <span>{unit.facts?.length || 0} facts</span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleTogglePublished(unit)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.625rem] font-medium transition ${
                          unit.published
                            ? "bg-emerald-950/40 text-emerald-400 ring-1 ring-emerald-800/40"
                            : "bg-stone-800 text-stone-400 ring-1 ring-stone-700"
                        }`}
                      >
                        {unit.published ? (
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
                          onClick={() => handleOpenEdit(unit)}
                          className="flex items-center gap-1 rounded bg-stone-800 px-2.5 py-1 text-xs text-stone-300 hover:bg-stone-700 hover:text-stone-100"
                        >
                          <Edit2 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeleteTarget(unit)}
                          className="rounded p-1 text-stone-500 hover:bg-red-950/30 hover:text-red-400"
                          title="Delete unit"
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
      {editingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            onClick={handleCloseDrawer}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
          />

          <div className="relative flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-stone-800 bg-stone-950 shadow-2xl">
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {/* ── Live Preview (left) ── */}
              <div className="shrink-0 border-b border-stone-800 bg-white lg:w-[52%] lg:border-r lg:border-b-0">
                <UnitPreview unit={editingUnit} className="max-h-[45vh] rounded-none border-0 shadow-none lg:max-h-none lg:h-full" />
              </div>

              {/* ── Form (right) ── */}
              <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                <div>
                  <h2 className="font-serif text-xl font-light text-stone-100">
                    {isNew ? "Create Modular Unit" : `Edit: ${editingUnit.name}`}
                  </h2>
                  <p className="text-xs text-stone-400">
                    Floorplan specs, galleries, facts, and steps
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
                  <span>Unit saved successfully</span>
                </div>
              )}

              {/* Form Fields */}
              <div className="mt-6 space-y-6 text-xs">
                {/* Basic Details */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-stone-300 font-medium">Model Name *</label>
                    <input
                      type="text"
                      value={editingUnit.name}
                      onChange={(e) => {
                        const name = e.target.value
                        setEditingUnit((prev) => {
                          if (!prev) return null
                          // Auto-fill slug if newly creating
                          const slug = isNew
                            ? name
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, "-")
                                .replace(/(^-|-$)/g, "")
                            : prev.slug
                          return { ...prev, name, slug }
                        })
                      }}
                      placeholder="e.g. Cube 1 — Studio"
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Slug Identifier *</label>
                    <input
                      type="text"
                      value={editingUnit.slug}
                      onChange={(e) =>
                        setEditingUnit({ ...editingUnit, slug: e.target.value })
                      }
                      placeholder="e.g. cube-1"
                      className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 font-mono text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-stone-300 font-medium">Tagline / Subtitle</label>
                  <input
                    type="text"
                    value={editingUnit.tagline}
                    onChange={(e) =>
                      setEditingUnit({ ...editingUnit, tagline: e.target.value })
                    }
                    placeholder="e.g. Compact Precision for Backyard Living"
                    className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 px-3 py-2 text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-stone-300 font-medium">Summary Description</label>
                  <textarea
                    rows={3}
                    value={editingUnit.summary}
                    onChange={(e) =>
                      setEditingUnit({ ...editingUnit, summary: e.target.value })
                    }
                    placeholder="Detailed overview of the unit model..."
                    className="mt-1.5 w-full rounded-lg border border-stone-800 bg-stone-900 p-3 text-stone-200 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Hero Image */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                    Hero Cover Photo *
                  </span>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-stone-800 bg-stone-950">
                      {editingUnit.heroImage?.url ? (
                        <img
                          src={editingUnit.heroImage.url}
                          alt={editingUnit.heroImage.alt || "Hero preview"}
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
                        value={editingUnit.heroImage?.url || ""}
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
                        <span>Select Hero Photo</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Multi-Image Gallery */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                      Gallery Images ({editingUnit.gallery?.length || 0})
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

                  {editingUnit.gallery && editingUnit.gallery.length > 0 ? (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {editingUnit.gallery.map((img, idx) => (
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
                              const nextGallery = editingUnit.gallery.filter(
                                (_, i) => i !== idx,
                              )
                              setEditingUnit({ ...editingUnit, gallery: nextGallery })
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

                {/* Key Facts Repeater */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                      Key Facts &amp; Specifications ({editingUnit.facts?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextFacts = [
                          ...(editingUnit.facts || []),
                          { label: "Footprint", value: "320 sq ft" },
                        ]
                        setEditingUnit({ ...editingUnit, facts: nextFacts })
                      }}
                      className="flex items-center gap-1 rounded border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs text-stone-200 hover:bg-stone-700"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Fact</span>
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {editingUnit.facts?.map((fact, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={fact.label}
                          onChange={(e) => {
                            const nextFacts = [...editingUnit.facts]
                            nextFacts[idx].label = e.target.value
                            setEditingUnit({ ...editingUnit, facts: nextFacts })
                          }}
                          placeholder="Label (e.g. Bedrooms)"
                          className="w-1/3 rounded border border-stone-800 bg-stone-900 px-2.5 py-1 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={fact.value}
                          onChange={(e) => {
                            const nextFacts = [...editingUnit.facts]
                            nextFacts[idx].value = e.target.value
                            setEditingUnit({ ...editingUnit, facts: nextFacts })
                          }}
                          placeholder="Value (e.g. 1 Bed / 1 Bath)"
                          className="flex-1 rounded border border-stone-800 bg-stone-900 px-2.5 py-1 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nextFacts = editingUnit.facts.filter((_, i) => i !== idx)
                            setEditingUnit({ ...editingUnit, facts: nextFacts })
                          }}
                          className="p-1 text-stone-500 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Construction Steps Repeater */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                      Construction Process Steps ({editingUnit.steps?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextSteps = [
                          ...(editingUnit.steps || []),
                          { title: "Design & Permitting", description: "Standard site plan approval" },
                        ]
                        setEditingUnit({ ...editingUnit, steps: nextSteps })
                      }}
                      className="flex items-center gap-1 rounded border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs text-stone-200 hover:bg-stone-700"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Step</span>
                    </button>
                  </div>

                  <div className="mt-3 space-y-3">
                    {editingUnit.steps?.map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-stone-800/80 bg-stone-950 p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={step.title}
                            onChange={(e) => {
                              const nextSteps = [...editingUnit.steps]
                              nextSteps[idx].title = e.target.value
                              setEditingUnit({ ...editingUnit, steps: nextSteps })
                            }}
                            placeholder="Step Title"
                            className="flex-1 rounded border border-stone-800 bg-stone-900 px-2 py-1 text-xs font-medium text-stone-200 focus:border-amber-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextSteps = editingUnit.steps.filter((_, i) => i !== idx)
                              setEditingUnit({ ...editingUnit, steps: nextSteps })
                            }}
                            className="p-1 text-stone-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={step.description}
                          onChange={(e) => {
                            const nextSteps = [...editingUnit.steps]
                            nextSteps[idx].description = e.target.value
                            setEditingUnit({ ...editingUnit, steps: nextSteps })
                          }}
                          placeholder="Step description..."
                          className="w-full rounded border border-stone-800 bg-stone-900 p-2 text-xs text-stone-300 focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Highlights Repeater */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="block font-medium text-stone-200 uppercase text-[0.6875rem]">
                      Key Highlights ({editingUnit.highlights?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextHigh = [
                          ...(editingUnit.highlights || []),
                          "Solar-ready roof pre-wiring",
                        ]
                        setEditingUnit({ ...editingUnit, highlights: nextHigh })
                      }}
                      className="flex items-center gap-1 rounded border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs text-stone-200 hover:bg-stone-700"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Highlight</span>
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {editingUnit.highlights?.map((high, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={high}
                          onChange={(e) => {
                            const nextHigh = [...editingUnit.highlights]
                            nextHigh[idx] = e.target.value
                            setEditingUnit({ ...editingUnit, highlights: nextHigh })
                          }}
                          className="flex-1 rounded border border-stone-800 bg-stone-900 px-2.5 py-1 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nextHigh = editingUnit.highlights.filter((_, i) => i !== idx)
                            setEditingUnit({ ...editingUnit, highlights: nextHigh })
                          }}
                          className="p-1 text-stone-500 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order & Published */}
                <div className="grid grid-cols-2 gap-4 border-t border-stone-800 pt-4">
                  <div>
                    <label className="block text-stone-300 font-medium">Display Order</label>
                    <input
                      type="number"
                      value={editingUnit.order}
                      onChange={(e) =>
                        setEditingUnit({
                          ...editingUnit,
                          order: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded border border-stone-800 bg-stone-900 px-3 py-1.5 text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium">Visibility</label>
                    <div className="mt-1 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="published"
                        checked={editingUnit.published}
                        onChange={(e) =>
                          setEditingUnit({
                            ...editingUnit,
                            published: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-stone-800 bg-stone-900 text-amber-500 focus:ring-amber-500"
                      />
                      <label htmlFor="published" className="text-xs text-stone-300">
                        Published on public website
                      </label>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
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
                    <span>{saving ? "Saving..." : isNew ? "Create Unit" : "Save Changes"}</span>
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
          if (!editingUnit) return
          if (mediaPickerTarget === "hero") {
            setEditingUnit({
              ...editingUnit,
              heroImage: { url: img.url, alt: img.alt || editingUnit.name },
            })
          } else if (mediaPickerTarget === "gallery") {
            const nextGallery = [
              ...(editingUnit.gallery || []),
              { url: img.url, alt: img.alt || editingUnit.name },
            ]
            setEditingUnit({ ...editingUnit, gallery: nextGallery })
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
                Delete Unit Model
              </h3>
            </div>
            <p className="mt-2 text-xs text-stone-400">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This model will be permanently removed from the catalog.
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
export default AdminUnits
