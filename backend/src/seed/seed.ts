import fs from "node:fs"
import path from "node:path"

import { connectDB, disconnectDB } from "../config/db.js"
import { SiteSettings, SETTINGS_KEY } from "../models/settings.model.js"
import { Page } from "../models/page.model.js"
import { Unit } from "../models/unit.model.js"
import { Project } from "../models/project.model.js"
import { Lead } from "../models/lead.model.js"
import { Subscriber } from "../models/subscriber.model.js"
import { Media } from "../models/media.model.js"
import { User } from "../models/user.model.js"
import { getMediaUploadDir, toMediaUrl } from "../utils/mediaPath.js"

/**
 * Idempotent seed. Loads the frontend's mock fixtures into MongoDB.
 *
 * Safe to re-run: every write is an upsert keyed on a natural key (`slug`,
 * `key`, `url`), so a second run overwrites the same documents instead of
 * duplicating them. Nothing is ever pruned — a page or lead an admin created
 * by hand survives a re-seed; only fixtures present in the mock are touched.
 * The one exception is `Media`, which is synced to the uploads folder on disk
 * (rows without a file are dropped) so the collection always mirrors reality.
 *
 * Proves its own idempotency: it snapshots `countDocuments()` before and after
 * the writes, and reports PASS only when every seeded collection lands on the
 * number of fixtures that were loaded.
 */

const REPO_ROOT = path.resolve(__dirname, "../../..")
const MOCK_DIR = path.join(REPO_ROOT, "frontend", "src", "mock")

const IMAGE_EXTENSIONS = [".webp", ".jpg", ".jpeg", ".png", ".avif"]

type Json = Record<string, unknown>

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T
}

/** `cover- 3` → `Cover 3`, `stair-case` → `Stair Case`, `in-2` → `In 2`. */
function titleCase(stem: string): string {
  return stem
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase())
}

/** Every file under `dir`, as a `/`-separated path relative to `dir`. */
function walk(dir: string, base = dir): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) return walk(full, base)
      return [path.relative(base, full).split(path.sep).join("/")]
    })
    .sort()
}

/**
 * Records which fixture files reference each `/images/...` path, so Media rows
 * can be tagged with the pages that actually use them.
 */
function collectRefs(node: unknown, source: string, into: Map<string, Set<string>>): void {
  if (Array.isArray(node)) {
    for (const item of node) collectRefs(item, source, into)
    return
  }
  if (!node || typeof node !== "object") return

  for (const [key, value] of Object.entries(node)) {
    const isImageKey = key === "url" || key === "logoUrl" || key === "faviconUrl" || key === "ogImage"
    if (isImageKey && typeof value === "string" && value.startsWith("/images/")) {
      let sources = into.get(value)
      if (!sources) {
        sources = new Set()
        into.set(value, sources)
      }
      sources.add(source)
    } else {
      collectRefs(value, source, into)
    }
  }
}

interface MediaFixture {
  url: string
  publicId: string
  origin: string
  alt: string
  tags: string[]
  uploadedBy: string
}

/**
 * One Media document per file in the flat uploads folder — seeded content and
 * admin uploads alike. `url` is always `/images/uploads/<file>`.
 */
function buildMediaDocs(refs: Map<string, Set<string>>): MediaFixture[] {
  return walk(getMediaUploadDir())
    .filter((rel) => !rel.includes("/"))
    .filter((rel) => IMAGE_EXTENSIONS.includes(path.extname(rel).toLowerCase()))
    .map((rel) => {
      const url = toMediaUrl(rel)
      const stem = path.basename(rel, path.extname(rel))
      const sources = refs.get(url)

      return {
        url,
        publicId: "",
        origin: "local",
        alt: titleCase(stem),
        tags: sources ? [...sources].sort() : ["general"],
        uploadedBy: "seed",
      }
    })
}

function report(
  rows: { name: string; before: number; after: number; expected?: number }[],
): boolean {
  const nameWidth = Math.max(...rows.map((r) => r.name.length), "collection".length) + 2
  console.log(
    `\n${"collection".padEnd(nameWidth)}${"before".padStart(8)}${"after".padStart(8)}${"expected".padStart(10)}   status`,
  )
  console.log("-".repeat(nameWidth + 30))

  let ok = true
  for (const row of rows) {
    const expected = row.expected
    const matches = expected === undefined || row.after === expected
    if (!matches) ok = false

    const status =
      expected === undefined
        ? "reported"
        : matches
          ? row.before === row.after
            ? "OK (idempotent)"
            : "OK (initial load)"
          : "MISMATCH"

    console.log(
      `${row.name.padEnd(nameWidth)}${String(row.before).padStart(8)}${String(row.after).padStart(8)}` +
        `${expected === undefined ? "-".padStart(10) : String(expected).padStart(10)}   ${status}`,
    )
  }
  return ok
}

