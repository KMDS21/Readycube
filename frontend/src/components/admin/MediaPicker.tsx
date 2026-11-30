import { useState, useEffect, useRef, type ChangeEvent, type DragEvent } from "react"
import {
  getAdminMedia,
  uploadAdminMedia,
  MEDIA_TAGS,
  type AdminMediaItem,
} from "@/api/admin"
import {
  Image as ImageIcon,
  Upload,
  X,
  Search,
  Check,
  AlertCircle,
  Loader2,
} from "lucide-react"

export interface SelectedImage {
  url: string
  alt?: string
}

interface MediaPickerProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (image: SelectedImage) => void
  currentUrl?: string
  title?: string
  pageContext?: string
}

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export function MediaPicker({
  isOpen,
  onClose,
  onSelect,
  currentUrl,
  title = "Select Image from Media Library",
  pageContext = "general",
}: MediaPickerProps) {
  const [mediaList, setMediaList] = useState<AdminMediaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")
  const [selectedTag, setSelectedTag] = useState<string>("all")
  const [selectedItem, setSelectedItem] = useState<AdminMediaItem | null>(null)

  // Upload state
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    let ignore = false
    async function load() {
      setLoading(true)
      try {
        const items = await getAdminMedia()
        if (!ignore) {
          setMediaList(items)
          if (currentUrl) {
            const found = items.find((i) => i.url === currentUrl)
            if (found) setSelectedItem(found)
          }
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
  }, [isOpen, currentUrl])

  if (!isOpen) return null

  // Only the library tags are offered as filters - legacy tags such as
  // privacy, terms, settings, contact, about and home never appear here.
  const allTags = MEDIA_TAGS

  const filteredMedia = mediaList.filter((item) => {
    const matchesSearch =
      !search ||
      item.url.toLowerCase().includes(search.toLowerCase()) ||
      item.alt?.toLowerCase().includes(search.toLowerCase())
    const matchesTag =
      selectedTag === "all" || (item.tags && item.tags.includes(selectedTag))
    return matchesSearch && matchesTag
  })

  async function handleFileUpload(file: File) {
    setUploadError(null)
    if (file.size > MAX_FILE_BYTES) {
      setUploadError("File is too large. Maximum size is 5 MB.")
      return
    }

    const ext = file.name.split(".").pop()?.toLowerCase()
    if (!["jpg", "jpeg", "png", "webp"].includes(ext || "")) {
      setUploadError("Invalid image type. Only JPEG, PNG, and WebP are allowed.")
      return
    }

    setUploading(true)
    try {
      const created = await uploadAdminMedia(file, pageContext)
      setMediaList((prev) => [created, ...prev])
      setSelectedItem(created)
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Failed to upload image")
    } finally {
      setUploading(false)
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0])
    }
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
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  function handleConfirmSelect() {
    if (selectedItem) {
      onSelect({
        url: selectedItem.url,
        alt: selectedItem.alt,
      })
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-xs transition-opacity"
      />

      <div className="relative flex h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-stone-800 bg-stone-950 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-light text-stone-100">
                {title}
              </h2>
              <p className="text-xs text-stone-500">
                Choose an image from the library or upload a new one
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar: Upload, Search, and Tags */}
        <div className="flex flex-col gap-3 border-b border-stone-800 bg-stone-900/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-stone-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            </button>

            {uploadError && (
              <span className="flex items-center gap-1 text-xs text-red-400">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{uploadError}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-500" />
              <input
                type="text"
                placeholder="Search images..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-48 rounded-lg border border-stone-800 bg-stone-900 py-1.5 pr-3 pl-8 text-xs text-stone-200 placeholder-stone-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {allTags.length > 0 && (
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="rounded-lg border border-stone-800 bg-stone-900 px-3 py-1.5 text-xs text-stone-300 focus:border-amber-500 focus:outline-none"
              >
                <option value="all">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Media Grid & Dropzone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`flex-1 overflow-y-auto p-4 sm:p-6 ${
            dragActive ? "bg-amber-500/5 ring-2 ring-amber-500/50 ring-inset" : ""
          }`}
        >
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="flex items-center gap-2 text-xs text-stone-400">
                <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                <span>Loading media library...</span>
              </div>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-xs text-stone-500">
              <ImageIcon className="mb-2 h-10 w-10 text-stone-700" />
              <p>No images found matching your search.</p>
              <p className="mt-1">Drag and drop an image here or click Upload Image above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filteredMedia.map((item) => {
                const isSelected =
                  selectedItem &&
                  (selectedItem._id || selectedItem.id) === (item._id || item.id)

                return (
                  <div
                    key={item._id || item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`group relative aspect-4/3 cursor-pointer overflow-hidden rounded-xl border bg-stone-900/60 transition ${
                      isSelected
                        ? "border-amber-500 ring-2 ring-amber-500"
                        : "border-stone-800 hover:border-stone-700"
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt || "Thumbnail"}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Selected badge */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-stone-950 shadow">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}

                    {/* Bottom label */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 text-[0.625rem] text-stone-200 opacity-0 transition group-hover:opacity-100">
                      <p className="truncate font-medium">{item.alt || item.url}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-stone-800 bg-stone-900/40 px-6 py-3.5">
          <div className="text-xs text-stone-400">
            {selectedItem ? (
              <span className="truncate">
                Selected: <strong className="text-stone-200">{selectedItem.alt || selectedItem.url}</strong>
              </span>
            ) : (
              <span>Select an image to continue</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-stone-800 px-4 py-1.5 text-xs font-medium text-stone-400 hover:bg-stone-800 hover:text-stone-200"
            >
              Cancel
            </button>
            <button
              disabled={!selectedItem}
              onClick={handleConfirmSelect}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-stone-950 transition hover:bg-amber-400 disabled:opacity-40"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Use This Image</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
