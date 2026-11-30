import { randomUUID } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import type { Request, Response } from "express"
import { SiteSettings, SETTINGS_KEY } from "../models/settings.model.js"
import { Page } from "../models/page.model.js"
import { Unit } from "../models/unit.model.js"
import { Project } from "../models/project.model.js"
import { Lead } from "../models/lead.model.js"
import { Subscriber } from "../models/subscriber.model.js"
import { Media } from "../models/media.model.js"
import { ApiError } from "../utils/apiError.js"
import { stripIds } from "../utils/plain.js"
import { detectImageType } from "../utils/fileSignature.js"
import {
  getMediaBaseDir,
  getMediaUploadDir,
  mediaFilePath,
  resolveMediaPath,
  toMediaUrl,
} from "../utils/mediaPath.js"
import { limits } from "../config/limits.js"

// ── Settings ─────────────────────────────────────────────────────────────────

export async function getAdminSettings(_req: Request, res: Response): Promise<void> {
  const settings = await SiteSettings.findOne({ key: SETTINGS_KEY }).lean()
  if (!settings) throw ApiError.notFound("Site settings not found")
  res.json(stripIds(settings))
}

export async function updateAdminSettings(req: Request, res: Response): Promise<void> {
  const settings = await SiteSettings.findOneAndUpdate(
    { key: SETTINGS_KEY },
    { $set: req.body },
    { new: true, upsert: true }
  ).lean()
  res.json(stripIds(settings))
}

// ── Pages ────────────────────────────────────────────────────────────────────

export async function listAdminPages(_req: Request, res: Response): Promise<void> {
  const pages = await Page.find({}, { slug: 1, title: 1, status: 1, updatedAt: 1, sections: 1 })
    .sort({ slug: 1 })
    .lean()
  res.json(stripIds(pages))
}

export async function getAdminPage(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug)
  const page = await Page.findOne({ slug }).lean()
  if (!page) throw ApiError.notFound(`Page not found: ${slug}`)
  res.json(stripIds(page))
}

export async function updateAdminPage(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug)
  const page = await Page.findOneAndUpdate(
    { slug },
    { $set: { ...req.body, updatedAt: new Date() } },
    { new: true }
  ).lean()
  if (!page) throw ApiError.notFound(`Page not found: ${slug}`)

  // The header link name follows the page title for pages that are in the nav.
  const title = typeof req.body.title === "string" ? req.body.title.trim() : ""
  if (title) {
    const navPath = slug === "home" ? "/" : `/${slug}`
    await SiteSettings.updateOne(
      { key: SETTINGS_KEY, "nav.items.path": navPath },
      { $set: { "nav.items.$.label": title } }
    )
  }

  res.json(stripIds(page))
}

export async function setAdminPageStatus(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug)
  const { status } = req.body as { status: "draft" | "published" }
  const page = await Page.findOneAndUpdate(
    { slug },
    { $set: { status, updatedAt: new Date() } },
    { new: true }
  ).lean()
  if (!page) throw ApiError.notFound(`Page not found: ${slug}`)
  res.json(stripIds(page))
}

import { Types } from "mongoose"

function toAdminDoc<T extends Record<string, unknown>>(doc: unknown): T {
  const stripped = (stripIds(doc) ?? {}) as Record<string, unknown>
  if (doc && typeof doc === "object" && "_id" in doc && doc._id) {
    stripped._id = String(doc._id)
    stripped.id = String(doc._id)
  }
  return stripped as T
}

// ── Units ────────────────────────────────────────────────────────────────────

export async function listAdminUnits(_req: Request, res: Response): Promise<void> {
  const units = await Unit.find().sort({ order: 1 }).lean()
  res.json(units.map((u) => toAdminDoc(u)))
}

export async function createAdminUnit(req: Request, res: Response): Promise<void> {
  const existing = await Unit.findOne({ slug: req.body.slug })
  if (existing) throw ApiError.conflict(`Unit with slug "${req.body.slug}" already exists`)
  const unit = await Unit.create(req.body)
  res.status(201).json(toAdminDoc(unit.toObject()))
}

