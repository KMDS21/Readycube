import { useEffect } from "react"
import { useSiteSettings } from "@/hooks/useSiteSettings"

interface SeoProps {
  title?: string
  description?: string
  ogImage?: string
}

function upsertMeta(
  attr: "name" | "property",
  key: string,
  content: string,
): void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  )
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

/**
 * Per-page title/description/OG tags (replaces react-helmet-async, which
 * does not support React 19). Uses seoDefaults from SiteSettings.
 */
export function Seo({ title, description, ogImage }: SeoProps): null {
  const { data: settings } = useSiteSettings()

  useEffect(() => {
    const defaults = settings?.seoDefaults
    const brandPrefix = settings?.brand.name ?? "Ready Cube LLC"

    let pageName = title?.trim() ?? ""
    // Strip redundant brand name if present
    if (pageName.startsWith(`${brandPrefix} | `)) {
      pageName = pageName.replace(`${brandPrefix} | `, "")
    } else if (pageName.endsWith(` | ${brandPrefix}`)) {
      pageName = pageName.replace(` | ${brandPrefix}`, "")
    } else if (pageName.toLowerCase().startsWith("ready cube llc | ")) {
      pageName = pageName.slice(17)
    }

    const fullTitle = pageName ? `${brandPrefix} | ${pageName}` : `${brandPrefix} | Home`
    document.title = fullTitle

    // Update favicon
    const favicon = settings?.brand.faviconUrl ?? "/images/brand/single-logo-color.webp"
    let linkEl = document.head.querySelector<HTMLLinkElement>("link[rel~='icon']")
    if (!linkEl) {
      linkEl = document.createElement("link")
      linkEl.rel = "icon"
      document.head.appendChild(linkEl)
    }
    linkEl.href = favicon

    const desc = description ?? defaults?.description
    if (desc) upsertMeta("name", "description", desc)

    const image = ogImage ?? defaults?.ogImage
    if (image) {
      upsertMeta("property", "og:title", fullTitle)
      upsertMeta("property", "og:description", desc ?? "")
      upsertMeta("property", "og:image", image)
      upsertMeta("name", "twitter:card", "summary_large_image")
    }
  }, [title, description, ogImage, settings])

  return null
}
