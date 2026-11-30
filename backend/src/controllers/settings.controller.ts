import type { Request, Response } from "express"
import { SiteSettings, SETTINGS_KEY } from "../models/settings.model.js"
import { Page } from "../models/page.model.js"
import { ApiError } from "../utils/apiError.js"
import { stripIds } from "../utils/plain.js"

type NavItem = { label?: string; path?: string; visible?: boolean; order?: number }

/**
 * Maps a nav path to the page slug it resolves to: "/" -> "home",
 * "/services" -> "services". Returns null for links that are not internal
 * routes (absolute urls, hash/anchor links, empty paths).
 */
function pageSlugForPath(path: string): string | null {
  const clean = path.split(/[?#]/)[0].trim()
  if (!clean.startsWith("/") || clean.startsWith("//")) return null
  const slug = clean.slice(1)
  return slug === "" ? "home" : slug
}

/**
 * Drops nav items whose target page exists but is still a draft, so the
 * header only advertises published pages. Items with no matching page
 * document (external links, routes without a CMS page) are kept as-is.
 */
async function filterNavByPublishState(items: NavItem[]): Promise<NavItem[]> {
  const slugs = [
    ...new Set(
      items
        .map((item) => pageSlugForPath(String(item.path ?? "")))
        .filter((slug): slug is string => slug !== null),
    ),
  ]
  if (slugs.length === 0) return items

  const pages = await Page.find({ slug: { $in: slugs } }, { slug: 1, status: 1 }).lean()
  const statusBySlug = new Map(pages.map((p) => [p.slug, p.status]))

  return items.filter((item) => {
    const slug = pageSlugForPath(String(item.path ?? ""))
    if (slug === null) return true
    const status = statusBySlug.get(slug)
    return status === undefined || status === "published"
  })
}

export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  const settings = await SiteSettings.findOne({ key: SETTINGS_KEY }).lean()
  if (!settings) {
    throw ApiError.notFound("Site settings not found")
  }
  const plain = stripIds<Record<string, unknown>>(settings)
  delete plain.key

  const nav = plain.nav as { items?: NavItem[]; cta?: unknown } | undefined
  if (nav && Array.isArray(nav.items) && nav.items.length > 0) {
    nav.items = await filterNavByPublishState(nav.items)
  }

  res.json(plain)
}