export async function updateAdminUnit(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  const filter = Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
  const unit = await Unit.findOneAndUpdate(filter, { $set: req.body }, { new: true }).lean()
  if (!unit) throw ApiError.notFound("Unit not found")
  res.json(toAdminDoc(unit))
}

export async function deleteAdminUnit(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  const filter = Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
  const unit = await Unit.findOneAndDelete(filter)
  if (!unit) throw ApiError.notFound("Unit not found")
  res.json({ ok: true })
}

// ── Projects ─────────────────────────────────────────────────────────────────

export async function listAdminProjects(_req: Request, res: Response): Promise<void> {
  const projects = await Project.find().sort({ order: 1 }).lean()
  res.json(projects.map((p) => toAdminDoc(p)))
}

export async function createAdminProject(req: Request, res: Response): Promise<void> {
  const existing = await Project.findOne({ slug: req.body.slug })
  if (existing) throw ApiError.conflict(`Project with slug "${req.body.slug}" already exists`)
  const project = await Project.create(req.body)
  res.status(201).json(toAdminDoc(project.toObject()))
}

export async function updateAdminProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  const filter = Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
  const project = await Project.findOneAndUpdate(filter, { $set: req.body }, { new: true }).lean()
  if (!project) throw ApiError.notFound("Project not found")
  res.json(toAdminDoc(project))
}

export async function deleteAdminProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  const filter = Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
  const project = await Project.findOneAndDelete(filter)
  if (!project) throw ApiError.notFound("Project not found")
  res.json({ ok: true })
}

// ── Leads ────────────────────────────────────────────────────────────────────

export async function listAdminLeads(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
  const status = req.query.status as string | undefined

  const filter: Record<string, unknown> = {}
  if (status && ["new", "contacted", "closed"].includes(status)) {
    filter.status = status
  }

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Lead.countDocuments(filter),
  ])

  res.json({
    data: leads.map((l) => toAdminDoc(l)),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}

export async function getAdminLeadsStats(_req: Request, res: Response): Promise<void> {
  const newCount = await Lead.countDocuments({ status: "new" })
  res.json({ newCount })
}

export async function updateAdminLead(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid identifier")
  const lead = await Lead.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean()
  if (!lead) throw ApiError.notFound("Lead not found")
  res.json(toAdminDoc(lead))
}

export async function deleteAdminLead(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid identifier")
  const lead = await Lead.findByIdAndDelete(id)
  if (!lead) throw ApiError.notFound("Lead not found")
  res.json({ ok: true })
}

// ── Subscribers ──────────────────────────────────────────────────────────────

export async function listAdminSubscribers(_req: Request, res: Response): Promise<void> {
  const subscribers = await Subscriber.find().sort({ createdAt: -1 }).lean()
  res.json(subscribers.map((s) => toAdminDoc(s)))
}

// ── Media ────────────────────────────────────────────────────────────────────

export async function listAdminMedia(_req: Request, res: Response): Promise<void> {
  const media = await Media.find().sort({ createdAt: -1 }).lean()
  res.json(media.map((m) => toAdminDoc(m)))
}

export async function uploadAdminMedia(req: Request, res: Response): Promise<void> {
  const file = req.file
  if (!file) throw ApiError.badRequest("No image file provided")

  const detected = detectImageType(file.buffer)
  if (!detected) {
    throw ApiError.badRequest("Invalid image file format. Only JPEG, PNG, and WebP are allowed.")
  }

  const page = String(req.body.page || "general").replace(/[^a-z0-9_-]/gi, "").toLowerCase()
  // Tags chosen in the upload dialog, sent as a comma-separated list.
  const chosenTags = String(req.body.tags || "")
    .split(",")
    .map((t) => t.trim().replace(/[\n\r,]/g, " ").slice(0, 40))
    .filter(Boolean)
    .slice(0, 8)
  const fileName = `${randomUUID()}${detected.ext}`
  const filePath = mediaFilePath(fileName)

  fs.mkdirSync(getMediaUploadDir(), { recursive: true })

  // Invariant: the file is written first, then the row. If the row fails the
  // file is removed again so disk and database never disagree.
  fs.writeFileSync(filePath, file.buffer)

  let doc
  try {
    doc = await Media.create({
      url: toMediaUrl(fileName),
      publicId: "",
      origin: "local",
      alt: String(req.body.alt || path.basename(file.originalname, path.extname(file.originalname))),
      tags: chosenTags.length > 0 ? [...chosenTags, "upload"] : [page, "upload"],
      uploadedBy: req.user?.id || "admin",
    })
  } catch (error) {
    fs.rmSync(filePath, { force: true })
    throw error
  }

  res.status(201).json(toAdminDoc(doc.toObject()))
}

export async function deleteAdminMedia(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id)
  if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid identifier")
  // Invariant: the row is removed first, then the file it pointed at.
  const doc = await Media.findByIdAndDelete(id)
  if (!doc) throw ApiError.notFound("Media record not found")

  const filePath = resolveMediaPath(doc.url)
  if (filePath) {
    try {
      fs.rmSync(filePath, { force: true })
    } catch {
      // Disk cleanup failure is non-fatal to the API response
    }
  }

  res.json({ ok: true })
}