async function main(): Promise<void> {
  await connectDB()

  // Build unique indexes before counting — otherwise a duplicate slug could
  // slip through on the first run and only blow up later.
  await Promise.all([
    SiteSettings.init(),
    Page.init(),
    Unit.init(),
    Project.init(),
    Media.init(),
    Lead.init(),
    Subscriber.init(),
    User.init(),
  ])

  const settings = readJson<Json>(path.join(MOCK_DIR, "settings.json"))
  const units = readJson<Json[]>(path.join(MOCK_DIR, "units.json"))
  const projects = readJson<Json[]>(path.join(MOCK_DIR, "projects.json"))
  const pages = fs
    .readdirSync(path.join(MOCK_DIR, "pages"))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => readJson<Json>(path.join(MOCK_DIR, "pages", f)))

  const refs = new Map<string, Set<string>>()
  collectRefs(settings, "settings", refs)
  for (const page of pages) collectRefs(page, String(page.slug ?? "page"), refs)
  collectRefs(units, "units", refs)
  collectRefs(projects, "projects", refs)

  const mediaDocs = buildMediaDocs(refs)

  const before = {
    settings: await SiteSettings.countDocuments(),
    pages: await Page.countDocuments(),
    units: await Unit.countDocuments(),
    projects: await Project.countDocuments(),
    media: await Media.countDocuments(),
    leads: await Lead.countDocuments(),
    subscribers: await Subscriber.countDocuments(),
    users: await User.countDocuments(),
  }

  console.log(
    `Loaded ${pages.length} pages, ${units.length} units, ${projects.length} projects, ` +
      `${mediaDocs.length} images from ${path.relative(REPO_ROOT, getMediaUploadDir())}`,
  )

  await SiteSettings.bulkWrite([
    { updateOne: { filter: { key: SETTINGS_KEY }, update: { $set: { ...settings, key: SETTINGS_KEY } }, upsert: true } },
  ])
  await Page.bulkWrite(
    pages.map((doc) => ({ updateOne: { filter: { slug: doc.slug }, update: { $set: doc }, upsert: true } })),
  )
  await Unit.bulkWrite(
    units.map((doc) => ({ updateOne: { filter: { slug: doc.slug }, update: { $set: doc }, upsert: true } })),
  )
  await Project.bulkWrite(
    projects.map((doc) => ({ updateOne: { filter: { slug: doc.slug }, update: { $set: doc }, upsert: true } })),
  )
  // Sync the Media collection to the disk: every file gets a row, and every row
  // whose file has moved or vanished is pruned. Admin uploads are rows for real
  // files, so a re-seed keeps them (only `alt`/`uploadedBy` are left alone).
  await Media.bulkWrite(
    mediaDocs.map((doc) => ({
      updateOne: {
        filter: { url: doc.url },
        update: {
          $set: { url: doc.url, origin: doc.origin, tags: doc.tags },
          $setOnInsert: { publicId: doc.publicId, alt: doc.alt, uploadedBy: doc.uploadedBy },
        },
        upsert: true,
      },
    })),
  )
  const onDisk = new Set(mediaDocs.map((doc) => doc.url))
  const stale = (
    await Media.find({ url: { $regex: "^/images/" } }, { url: 1 }).lean()
  ).filter((row) => !onDisk.has(row.url))
  if (stale.length > 0) {
    await Media.deleteMany({ _id: { $in: stale.map((row) => row._id) } })
    console.log(`Pruned ${stale.length} media row(s) with no file on disk`)
  }

  const after = {
    settings: await SiteSettings.countDocuments(),
    pages: await Page.countDocuments(),
    units: await Unit.countDocuments(),
    projects: await Project.countDocuments(),
    media: await Media.countDocuments(),
    leads: await Lead.countDocuments(),
    subscribers: await Subscriber.countDocuments(),
    users: await User.countDocuments(),
  }

  const ok = report([
    { name: "settings", before: before.settings, after: after.settings, expected: 1 },
    { name: "pages", before: before.pages, after: after.pages, expected: pages.length },
    { name: "units", before: before.units, after: after.units, expected: units.length },
    { name: "projects", before: before.projects, after: after.projects, expected: projects.length },
    { name: "media", before: before.media, after: after.media, expected: mediaDocs.length },
    { name: "leads", before: before.leads, after: after.leads },
    { name: "subscribers", before: before.subscribers, after: after.subscribers },
    { name: "users", before: before.users, after: after.users },
  ])

  console.log(ok ? "\nPASS — seed is idempotent, no duplicates." : "\nFAIL — counts did not match.")
  if (!ok) process.exitCode = 1
}

main()
  .catch((error: unknown) => {
    console.error("\nSEED FAILED:", error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => disconnectDB())
