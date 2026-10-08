import fs from "node:fs"
import path from "node:path"

/**
 * Single source of truth for where site imagery lives on disk.
 *
 * Every image — the seeded content and anything an admin uploads — sits flat in
 * `<media>/uploads/` and is served by Express at `/images/uploads/<file>`.
 * The seed and the admin controller share these helpers so the url on a Media
 * document and the file on disk can never drift apart.
 */

const MEDIA_SUBDIR = "uploads"

/** Root of the media tree (`backend/media`). */
export function getMediaBaseDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "backend/media"),
    path.resolve(process.cwd(), "media"),
    path.resolve(__dirname, "../../media"),
  ]
  return candidates.find((d) => fs.existsSync(d)) || candidates[0]
}

/** The one flat folder that holds every image file. */
export function getMediaUploadDir(): string {
  return path.join(getMediaBaseDir(), MEDIA_SUBDIR)
}

/** `cover-1.webp` → `/images/uploads/cover-1.webp` */
export function toMediaUrl(fileName: string): string {
  return `/images/${MEDIA_SUBDIR}/${fileName}`
}

/** `/images/uploads/cover-1.webp` → `cover-1.webp` (null for anything else). */
export function toMediaFileName(url: string): string | null {
  const prefix = `/images/${MEDIA_SUBDIR}/`
  if (!url.startsWith(prefix)) return null
  const name = url.slice(prefix.length)
  if (!name || name.includes("/") || name.includes("\\") || name.includes("..")) return null
  return name
}

/**
 * Absolute disk path for a media url, or null when the url is not one of ours
 * (including any attempt to walk out of the uploads folder).
 */
export function resolveMediaPath(url: string): string | null {
  const name = toMediaFileName(url)
  if (!name) return null

  const root = path.resolve(getMediaUploadDir())
  const abs = path.resolve(root, name)
  return abs === root || abs.startsWith(root + path.sep) ? abs : null
}

/** Absolute disk path for a file name inside the uploads folder. */
export function mediaFilePath(fileName: string): string {
  return path.join(getMediaUploadDir(), fileName)
}
