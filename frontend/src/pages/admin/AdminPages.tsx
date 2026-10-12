import { useState, useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"
import {
  getAdminPages,
  getAdminPage,
  updateAdminPage,
  setAdminPageStatus,
  type AdminPageListItem,
} from "@/api/admin"
import { MediaPicker, type SelectedImage } from "@/components/admin/MediaPicker"
import { PagePreview } from "@/components/admin/EditPreview"
import type { Page, Section } from "@/types"
import {
  FileText,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Edit2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  ExternalLink,
  Lock,
  Image as ImageIcon,
  Plus,
  Trash2,
  Code,
  Link as LinkIcon,
  X,
} from "lucide-react"

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatKeyLabel(key: string): string {
  // convert camelCase to Title Case (e.g. quoteBar -> Quote Bar)
  const result = key.replace(/([A-Z])/g, " $1")
  return result.charAt(0).toUpperCase() + result.slice(1)
}

function isImageAsset(val: unknown): val is { url: string; alt?: string } {
  return (
    typeof val === "object" &&
    val !== null &&
    !Array.isArray(val) &&
    "url" in val &&
    typeof (val as { url: unknown }).url === "string"
  )
}

function isLinkObject(val: unknown): val is { label: string; path: string } {
  return (
    typeof val === "object" &&
    val !== null &&
    !Array.isArray(val) &&
    "label" in val &&
    "path" in val &&
    typeof (val as { label: unknown }).label === "string" &&
    typeof (val as { path: unknown }).path === "string"
  )
}

/**
 * Text Block (`richText`) content is stored as HTML for the live site, but the
 * editor shows it as plain description text — no markup to write.
 */
function htmlToDescription(html: unknown): string {
  return String(html ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

/** Wraps the plain description back into paragraphs for the live renderer. */
function descriptionToHtml(description: unknown): string {
  const blocks = String(description ?? "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
  if (blocks.length === 0) return ""
  return blocks
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("")
}

// ── Friendly labels & guidance ───────────────────────────────────────────────

interface SectionGuide {
  title: string
  blurb: string
}

/** Plain-English name and purpose for every section type used by the site. */
const SECTION_GUIDE: Record<string, SectionGuide> = {
  hero: {
    title: "Homepage Hero",
    blurb: "The opening banner visitors see first: eyebrow, headline, supporting text, background photo, photo strip, feature tags and the customer quote.",
  },
  aboutIntro: {
    title: "About Teaser",
    blurb: "A short introduction to the company with a photo collage, key facts and a link to the full About page.",
  },
  unitCarousel: {
    title: "Units Carousel",
    blurb: "The swipeable row of modular unit cards — name, size, price and link for each model.",
  },
  featureListWithImage: {
    title: "Key Features",
    blurb: "A headline with bullet points beside a large image, plus an optional button.",
  },
  stepsRow: {
    title: "How It Works",
    blurb: "The numbered steps that walk visitors from first enquiry through to delivery.",
  },
  threeColumnFeatures: {
    title: "Three Benefits",
    blurb: "Three short selling points in equal columns, closed off with a call to action.",
  },
  projectsTeaser: {
    title: "Projects Preview",
    blurb: "A hand-picked selection of completed projects shown as cards on the homepage.",
  },
  pageHero: {
    title: "Page Banner",
    blurb: "The banner fixed to the top of every inner page: heading, supporting text and background photo. It always stays first — only these three fields can be edited.",
  },
  richText: {
    title: "Text Block",
    blurb: "A heading with plain description text below it — write sentences only, no HTML. Leave a blank line between paragraphs.",
  },
  imageTextRow: {
    title: "Image & Text Row",
    blurb: "One story block: eyebrow, heading, paragraph and a photo that sits on the left or right.",
  },
  cardsGrid: {
    title: "Cards Grid",
    blurb: "A grid of cards — each with its own title, image and details. Used for unit catalogues and listings.",
  },
  finalCta: {
    title: "Closing Call To Action",
    blurb: "The banner at the bottom of the page with the main and secondary buttons and an optional newsletter sign-up.",
  },
}

/**
 * The page banner at the top of every inner page is pinned to the first
 * position and only these props stay editable — eyebrow and any other
 * banner fields are deliberately hidden from the editor.
 */
const PAGE_HERO_EDITABLE_PROPS = ["title", "subtitle", "image"]

/**
 * The home page ships as fixed content: only the homepage hero's photo strip
 * stays editable, everything else (incl. the hero background) is locked.
 */
const HOME_EDITABLE_SECTION = "hero"
const HOME_EDITABLE_PROPS = ["images"]

function guideFor(type: string): SectionGuide {
  return (
    SECTION_GUIDE[type] || {
      title: formatKeyLabel(type),
      blurb: "Content block shown on this page. Edit the fields below to change what visitors see.",
    }
  )
}

interface PageGuide {
  purpose: string
}

/** What each page is for and where visitors find it. */
const PAGE_GUIDE: Record<string, PageGuide> = {
  home: {
    purpose: "Your homepage — the first impression. It carries the hero, featured units, benefits, the buying process, recent projects and the closing call to action.",
  },
  about: {
    purpose: "Your company story: who you are, how you build and why buyers should trust you. Visitors reach it from the main menu at /about.",
  },
  services: {
    purpose: "Everything you offer, explained one service at a time with photos, bullet points and a closing call to action.",
  },
  projects: {
    purpose: "Your portfolio — the completed buildings visitors browse to judge the quality of your work.",
  },
  "modular-units": {
    purpose: "The catalogue of modular unit models, shown as cards with size, price and a link to enquire.",
  },
  contact: {
    purpose: "The enquiry page: contact details, opening hours and the form that sends leads into the admin inbox.",
  },
  privacy: {
    purpose: "How you collect and use visitor data. Keeping this accurate builds trust and is required for advertising.",
  },
  terms: {
    purpose: "The rules that govern quotations, deposits and delivery. Visitors accept these when they enquire.",
  },
}

function pageGuideFor(slug: string): PageGuide {
  return (
    PAGE_GUIDE[slug] || {
      purpose: "Edit the sections below to change what visitors see on this page. Nothing changes on the live site until you save.",
    }
  )
}

interface FieldGuide {
  label: string
  help: string
}

/** Plain-English name and hint for each field key used across sections. */
const FIELD_GUIDE: Record<string, FieldGuide> = {
  eyebrow: {
    label: "Eyebrow",
    help: "Small line of text above the heading — sets the context, e.g. “Modular homes, made simple”.",
  },
  title: {
    label: "Heading",
    help: "The main heading people read first. Keep it short and specific.",
  },
  subtitle: {
    label: "Supporting text",
    help: "One or two sentences under the heading that explain it further.",
  },
  text: {
    label: "Body text",
    help: "The paragraph shown in this block.",
  },
  html: {
    label: "Content",
    help: "Formatted content — bold, lists and links are allowed using HTML tags.",
  },
  image: {
    label: "Image",
    help: "Main photo for this block. Pick one from the media library or paste a path such as /images/uploads/...",
  },
  images: {
    label: "Photo strip",
    help: "The small rotating photos shown inside this block.",
  },
  photos: {
    label: "Photos",
    help: "The collage of photos shown alongside the text.",
  },
  backgroundImage: {
    label: "Background image",
    help: "Photo behind the whole block. Use a high-resolution image with plenty of empty space for the text.",
  },
  imageSide: {
    label: "Image position",
    help: "Whether the photo sits on the left or the right of the text.",
  },
  imageNote: {
    label: "Photo caption",
    help: "Short caption displayed with the photos.",
  },
  chips: {
    label: "Feature tags",
    help: "Short labels shown as pills, e.g. “Turnkey”, “4-week delivery”.",
  },
  quoteBar: {
    label: "Customer quote",
    help: "A short customer testimonial displayed in the hero.",
  },
  cards: {
    label: "Cards",
    help: "Each card is one item in the grid or carousel — add, remove or edit them here.",
  },
  bullets: {
    label: "Bullet points",
    help: "Short one-line benefits, one per row.",
  },
  steps: {
    label: "Steps",
    help: "The numbered stages shown in order — a title and a sentence each.",
  },
  features: {
    label: "Features",
    help: "One entry per column: a title plus a short explanation.",
  },
  projectTypes: {
    label: "Project types",
    help: "Which categories of project to show in the preview.",
  },
  slugs: {
    label: "Featured projects",
    help: "The projects to highlight, one per row.",
  },
  cta: {
    label: "Button",
    help: "The label and destination of the button under this content.",
  },
  primary: {
    label: "Main button",
    help: "The main action button at the bottom of the page — the one you want people to click.",
  },
  secondary: {
    label: "Second button",
    help: "The quieter alternative shown next to the main button.",
  },
  newsletter: {
    label: "Newsletter sign-up",
    help: "The email sign-up box shown in the closing banner.",
  },
  tagline: {
    label: "Tagline",
    help: "A short line under the heading that adds context.",
  },
  description: {
    label: "Description",
    help: "Plain description text — leave a blank line to start a new paragraph.",
  },
  facts: {
    label: "Key facts",
    help: "Short facts listed under the text, e.g. “1,200 sq ft” or “4–6 weeks”.",
  },
  name: {
    label: "Name",
    help: "The name of this item exactly as visitors see it.",
  },
  label: {
    label: "Label",
    help: "The wording shown on this item or button.",
  },
  icon: {
    label: "Icon",
    help: "Icon shown beside the title.",
  },
  number: {
    label: "Number",
    help: "The number shown in this item, such as a step or a statistic.",
  },
  source: {
    label: "Source",
    help: "Who the quote or fact came from, e.g. a customer name.",
  },
  budgetLabel: {
    label: "Price",
    help: "The price wording on the card, e.g. “From $49,900”.",
  },
  locationLabel: {
    label: "Location",
    help: "Where this project or unit is located.",
  },
  url: {
    label: "Address",
    help: "Where this item points — a site path such as /images/uploads/... or /contact.",
  },
  path: {
    label: "Destination",
    help: "The page this link opens, e.g. /services or /contact.",
  },
  slug: {
    label: "Reference",
    help: "The unique address of the item it links to.",
  },
  alt: {
    label: "Alt text",
    help: "Describes the picture for search engines and screen readers.",
  },
}

// ── Generic Field Editor ─────────────────────────────────────────────────────

/** Fields with a fixed set of choices — rendered as selectable buttons. */
const FIELD_CHOICES: Record<string, Array<{ value: string; label: string }>> = {
  imageSide: [
    { value: "left", label: "Image on left" },
    { value: "right", label: "Image on right" },
  ],
}

interface FieldEditorProps {
  propKey: string
  value: unknown
  onChange: (newVal: unknown) => void
  onPickImage: (callback: (img: SelectedImage) => void) => void
  /** When set, the image card also shows the left/right position buttons. */
  imageSide?: string
  onImageSideChange?: (side: string) => void
}

function FieldEditorInner({
  propKey,
  value,
  onChange,
  onPickImage,
  imageSide,
  onImageSideChange,
}: FieldEditorProps) {
  const label = FIELD_GUIDE[propKey]?.label || formatKeyLabel(propKey)

  // 1. Image Object ({ url, alt })
  if (isImageAsset(value)) {
    return (
      <div className="rounded-lg border border-white/10 bg-navy-950/60 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-gold flex items-center gap-1.5">
            <ImageIcon className="h-3.5 w-3.5" />
            {label}
          </label>
          <button
            type="button"
            onClick={() => {
              onPickImage((selected) => {
                onChange({
                  ...value,
                  url: selected.url,
                  alt: selected.alt || value.alt || "",
                })
              })
            }}
            className="inline-flex items-center gap-1 rounded bg-gold/15 px-2.5 py-1 text-xs font-medium text-gold hover:bg-gold/25 transition-colors"
          >
            <ImageIcon className="h-3 w-3" />
            Pick from Media
          </button>
        </div>

        <div className="space-y-2">
          <div>
            <span className="block text-[0.6875rem] text-slate-400 mb-0.5">Image URL</span>
            <input
              type="text"
              value={value.url || ""}
              onChange={(e) => onChange({ ...value, url: e.target.value })}
              placeholder="/images/uploads/..."
              className="w-full rounded border border-white/10 bg-navy-900 px-2.5 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-[0.6875rem] text-slate-400 mb-0.5">Alt text</span>
            <input
              type="text"
              value={value.alt || ""}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
              placeholder="Descriptive text for accessibility"
              className="w-full rounded border border-white/10 bg-navy-900 px-2.5 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Photo position — left / right, inside the image box */}
        {onImageSideChange && (
          <div className="border-t border-white/10 pt-2.5">
            <span className="block text-[0.6875rem] text-slate-400 mb-1.5">
              {FIELD_GUIDE.imageSide.label}
            </span>
            <div className="inline-flex rounded-lg border border-white/10 bg-navy-950 p-1">
              {FIELD_CHOICES.imageSide.map((choice) => {
                const active = imageSide === choice.value
                return (
                  <button
                    key={choice.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onImageSideChange(choice.value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-gold text-navy shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {choice.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )
  }

  // 2. Link / CTA Object ({ label, path })
  if (isLinkObject(value)) {
    return (
      <div className="rounded-lg border border-white/10 bg-navy-950/60 p-3 space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <LinkIcon className="h-3.5 w-3.5 text-gold" />
          {label}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <span className="block text-[0.6875rem] text-slate-400 mb-0.5">Button Label</span>
            <input
              type="text"
              value={value.label || ""}
              onChange={(e) => onChange({ ...value, label: e.target.value })}
              className="w-full rounded border border-white/10 bg-navy-900 px-2.5 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-[0.6875rem] text-slate-400 mb-0.5">Target Path</span>
            <input
              type="text"
              value={value.path || ""}
              onChange={(e) => onChange({ ...value, path: e.target.value })}
              placeholder="/services, /contact, etc."
              className="w-full rounded border border-white/10 bg-navy-900 px-2.5 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
            />
          </div>
        </div>
      </div>
    )
  }

  // 3. Array of Primitives (e.g. chips: string[], facts: string[], bullets: string[])
  if (Array.isArray(value) && (value.length === 0 || typeof value[0] === "string")) {
    const stringList = (value as string[]) || []
    return (
      <div className="rounded-lg border border-white/10 bg-navy-950/40 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {label} ({stringList.length})
          </label>
          <button
            type="button"
            onClick={() => onChange([...stringList, ""])}
            className="inline-flex items-center gap-1 text-xs text-gold hover:text-gold-light transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add item
          </button>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {stringList.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...stringList]
                  updated[idx] = e.target.value
                  onChange(updated)
                }}
                className="flex-1 rounded border border-white/10 bg-navy-900 px-2.5 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const updated = stringList.filter((_, i) => i !== idx)
                  onChange(updated)
                }}
                className="rounded p-1 text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Remove item"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {stringList.length === 0 && (
            <p className="text-xs text-slate-500 italic py-1">No items</p>
          )}
        </div>
      </div>
    )
  }

  // 4. Array of Objects (e.g. cards: [...], steps: [...], items: [...], photos: [...])
  if (Array.isArray(value) && value.length > 0 && typeof value[0] === "object") {
    const objectList = (value as Record<string, unknown>[]) || []
    return (
      <div className="rounded-lg border border-white/10 bg-navy-950/40 p-3 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-gold">
            {label} ({objectList.length} items)
          </label>
          <button
            type="button"
            onClick={() => {
              // Clone structure of first item with blank values
              const template = objectList[0] || {}
              const blank: Record<string, unknown> = {}
              for (const k of Object.keys(template)) {
                if (typeof template[k] === "string") blank[k] = ""
                else if (typeof template[k] === "number") blank[k] = 0
                else if (typeof template[k] === "boolean") blank[k] = false
                else if (Array.isArray(template[k])) blank[k] = []
                else if (isImageAsset(template[k])) blank[k] = { url: "", alt: "" }
                else if (isLinkObject(template[k])) blank[k] = { label: "", path: "" }
                else blank[k] = null
              }
              onChange([...objectList, blank])
            }}
            className="inline-flex items-center gap-1 rounded bg-gold/15 px-2.5 py-1 text-xs font-medium text-gold hover:bg-gold/25 transition-colors"
          >
            <Plus className="h-3 w-3" />
            Add {label.slice(0, -1) || "Item"}
          </button>
        </div>

        <div className="space-y-3">
          {objectList.map((item, itemIdx) => {
            const itemTitle =
              (item.title as string) ||
              (item.name as string) ||
              (item.label as string) ||
              (item.slug as string) ||
              (typeof item.url === "string" && item.url
                ? item.url.split("/").pop()
                : "") ||
              `Item #${itemIdx + 1}`

            return (
              <div
                key={itemIdx}
                className="rounded-lg border border-white/10 bg-navy-900/80 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-xs font-medium text-slate-200">
                    #{itemIdx + 1}: {itemTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = objectList.filter((_, i) => i !== itemIdx)
                      onChange(updated)
                    }}
                    className="inline-flex items-center gap-1 text-[0.6875rem] text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                </div>

                <div className="space-y-2">
                  {isImageAsset(item) ? (
                    // Image strip item (hero photo strip, gallery) — its own picker button
                    <FieldEditor
                      propKey="image"
                      value={item}
                      onChange={(newVal) => {
                        const updated = [...objectList]
                        updated[itemIdx] = newVal as Record<string, unknown>
                        onChange(updated)
                      }}
                      onPickImage={onPickImage}
                    />
                  ) : (
                    Object.entries(item).map(([subKey, subVal]) => (
                      <FieldEditor
                        key={subKey}
                        propKey={subKey}
                        value={subVal}
                        onChange={(newSubVal) => {
                          const updated = [...objectList]
                          updated[itemIdx] = { ...item, [subKey]: newSubVal }
                          onChange(updated)
                        }}
                        onPickImage={onPickImage}
                      />
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // 5. Nested Generic Object (e.g. quoteBar)
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>
    return (
      <div className="rounded-lg border border-white/10 bg-navy-950/60 p-3 space-y-2.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label}
        </label>
        <div className="space-y-2 border-l-2 border-gold/30 pl-3">
          {Object.entries(obj).map(([subKey, subVal]) => (
            <FieldEditor
              key={subKey}
              propKey={subKey}
              value={subVal}
              onChange={(newSubVal) => {
                onChange({ ...obj, [subKey]: newSubVal })
              }}
              onPickImage={onPickImage}
            />
          ))}
        </div>
      </div>
    )
  }

  // 6. Boolean
  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 cursor-pointer py-1">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 rounded border-white/20 bg-navy-900 text-gold focus:ring-gold"
        />
        <span className="text-xs font-medium text-slate-300">{label}</span>
      </label>
    )
  }

  // 7. Number
  if (typeof value === "number") {
    return (
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full rounded border border-white/10 bg-navy-900 px-3 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
        />
      </div>
    )
  }

  // 8. String (Detect Image URL vs Long Text / HTML vs Short Text)
  const strVal = String(value ?? "")
  const isImageKey =
    /image|photo|poster|thumbnail|ogimage/i.test(propKey) &&
    !propKey.toLowerCase().includes("side")
  const isLongText =
    /text|content|body|description|summary|html|quote|subtitle|bio/i.test(propKey) ||
    strVal.length > 80
  const isHtml = propKey.toLowerCase() === "html"

  if (isImageKey) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-400">{label}</label>
          <button
            type="button"
            onClick={() => {
              onPickImage((selected) => onChange(selected.url))
            }}
            className="text-[0.6875rem] text-gold hover:text-gold-light inline-flex items-center gap-1"
          >
            <ImageIcon className="h-3 w-3" />
            Pick Media
          </button>
        </div>
        <div className="flex items-center gap-2">
          {strVal ? (
            <img
              src={strVal}
              alt=""
              className="h-8 w-12 rounded object-cover border border-white/10 shrink-0"
            />
          ) : null}
          <input
            type="text"
            value={strVal}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/uploads/..."
            className="flex-1 rounded border border-white/10 bg-navy-900 px-3 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
          />
        </div>
      </div>
    )
  }

  if (isLongText) {
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-medium text-slate-400 flex items-center gap-1">
            {isHtml && <Code className="h-3 w-3 text-gold" />}
            {label}
          </label>
          {isHtml && <span className="text-[0.625rem] text-slate-500">HTML supported</span>}
        </div>
        <textarea
          rows={isHtml ? 5 : 3}
          value={strVal}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded border border-white/10 bg-navy-900 px-3 py-2 text-xs text-white focus:border-gold focus:outline-none ${
            isHtml ? "font-mono text-[0.6875rem] text-slate-200" : ""
          }`}
        />
      </div>
    )
  }

  // Default short text
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
      <input
        type="text"
        value={strVal}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-white/10 bg-navy-900 px-3 py-1.5 text-xs text-white focus:border-gold focus:outline-none"
      />
    </div>
  )
}

/** Field control plus a plain-English hint explaining what the field does. */
function FieldEditor(props: FieldEditorProps) {
  const help = FIELD_GUIDE[props.propKey]?.help
  const control = <FieldEditorInner {...props} />
  if (!help) return control
  return (
    <div className="space-y-1.5">
      {control}
      <p className="text-[0.6875rem] leading-snug text-slate-500">{help}</p>
    </div>
  )
}

// ── Main AdminPages Component ────────────────────────────────────────────────

export function AdminPages() {
  const queryClient = useQueryClient()

  // Pages list state
  const [pages, setPages] = useState<AdminPageListItem[]>([])
  const [loadingList, setLoadingList] = useState(true)

  // Active page editing state
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [activePage, setActivePage] = useState<Page | null>(null)
  const [originalPage, setOriginalPage] = useState<Page | null>(null)
  const [loadingPage, setLoadingPage] = useState(false)

  // Expanded sections accordion state
  const [expandedSectionIds, setExpandedSectionIds] = useState<Set<string>>(new Set())

  // Status & notifications
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [statusSaving, setStatusSaving] = useState(false)

  // Discard / Unsaved warning state
  const [confirmLeaveSlug, setConfirmLeaveSlug] = useState<string | null>(null)

  // The editor lives in the URL (?edit=<slug>) so browser Back returns to the
  // pages list instead of whatever admin screen was open before.
  const [searchParams, setSearchParams] = useSearchParams()

  // MediaPicker state
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false)
  const mediaCallbackRef = useRef<((img: SelectedImage) => void) | null>(null)

  // 1. Load pages list
  const loadPagesList = async () => {
    try {
      setLoadingList(true)
      const data = await getAdminPages()
      setPages(data)
    } catch (err) {
      console.error("Failed to load admin pages list:", err)
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    let mounted = true
    async function init() {
      try {
        const data = await getAdminPages()
        if (mounted) setPages(data)
      } catch (err) {
        console.error("Failed to load admin pages list:", err)
      } finally {
        if (mounted) setLoadingList(false)
      }
    }
    init()
    return () => {
      mounted = false
    }
  }, [])

  // 2. Select page for editing
  const selectPage = async (slug: string) => {
    // Push the editor into the URL so Back lands on the list, not the
    // previously visited admin screen.
    if (searchParams.get("edit") !== slug) {
      setSearchParams({ edit: slug })
    }
    try {
      setLoadingPage(true)
      setSaveError(null)
      setSaveSuccess(false)
      setSelectedSlug(slug)

      const pageData = await getAdminPage(slug)
      // Sort sections by order
      const sortedSections = [...(pageData.sections || [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0),
      )
      const fullPage: Page = {
        ...pageData,
        sections: sortedSections,
      }
      setActivePage(fullPage)
      setOriginalPage(JSON.parse(JSON.stringify(fullPage)))
      // Expand first section by default
      if (sortedSections.length > 0) {
        setExpandedSectionIds(new Set([sortedSections[0].id]))
      }
    } catch (err) {
      console.error("Failed to load page details:", err)
      setSaveError(err instanceof Error ? err.message : "Failed to load page")
    } finally {
      setLoadingPage(false)
    }
  }

  // Close the editor: clear state and drop ?edit= from the URL
  const closeEditor = () => {
    setSelectedSlug(null)
    setActivePage(null)
    setOriginalPage(null)
    setExpandedSectionIds(new Set())
    if (searchParams.get("edit")) {
      setSearchParams({}, { replace: true })
    }
  }

  // Follow the URL: ?edit=<slug> opens that page, removing it (browser Back)
  // returns to the list. This is a deliberate URL -> editor state sync, so the
  // set-state-in-effect rule is waived for this block.
  /* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- URL sync */
  useEffect(() => {
    const slug = searchParams.get("edit")
    if (slug) {
      if (slug !== selectedSlug) void selectPage(slug)
    } else if (selectedSlug) {
      setSelectedSlug(null)
      setActivePage(null)
      setOriginalPage(null)
    }
  }, [searchParams])
  /* eslint-enable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

  // Detect unsaved changes
  const isDirty =
    activePage && originalPage
      ? JSON.stringify(activePage) !== JSON.stringify(originalPage)
      : false

  // Sections a visitor can actually see on the live page
  const visibleSections =
    activePage?.sections?.filter((s) => s.visible !== false).length ?? 0

  // The home page only exposes the hero photos; its other blocks are fixed.
  const isHomeEditor = activePage?.slug === "home"
  const sectionsToEdit: Section[] = activePage
    ? isHomeEditor
      ? activePage.sections.filter((s) => s.type === HOME_EDITABLE_SECTION)
      : activePage.sections
    : []

  // Handle back to list
  const handleBackToList = () => {
    if (isDirty) {
      setConfirmLeaveSlug("__LIST__")
    } else {
      closeEditor()
    }
  }

  // Confirm leave
  const confirmLeave = () => {
    const nextSlug = confirmLeaveSlug
    setConfirmLeaveSlug(null)
    if (nextSlug === "__LIST__" || !nextSlug) {
      closeEditor()
    } else {
      selectPage(nextSlug)
    }
  }

  // Discard changes
  const handleDiscard = () => {
    if (originalPage) {
      setActivePage(JSON.parse(JSON.stringify(originalPage)))
      setSaveError(null)
      setSaveSuccess(false)
    }
  }

  // Save changes
  const handleSave = async () => {
    if (!activePage || !selectedSlug) return
    try {
      setSaving(true)
      setSaveError(null)
      setSaveSuccess(false)

      const updated = await updateAdminPage(selectedSlug, {
        title: activePage.title,
        seo: activePage.seo,
        sections: activePage.sections,
        status: activePage.status,
      })

      // Invalidate frontend cache for this page and pages list
      await queryClient.invalidateQueries({ queryKey: ["page", selectedSlug] })
      await queryClient.invalidateQueries({ queryKey: ["pages"] })
      // A renamed page also renames its header link (synced server-side)
      await queryClient.invalidateQueries({ queryKey: ["settings"] })

      // Update state with saved document
      const sortedSections = [...(updated.sections || [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0),
      )
      const fresh: Page = {
        ...updated,
        sections: sortedSections,
      }
      setActivePage(fresh)
      setOriginalPage(JSON.parse(JSON.stringify(fresh)))
      setSaveSuccess(true)

      // Refresh pages list in background
      loadPagesList()

      setTimeout(() => setSaveSuccess(false), 4000)
    } catch (err) {
      console.error("Failed to save page:", err)
      setSaveError(err instanceof Error ? err.message : "Failed to save page")
    } finally {
      setSaving(false)
    }
  }

  // Publish / Draft toggle — persists immediately via PATCH status endpoint
  const handleStatusChange = async (status: "draft" | "published") => {
    if (!activePage || !selectedSlug || activePage.status === status) return
    try {
      setStatusSaving(true)
      setSaveError(null)
      setSaveSuccess(false)

      await setAdminPageStatus(selectedSlug, status)

      // Keep dirty-tracking in sync: status itself is no longer "unsaved"
      setActivePage({ ...activePage, status })
      if (originalPage) {
        setOriginalPage({ ...originalPage, status })
      }

      await queryClient.invalidateQueries({ queryKey: ["page", selectedSlug] })
      await queryClient.invalidateQueries({ queryKey: ["pages"] })
      // The public nav is filtered by publish state server-side
      await queryClient.invalidateQueries({ queryKey: ["settings"] })
      loadPagesList()
    } catch (err) {
      console.error("Failed to update page status:", err)
      setSaveError(
        err instanceof Error ? err.message : "Failed to update page status",
      )
    } finally {
      setStatusSaving(false)
    }
  }

  // Section operations
  const toggleSectionVisibility = (sectionId: string) => {
    if (!activePage) return
    setActivePage({
      ...activePage,
      sections: activePage.sections.map((s) =>
        s.id === sectionId ? { ...s, visible: !s.visible } : s,
      ),
    })
  }

  const moveSection = (index: number, direction: "up" | "down") => {
    if (!activePage) return
    const targetIndex = direction === "up" ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= activePage.sections.length) return

    // The page banner is fixed in the first position: it cannot leave it and
    // no other section can be moved above it.
    const heroPinned = activePage.sections[0]?.type === "pageHero"
    if (heroPinned && (index === 0 || targetIndex === 0)) return

    const newSections = [...activePage.sections]
    const temp = newSections[index]
    newSections[index] = newSections[targetIndex]
    newSections[targetIndex] = temp

    // Reassign order sequential values
    const ordered = newSections.map((s, idx) => ({ ...s, order: idx + 1 }))
    setActivePage({ ...activePage, sections: ordered })
  }

  const updateSectionProps = (sectionId: string, newProps: Record<string, unknown>) => {
    if (!activePage) return
    setActivePage({
      ...activePage,
      sections: activePage.sections.map((s) =>
        s.id === sectionId ? { ...s, props: newProps } : s,
      ),
    })
  }

  const toggleSectionAccordion = (sectionId: string) => {
    const next = new Set(expandedSectionIds)
    if (next.has(sectionId)) {
      next.delete(sectionId)
    } else {
      next.add(sectionId)
    }
    setExpandedSectionIds(next)
  }

  const expandAllSections = () => {
    if (!activePage) return
    setExpandedSectionIds(new Set(activePage.sections.map((s) => s.id)))
  }

  const collapseAllSections = () => {
    setExpandedSectionIds(new Set())
  }

  // Media picker helper
  const handleOpenMediaPicker = (cb: (img: SelectedImage) => void) => {
    mediaCallbackRef.current = cb
    setMediaPickerOpen(true)
  }

  const handleMediaSelected = (img: SelectedImage) => {
    if (mediaCallbackRef.current) {
      mediaCallbackRef.current(img)
      mediaCallbackRef.current = null
    }
    setMediaPickerOpen(false)
  }

  return (
    <div className="space-y-6 pb-20">
      {/* ── Breadcrumb & Global Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-5">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">
            Pages Editor
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage structure, section order, visibility, and content across all 8
            ReadyCube pages.
          </p>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* VIEW A: PAGES LIST TABLE                                               */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {!selectedSlug && (
        <div className="space-y-4">
          {/* Table Container */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-navy-900/60 shadow-xl backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-navy-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="px-5 py-3.5">Page Title</th>
                    <th className="px-5 py-3.5">URL Slug</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Last Updated</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loadingList ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-gold" />
                        <span className="mt-2 block text-xs">Loading pages...</span>
                      </td>
                    </tr>
                  ) : pages.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        No pages yet.
                      </td>
                    </tr>
                  ) : (
                    pages.map((page) => {
                      return (
                        <tr
                          key={page.slug}
                          className="hover:bg-white/[0.02] transition-colors group cursor-pointer"
                          onClick={() => selectPage(page.slug)}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2.5 font-medium text-white">
                              <FileText className="h-4 w-4 text-gold shrink-0" />
                              <span className="group-hover:text-gold transition-colors font-semibold">
                                {page.title}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 font-mono text-slate-300">
                            /{page.slug}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium ${
                                page.status === "published"
                                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                  : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  page.status === "published"
                                    ? "bg-emerald-400"
                                    : "bg-amber-400"
                                }`}
                              />
                              {page.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-slate-400">
                            {page.updatedAt
                              ? new Date(page.updatedAt).toLocaleDateString(undefined, {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "—"}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div
                              className="flex items-center justify-end gap-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <a
                                href={page.slug === "home" ? "/" : `/${page.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded p-1.5 text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                                title="Open live page"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                              <button
                                type="button"
                                onClick={() => selectPage(page.slug)}
                                className="inline-flex items-center gap-1 rounded bg-navy-800 border border-white/10 px-2.5 py-1 text-xs font-medium text-gold hover:bg-gold hover:text-navy transition-all"
                              >
                                <Edit2 className="h-3 w-3" />
                                Edit Sections
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* VIEW B: PAGE DETAIL & SECTIONS EDITOR                                  */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {selectedSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            onClick={handleBackToList}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />

          <div className="relative flex max-h-[92vh] w-full max-w-[90rem] flex-col overflow-hidden rounded-xl border border-stone-800 bg-stone-950 shadow-2xl">
            {/* ── Modal header: title + actions ── */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-stone-800 px-6 py-4">
              <div className="min-w-0">
                {activePage ? (
                  <>
                    <h2 className="truncate font-serif text-xl font-light text-stone-100">
                      {activePage.title}
                    </h2>
                    <p className="truncate text-xs text-stone-400">
                      /{activePage.slug === "home" ? "" : activePage.slug}
                    </p>
                  </>
                ) : (
                  <h2 className="font-serif text-xl font-light text-stone-100">
                    Edit Page
                  </h2>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isDirty && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                    Unsaved changes
                  </span>
                )}

                {activePage && (
                  <a
                    href={activePage.slug === "home" ? "/" : `/${activePage.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-navy-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-navy-700 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Live Page
                  </a>
                )}

                {isDirty && (
                  <button
                    type="button"
                    onClick={handleDiscard}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-navy-800 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-navy-700 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Discard
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !activePage}
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy shadow-lg shadow-gold/10 transition-all hover:bg-gold-light disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      Save Changes
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBackToList}
                  title="Close editor"
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {/* ── Live Preview (left) ── */}
              <div className="shrink-0 border-b border-stone-800 bg-white lg:w-[52%] lg:border-r lg:border-b-0">
                {activePage && !loadingPage ? (
                  <PagePreview
                    page={activePage}
                    className="h-full max-h-[45vh] rounded-none border-0 shadow-none lg:max-h-none"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center text-sm text-slate-400 lg:h-full">
                    <Loader2 className="h-6 w-6 animate-spin text-gold" />
                  </div>
                )}
              </div>

              {/* ── Editors (right) ── */}
              <div className="min-h-0 min-w-0 flex-1 space-y-6 overflow-y-auto p-6">
                {/* Notifications */}
                {saveSuccess && (
                  <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/15 p-3 text-xs text-emerald-300 animate-fadeIn">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Page saved successfully! Changes are live on the public site.</span>
                  </div>
                )}

                {saveError && (
                  <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/15 p-3 text-xs text-red-300">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                    <span>{saveError}</span>
                  </div>
                )}

                {loadingPage || !activePage ? (
              <div className="py-20 text-center text-slate-400">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-gold" />
                <span className="mt-3 block text-sm">Loading page sections...</span>
              </div>
            ) : (
              <>
              {/* Quick Page Settings Card */}
              <div className="rounded-xl border border-white/10 bg-navy-900/60 p-5 shadow-lg space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="block text-[0.6875rem] font-semibold uppercase tracking-wider text-slate-400">
                        Page Title
                      </span>
                      <input
                        type="text"
                        value={activePage.title}
                        onChange={(e) =>
                          setActivePage({ ...activePage, title: e.target.value })
                        }
                        className="mt-1 rounded-lg border border-white/10 bg-navy-950 px-3 py-1.5 text-sm font-semibold text-white focus:border-gold focus:outline-none min-w-[240px]"
                      />
                    </div>

                    <div>
                      <span className="block text-[0.6875rem] font-semibold uppercase tracking-wider text-slate-400">
                        Publish Status
                      </span>
                      <div className="mt-1 flex items-center rounded-lg border border-white/10 bg-navy-950 p-1">
                        <button
                          type="button"
                          disabled={statusSaving}
                          onClick={() => handleStatusChange("published")}
                          className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                            activePage.status === "published"
                              ? "bg-emerald-500/20 text-emerald-300 font-semibold"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {statusSaving &&
                          activePage.status !== "published" ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : null}
                          Published
                        </button>
                        <button
                          type="button"
                          disabled={statusSaving}
                          onClick={() => handleStatusChange("draft")}
                          className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                            activePage.status === "draft"
                              ? "bg-amber-500/20 text-amber-300 font-semibold"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {statusSaving && activePage.status !== "draft" ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : null}
                          Draft
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* What this page is for */}
              <div className="rounded-xl border border-gold/20 bg-gold/[0.05] px-4 py-3">
                <p className="text-xs font-semibold text-gold">
                  What this page is for
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {pageGuideFor(activePage.slug).purpose}
                </p>
              </div>

              {/* Sections Header Bar */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-lg font-semibold text-white">
                    Page Sections
                  </h2>
                  {isHomeEditor ? (
                    <span className="rounded-full bg-navy-800 border border-white/10 px-2.5 py-0.5 text-xs text-gold">
                      Hero photo strip only
                    </span>
                  ) : (
                    <>
                      <span className="rounded-full bg-navy-800 border border-white/10 px-2.5 py-0.5 text-xs text-gold">
                        {visibleSections} of {activePage.sections.length} visible
                      </span>
                      {visibleSections < activePage.sections.length && (
                        <span className="hidden text-[0.6875rem] text-slate-500 sm:inline">
                          — hidden sections are not shown on the live page
                        </span>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={expandAllSections}
                    className="text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Expand All
                  </button>
                  <span className="text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={collapseAllSections}
                    className="text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              {/* Home page: fixed content, only hero photos are editable */}
              {isHomeEditor && (
                <div className="rounded-xl border border-gold/20 bg-gold/[0.05] px-4 py-3">
                  <p className="text-xs font-semibold text-gold">
                    Only the homepage hero photo strip can be changed
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Add, remove or reorder the small hero photos below. The hero
                    background image, headline, tags and every other block on the home
                    page are fixed content and cannot be edited here.
                  </p>
                </div>
              )}

              {/* Sections List */}
              <div className="space-y-3">
                {sectionsToEdit.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 bg-navy-900/30 p-12 text-center text-slate-400">
                    <p className="text-sm font-medium text-slate-300">
                      Nothing to edit on this page yet
                    </p>
                    <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                      This page has no content blocks between its banner and footer, so
                      visitors currently see only your site header and footer.
                    </p>
                  </div>
                ) : (
                  sectionsToEdit.map((section: Section, index: number) => {
                    const isExpanded = expandedSectionIds.has(section.id)
                    const isVisible = section.visible !== false
                    const isPageHero = section.type === "pageHero"
                    const heroPinned = activePage.sections[0]?.type === "pageHero"

                    // The banner only exposes its heading, supporting text and photo;
                    // a text block's HTML content is surfaced as plain description text;
                    // on the home page only the hero photos remain editable.
                    const editableProps: Array<[string, unknown]> = Object.entries(
                      section.props || {},
                    )
                      .filter(
                        ([propKey]) =>
                          (!isHomeEditor || HOME_EDITABLE_PROPS.includes(propKey)) &&
                          (isPageHero
                            ? PAGE_HERO_EDITABLE_PROPS.includes(propKey)
                            : true) &&
                          // the photo-position buttons live inside the image box
                          !(section.type === "imageTextRow" && propKey === "imageSide"),
                      )
                      .map(([propKey, propVal]) =>
                        section.type === "richText" && propKey === "html"
                          ? (["description", htmlToDescription(propVal)] as [string, unknown])
                          : ([propKey, propVal] as [string, unknown]),
                      )

                    return (
                      <div
                        key={section.id}
                        className={`rounded-xl border transition-all ${
                          isVisible
                            ? "border-white/10 bg-navy-900/70"
                            : "border-white/5 bg-navy-950/40 opacity-75"
                        }`}
                      >
                        {/* Section Card Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                          {/* Left: Reorder buttons, order index, type badge, id badge */}
                          <div className="flex items-center gap-2">
                            {/* Reorder Buttons — banner pinned first, home page fixed */}
                            <div className="flex flex-col gap-0.5">
                              {isPageHero || isHomeEditor ? (
                                <span
                                  className="flex h-6 w-5 items-center justify-center text-slate-600"
                                  title={
                                    isHomeEditor
                                      ? "Home page blocks are fixed"
                                      : "Page banner always stays first"
                                  }
                                >
                                  <Lock className="h-3.5 w-3.5" />
                                </span>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    disabled={index === 0 || (heroPinned && index === 1)}
                                    onClick={() => moveSection(index, "up")}
                                    className="rounded p-0.5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-colors"
                                    title="Move up"
                                  >
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={index === sectionsToEdit.length - 1}
                                    onClick={() => moveSection(index, "down")}
                                    className="rounded p-0.5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-colors"
                                    title="Move down"
                                  >
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Section Number */}
                            <span className="flex h-6 w-6 items-center justify-center rounded bg-navy-950 border border-white/10 text-[0.6875rem] font-mono text-slate-400 font-bold">
                              {index + 1}
                            </span>

                            {/* Section Title */}
                            <span className="rounded bg-gold/15 border border-gold/30 px-2 py-0.5 text-xs font-semibold text-gold">
                              {guideFor(section.type).title}
                            </span>
                          </div>

                          {/* Right: Visibility Toggle & Expand Chevron */}
                          <div className="flex items-center gap-2">
                            {/* Visibility Toggle Button — hidden blocks are fixed on home */}
                            {!isHomeEditor && (
                              <button
                                type="button"
                                onClick={() => toggleSectionVisibility(section.id)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                                  isVisible
                                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                                    : "border-slate-700 bg-navy-950 text-slate-400 hover:text-white"
                                }`}
                                title={isVisible ? "Click to hide" : "Click to show"}
                              >
                                {isVisible ? (
                                  <>
                                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                                    <span>Visible</span>
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                                    <span>Hidden</span>
                                  </>
                                )}
                              </button>
                            )}

                            {/* Expand / Collapse Button */}
                            <button
                              type="button"
                              onClick={() => toggleSectionAccordion(section.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-navy-800/80 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-navy-700 hover:text-white transition-colors"
                            >
                              {isExpanded
                                ? "Collapse"
                                : isHomeEditor
                                  ? "Edit Photo Strip"
                                  : "Edit Props"}
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Plain-English description of what this block does */}
                        <p className="px-3.5 pb-3 -mt-1 text-[0.6875rem] leading-relaxed text-slate-500">
                          {isHomeEditor
                            ? "The homepage hero photo strip — the only part of the home page you can change."
                            : guideFor(section.type).blurb}
                        </p>

                        {/* Section Card Body (Polymorphic Props Editor) */}
                        {isExpanded && (
                          <div className="border-t border-white/10 bg-navy-950/70 p-4 space-y-4 rounded-b-xl animate-fadeIn">
                            <div className="pb-2 border-b border-white/5 space-y-1">
                              <p className="text-xs font-semibold text-white">
                                {guideFor(section.type).title}
                              </p>
                              <p className="text-[0.6875rem] leading-relaxed text-slate-400">
                                {isVisible
                                  ? "Fill in the fields below — your changes go live only after you press Save Changes."
                                  : "This section is hidden, so visitors will not see it on the live page. Fill in the fields below, then save."}
                              </p>
                            </div>

                            {/* Props Grid / Fields */}
                            <div className="space-y-3">
                              {editableProps.map(([propKey, propVal]) => (
                                <FieldEditor
                                  key={propKey}
                                  propKey={propKey}
                                  value={propVal}
                                  onChange={(newVal) => {
                                    const nextProps: Record<string, unknown> = {
                                      ...section.props,
                                    }
                                    if (
                                      section.type === "richText" &&
                                      propKey === "description"
                                    ) {
                                      nextProps.html = descriptionToHtml(newVal)
                                    } else {
                                      nextProps[propKey] = newVal
                                    }
                                    updateSectionProps(section.id, nextProps)
                                  }}
                                  onPickImage={handleOpenMediaPicker}
                                  imageSide={
                                    typeof section.props.imageSide === "string"
                                      ? section.props.imageSide
                                      : undefined
                                  }
                                  onImageSideChange={(side) =>
                                    updateSectionProps(section.id, {
                                      ...section.props,
                                      imageSide: side,
                                    })
                                  }
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>

              {/* Floating Bottom Save Bar when dirty */}
              {isDirty && (
                <div className="sticky bottom-6 z-20 flex items-center justify-between rounded-xl border border-amber-500/30 bg-navy-950/95 p-4 shadow-2xl backdrop-blur-md animate-fadeIn">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        You have unsaved changes on this page
                      </p>
                      <p className="text-[0.6875rem] text-slate-400">
                        Changes are pending and not yet published to the live website.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDiscard}
                      disabled={saving}
                      className="rounded-lg border border-white/10 bg-navy-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-navy-700 hover:text-white transition-colors"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy shadow-lg shadow-gold/15 hover:bg-gold-light disabled:opacity-50 transition-all"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          Save & Publish
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
              </>
            )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Unsaved Changes Warning Modal ── */}
      {confirmLeaveSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl border border-amber-500/30 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Unsaved Changes</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              You have modified sections or metadata on this page without saving. If you
              leave now, your unsaved changes will be discarded.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLeaveSlug(null)}
                className="rounded-lg border border-white/10 bg-navy-800 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-navy-700 hover:text-white transition-colors"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={confirmLeave}
                className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-500 transition-colors"
              >
                Discard Changes & Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Reusable MediaPicker Modal ── */}
      <MediaPicker
        isOpen={mediaPickerOpen}
        onClose={() => {
          setMediaPickerOpen(false)
          mediaCallbackRef.current = null
        }}
        onSelect={handleMediaSelected}
        pageContext={selectedSlug || "pages"}
      />
    </div>
  )
}

export default AdminPages
