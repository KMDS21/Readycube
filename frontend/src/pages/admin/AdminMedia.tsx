import { useState, useEffect, useRef, type ChangeEvent, type DragEvent } from "react"
import {
  getAdminMedia,
  uploadAdminMedia,
  deleteAdminMedia,
  MEDIA_TAGS,
  type AdminMediaItem,
} from "@/api/admin"
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Copy,
  Check,
  Filter,
  AlertTriangle,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react"

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

interface PendingUpload {
  file: File
  previewUrl: string
  tag: string | null
}

export function AdminMedia() {
  const [mediaList, setMediaList] = useState<AdminMediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTag, setSelectedTag] = useState("all")

  // Upload state
  const [pending, setPending] = useState<PendingUpload[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Copy feedback
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<AdminMediaItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Full view modal
  const [previewItem, setPreviewItem] = useState<AdminMediaItem | null>(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const items = await getAdminMedia()
        if (!ignore) {
          setMediaList(items)
        }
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

  // Queue files for the tagging dialog instead of uploading them blind
  function handleFiles(files: FileList | File[]) {
    setUploadError(null)
    const queued: PendingUpload[] = []
    const rejected: string[] = []
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_BYTES) {
        rejected.push(`${file.name} is over 5 MB`)
        continue
      }
      const ext = file.name.split(".").pop()?.toLowerCase()
      if (!["jpg", "jpeg", "png", "webp"].includes(ext || "")) {
        rejected.push(`${file.name} is not a JPEG, PNG or WebP`)
        continue
      }
      queued.push({ file, previewUrl: URL.createObjectURL(file), tag: null })
    }
    if (rejected.length > 0) {
      setUploadError(`Skipped: ${rejected.join("; ")}`)
    }
    if (queued.length > 0) setPending((prev) => [...prev, ...queued])
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
      e.target.value = ""
    }
  }

  function setPendingTag(index: number, tag: string) {
    setPending((prev) =>
      prev.map((item, i) => (i === index ? { ...item, tag } : item)),
    )
  }

  function removePending(index: number) {
    setPending((prev) => {
      URL.revokeObjectURL(prev[index]?.previewUrl)
      return prev.filter((_, i) => i !== index)
    })
  }

  function cancelUploads() {
    pending.forEach((item) => URL.revokeObjectURL(item.previewUrl))
    setPending([])
    setUploadError(null)
  }

  function tagAll(tag: string) {
    setPending((prev) => prev.map((item) => ({ ...item, tag })))
  }

  async function handleUploadPending() {
    if (pending.length === 0 || pending.some((item) => !item.tag)) return
    setUploading(true)
    setUploadError(null)
    const created: AdminMediaItem[] = []
    const failed: string[] = []
    for (const item of pending) {
      try {
        created.push(
          await uploadAdminMedia(item.file, "uploads", undefined, [
            item.tag as string,
          ]),
        )
      } catch (err) {
        failed.push(`${item.file.name}: ${err instanceof Error ? err.message : "upload failed"}`)
      }
    }
    pending.forEach((item) => URL.revokeObjectURL(item.previewUrl))
    setPending([])
    if (created.length > 0) setMediaList((prev) => [...created, ...prev])
    if (failed.length > 0) setUploadError(failed.join(" — "))
    setUploading(false)
  }

  function handleDrag(e: DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  function handleCopy(url: string) {
    navigator.clipboard.writeText(url)
    setCopiedUrl(url)
    setTimeout(() => setCopiedUrl(null), 2000)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    const id = deleteTarget._id || deleteTarget.id
    setDeleting(true)
    try {
      await deleteAdminMedia(id)
      setMediaList((prev) => prev.filter((m) => (m._id || m.id) !== id))
      if (previewItem && (previewItem._id === id || previewItem.id === id)) {
        setPreviewItem(null)
      }
      setDeleteTarget(null)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete media item")
    } finally {
      setDeleting(false)
    }
  }

  // Filter chips: only the upload tags - legacy tags such as privacy, terms,
  // settings or contact are never offered as filters.
  const allTags = MEDIA_TAGS

  const filteredMedia =
    selectedTag === "all"
      ? mediaList
      : mediaList.filter((item) => item.tags?.includes(selectedTag))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100">
            Media Library
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Manage floorplans, architectural renderings, and site photography
          </p>
        </div>

        {/* Upload Trigger */}
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? "Uploading..." : "Upload Images"}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragActive
            ? "border-amber-500 bg-amber-500/10"
            : "border-stone-800 bg-stone-900/30 hover:border-stone-700 hover:bg-stone-900/50"
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-stone-500" />
        <p className="mt-2 text-xs font-medium text-stone-300">
          Drag and drop images here, or click to browse
        </p>
        <p className="mt-1 text-[0.6875rem] text-stone-500">
          Supports JPEG, PNG, and WebP up to 5 MB each
        </p>
      </div>

      {/* Tag Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900/50 p-3">
        <div className="flex items-center gap-1 text-[0.6875rem] text-stone-500">
          <Filter className="h-3 w-3" />
          <span>Tags:</span>
        </div>
        <button
          onClick={() => setSelectedTag("all")}
          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
            selectedTag === "all"
              ? "bg-amber-500 text-stone-950 font-semibold"
              : "bg-stone-800/60 text-stone-400 hover:text-stone-200"
          }`}
        >
          All
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              selectedTag === tag
                ? "bg-amber-500 text-stone-950 font-semibold"
                : "bg-stone-800/60 text-stone-400 hover:text-stone-200"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Grid of Images */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
            <span>Loading media library...</span>
          </div>
        </div>
      ) : filteredMedia.length === 0 ? (
        <div className="rounded-xl border border-stone-800 bg-stone-900/30 py-16 text-center text-xs text-stone-500">
          <ImageIcon className="mx-auto mb-2 h-10 w-10 text-stone-600" />
          <p>No media files match your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredMedia.map((item) => (
            <div
              key={item._id || item.id}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-stone-800 bg-stone-900/50 shadow transition hover:border-stone-700 hover:shadow-lg"
            >
              {/* Image Thumbnail */}
              <div
                onClick={() => setPreviewItem(item)}
                className="relative aspect-4/3 cursor-pointer overflow-hidden bg-stone-950"
              >
                <img
                  src={item.url}
                  alt={item.alt || "Media"}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Origin tag */}
                <span
                  className={`absolute top-2 left-2 rounded px-1.5 py-0.5 text-[0.5625rem] font-semibold uppercase ${
                    item.origin === "seeded"
                      ? "bg-stone-900/80 text-stone-400"
                      : "bg-amber-500/90 text-stone-950"
                  }`}
                >
                  {item.origin || "local"}
                </span>
              </div>

              {/* Metadata and Actions */}
              <div className="flex flex-1 flex-col justify-between p-2.5 text-[0.6875rem]">
                <p className="truncate font-medium text-stone-200" title={item.alt || item.url}>
                  {item.alt || item.url.split("/").pop()}
                </p>

                <div className="mt-2 flex items-center justify-between border-t border-stone-800/60 pt-2">
                  <button
                    onClick={() => handleCopy(item.url)}
                    className="flex items-center gap-1 text-stone-400 hover:text-stone-200"
                    title="Copy URL"
                  >
                    {copiedUrl === item.url ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-[0.625rem] text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span className="text-[0.625rem]">Copy URL</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="p-1 text-stone-500 hover:text-red-400"
                    title="Delete image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Full Preview Modal ── */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setPreviewItem(null)}
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
          />
          <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 px-5 py-3">
              <span className="truncate text-xs font-medium text-stone-200">
                {previewItem.alt || previewItem.url}
              </span>
              <button
                onClick={() => setPreviewItem(null)}
                className="text-stone-400 hover:text-stone-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-hidden bg-black/40 p-4">
              <img
                src={previewItem.url}
                alt={previewItem.alt || "Preview"}
                className="max-h-[60vh] max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 bg-stone-900/60 p-4 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[0.6875rem] text-stone-400">{previewItem.url}</span>
                <button
                  onClick={() => handleCopy(previewItem.url)}
                  className="flex items-center gap-1 rounded bg-stone-800 px-2.5 py-1 text-stone-200 hover:bg-stone-700"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copiedUrl === previewItem.url ? "Copied" : "Copy Path"}</span>
                </button>
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-amber-400 hover:underline"
                >
                  <span>Open Full</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <button
                onClick={() => {
                  setDeleteTarget(previewItem)
                }}
                className="flex items-center gap-1 rounded border border-red-900/40 bg-red-950/20 px-3 py-1 text-xs text-red-400 hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Tag Before Upload Modal ── */}
      {pending.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={uploading ? undefined : cancelUploads}
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
          />
          <div className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-stone-800 px-5 py-3.5">
              <div>
                <h3 className="font-serif text-lg font-light text-stone-100">
                  Tag your photos
                </h3>
                <p className="mt-0.5 text-[0.6875rem] text-stone-500">
                  Pick one tag for each image, then upload.
                </p>
              </div>
              <button
                onClick={cancelUploads}
                disabled={uploading}
                className="text-stone-400 hover:text-stone-200 disabled:opacity-40"
                title="Cancel upload"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {pending.map((item, index) => (
                <div
                  key={item.previewUrl}
                  className="flex gap-3 rounded-xl border border-stone-800 bg-stone-900/60 p-3"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-16 w-16 shrink-0 rounded-lg bg-stone-950 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-xs font-medium text-stone-200">
                        {item.file.name}
                      </p>
                      <button
                        onClick={() => removePending(index)}
                        disabled={uploading}
                        className="shrink-0 text-stone-500 hover:text-red-400 disabled:opacity-40"
                        title="Remove from upload"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {MEDIA_TAGS.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => setPendingTag(index, tag)}
                          className={`rounded-lg px-2 py-1 text-[0.6875rem] font-medium transition ${
                            item.tag === tag
                              ? "bg-amber-500 text-stone-950 font-semibold"
                              : "bg-stone-800/60 text-stone-400 hover:text-stone-200"
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-800 bg-stone-900/60 px-5 py-3.5">
              {pending.some((item) => !item.tag) && (
                <p className="mb-2.5 text-[0.6875rem] text-amber-400">
                  Every image needs a tag before it can be uploaded.
                </p>
              )}
              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    const first = pending.find((item) => item.tag)?.tag
                    if (first) tagAll(first)
                  }}
                  disabled={uploading || !pending.some((item) => item.tag)}
                  className="text-[0.6875rem] text-stone-400 hover:text-stone-200 disabled:opacity-40"
                >
                  Apply a chosen tag to all
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={cancelUploads}
                    disabled={uploading}
                    className="rounded-lg border border-stone-800 px-3.5 py-1.5 text-xs text-stone-400 hover:bg-stone-800 hover:text-stone-200 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUploadPending}
                    disabled={uploading || pending.some((item) => !item.tag)}
                    className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {uploading
                        ? "Uploading..."
                        : `Upload ${pending.length} image${pending.length > 1 ? "s" : ""}`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
                Delete Image
              </h3>
            </div>
            <p className="mt-2 text-xs text-stone-400">
              Are you sure you want to delete this media item? It will be removed from the library and unlinked from local disk storage.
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
                onClick={handleDelete}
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
export default AdminMedia