// ── Storage ──────────────────────────────────────────────────────────────────

interface FolderUsage {
  name: string
  usedBytes: number
  fileCount: number
}

async function measureDir(dir: string): Promise<FolderUsage> {
  let usedBytes = 0
  let fileCount = 0

  let entries: import("node:fs").Dirent[]
  try {
    entries = await fs.promises.readdir(dir, { withFileTypes: true })
  } catch {
    return { name: path.basename(dir), usedBytes, fileCount }
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const sub = await measureDir(fullPath)
      usedBytes += sub.usedBytes
      fileCount += sub.fileCount
      continue
    }
    if (!entry.isFile()) continue
    try {
      const stat = await fs.promises.stat(fullPath)
      usedBytes += stat.size
      fileCount += 1
    } catch {
      // File vanished mid-walk; ignore
    }
  }

  return { name: path.basename(dir), usedBytes, fileCount }
}

/**
 * Disk usage of the site-image tree against the server's storage budget.
 */
async function computeStorage(): Promise<{
  usedBytes: number
  limitBytes: number
  percent: number
  fileCount: number
  folders: FolderUsage[]
}> {
  const baseMediaDir = getMediaBaseDir()
  const total = await measureDir(baseMediaDir)

  let entries: import("node:fs").Dirent[]
  try {
    entries = await fs.promises.readdir(baseMediaDir, { withFileTypes: true })
  } catch {
    entries = []
  }

  const folders: FolderUsage[] = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    folders.push(await measureDir(path.join(baseMediaDir, entry.name)))
  }
  folders.sort((a, b) => b.usedBytes - a.usedBytes)

  const limitBytes = limits.storageMaxBytes
  const percent =
    limitBytes > 0 ? Math.min(100, Math.round((total.usedBytes / limitBytes) * 1000) / 10) : 0

  return {
    usedBytes: total.usedBytes,
    limitBytes,
    percent,
    fileCount: total.fileCount,
    folders,
  }
}

/**
 * Powers the capacity bar on the admin dashboard.
 */
export async function getAdminStorage(_req: Request, res: Response): Promise<void> {
  res.json(await computeStorage())
}

// ── Dashboard ────────────────────────────────────────────────────────────────

/**
 * Single aggregated read for the admin dashboard: card counts plus storage.
 * Replaces the four/five separate list endpoints the dashboard used to call,
 * so the page costs one HTTP round trip instead of several.
 */
export async function getAdminDashboard(_req: Request, res: Response): Promise<void> {
  const [newLeads, totalUnits, totalProjects, totalPages, storage] = await Promise.all([
    Lead.countDocuments({ status: "new" }),
    Unit.countDocuments(),
    Project.countDocuments(),
    Page.countDocuments(),
    computeStorage(),
  ])

  res.json({
    newLeads,
    totalUnits,
    totalProjects,
    totalPages,
    storage,
  })
}
