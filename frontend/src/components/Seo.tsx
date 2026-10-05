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
    const fullTitle = !title
      ? settings?.brand.name
      : defaults?.titleTemplate?.includes("%s")
        ? defaults.titleTemplate.replace("%s", title)
        : `${title} | ${settings?.brand.name ?? "Ready Cube"}`
    document.title = fullTitle ?? "Ready Cube LLC"

    const desc = description ?? defaults?.description
    if (desc) upsertMeta("name", "description", desc)

    const image = ogImage ?? defaults?.ogImage
    if (image) {
      upsertMeta("property", "og:title", document.title)
      upsertMeta("property", "og:description", desc ?? "")
      upsertMeta("property", "og:image", image)
      upsertMeta("name", "twitter:card", "summary_large_image")
    }
  }, [title, description, ogImage, settings])

  return null
}
