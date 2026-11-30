/**
 * Admin API Client for ReadyCube Tier 2 backend.
 *
 * All state-changing requests (POST, PUT, PATCH, DELETE) automatically send
 * `X-Requested-With: XMLHttpRequest` and `X-ReadyCube-Admin: 1` for CSRF protection.
 * Cookies (`credentials: "include"`) are sent with every call for session auth.
 */

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api"

export class AdminApiError extends Error {
  status: number
  code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = "AdminApiError"
    this.status = status
    this.code = code
  }
}

import type { Page, Project, Unit } from "@/types"

// Session expired event dispatched when any admin call hits a 401
export const AUTH_EXPIRED_EVENT = "readycube:auth:expired"

export async function adminFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  fetchOpts: { suppressAuthEvent?: boolean } = {},
): Promise<T> {
  const method = (options.method || "GET").toUpperCase()
  const headers = new Headers(options.headers || {})

  // Include CSRF headers on mutations
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers.set("X-Requested-With", "XMLHttpRequest")
    headers.set("X-ReadyCube-Admin", "1")
  }

  // Set Content-Type to JSON if not FormData
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  })

  if (res.status === 401) {
    let errMsg = "Session expired or unauthorized"
    try {
      const errJson = await res.json()
      if (errJson?.message) errMsg = errJson.message
    } catch {
      // Non-JSON 401 body — keep the generic message
    }
    // A wrong password on /auth/login is a form error, not a dead session.
    const isLoginAttempt = endpoint === "/auth/login"
    if (!fetchOpts.suppressAuthEvent && !isLoginAttempt) {
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
    }
    throw new AdminApiError(401, errMsg)
  }

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`
    let errCode: string | undefined
    try {
      const errJson = await res.json()
      if (errJson.message) errMsg = errJson.message
      if (errJson.code) errCode = errJson.code
    } catch {
      // Non-JSON error
    }
    throw new AdminApiError(res.status, errMsg, errCode)
  }

  return (await res.json()) as T
}

// ── Auth Types & Methods ──────────────────────────────────────────────────────

export interface AdminUser {
  id: string
  email: string
  role: "admin" | "editor"
  name?: string
}

export async function loginAdmin(credentials: {
  email: string
  password: string
}): Promise<{ ok: boolean; user: AdminUser }> {
  return adminFetch<{ ok: boolean; user: AdminUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })
}

export async function logoutAdmin(): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>("/auth/logout", {
    method: "POST",
  })
}

export async function getAdminMe(opts?: {
  suppressAuthEvent?: boolean
}): Promise<{ ok: boolean; user: AdminUser }> {
  return adminFetch<{ ok: boolean; user: AdminUser }>(
    "/auth/me",
    {},
    { suppressAuthEvent: opts?.suppressAuthEvent },
  )
}

// ── Leads Types & Methods (8b) ───────────────────────────────────────────────

export interface AdminLead {
  _id: string
  id: string
  name: string
  email: string
  phone?: string
  projectType?: string
  location?: string
  budget?: string
  timeline?: string
  message?: string
  source?: string
  status: "new" | "contacted" | "closed"
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface LeadStats {
  newCount: number
}

export interface PagedLeads {
  data: AdminLead[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export async function getAdminLeadsStats(): Promise<LeadStats> {
  return adminFetch<LeadStats>("/admin/leads/stats")
}

export async function getAdminLeads(
  page = 1,
  limit = 20,
  status?: string,
): Promise<PagedLeads> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  if (status && status !== "all") {
    params.set("status", status)
  }
  return adminFetch<PagedLeads>(`/admin/leads?${params.toString()}`)
}

export async function updateAdminLead(
  id: string,
  data: { status?: "new" | "contacted" | "closed"; notes?: string },
): Promise<AdminLead> {
  return adminFetch<AdminLead>(`/admin/leads/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}

export async function deleteAdminLead(id: string): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/admin/leads/${id}`, {
    method: "DELETE",
  })
}

// ── Settings Types & Methods ─────────────────────────────────────────────────

export async function getAdminSettings(): Promise<Record<string, unknown>> {
  return adminFetch<Record<string, unknown>>("/admin/settings")
}

export async function updateAdminSettings(
  data: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  return adminFetch<Record<string, unknown>>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

// ── Pages Types & Methods ────────────────────────────────────────────────────

export interface AdminPageListItem {
  slug: string
  title: string
  status: "draft" | "published"
  updatedAt?: string
  sections?: Array<{ id: string; type: string; visible?: boolean; order?: number }>
}

export async function getAdminPages(): Promise<AdminPageListItem[]> {
  return adminFetch<AdminPageListItem[]>("/admin/pages")
}

export async function getAdminPage(slug: string): Promise<Page> {
  return adminFetch<Page>(`/admin/pages/${slug}`)
}

export async function updateAdminPage(
  slug: string,
  data: Partial<Page> | Record<string, unknown>,
): Promise<Page> {
  return adminFetch<Page>(`/admin/pages/${slug}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function setAdminPageStatus(
  slug: string,
  status: "draft" | "published",
): Promise<Record<string, unknown>> {
  return adminFetch<Record<string, unknown>>(`/admin/pages/${slug}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
}

// ── Units Types & Methods ────────────────────────────────────────────────────

/** A unit as returned by /admin/units (adds Mongo id fields to `Unit`). */
export interface AdminUnitItem extends Unit {
  _id?: string
  id?: string
}

/** Payload for creating a unit — no server-side id fields. */
export type AdminUnitInput = Omit<AdminUnitItem, "_id" | "id">

export async function getAdminUnits(): Promise<AdminUnitItem[]> {
  return adminFetch<AdminUnitItem[]>("/admin/units")
}

export async function createAdminUnit(
  data: AdminUnitInput,
): Promise<AdminUnitItem> {
  return adminFetch<AdminUnitItem>("/admin/units", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function updateAdminUnit(
  id: string,
  data: Partial<AdminUnitInput>,
): Promise<AdminUnitItem> {
  return adminFetch<AdminUnitItem>(`/admin/units/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function deleteAdminUnit(id: string): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/admin/units/${id}`, {
    method: "DELETE",
  })
}

// ── Projects Types & Methods ─────────────────────────────────────────────────

/** A project as returned by /admin/projects (adds Mongo id fields to `Project`). */
export interface AdminProjectItem extends Project {
  _id?: string
  id?: string
}

/** Payload for creating a project — no server-side id fields. */
export type AdminProjectInput = Omit<AdminProjectItem, "_id" | "id">

export async function getAdminProjects(): Promise<AdminProjectItem[]> {
  return adminFetch<AdminProjectItem[]>("/admin/projects")
}

export async function createAdminProject(
  data: AdminProjectInput,
): Promise<AdminProjectItem> {
  return adminFetch<AdminProjectItem>("/admin/projects", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function updateAdminProject(
  id: string,
  data: Partial<AdminProjectInput>,
): Promise<AdminProjectItem> {
  return adminFetch<AdminProjectItem>(`/admin/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function deleteAdminProject(id: string): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/admin/projects/${id}`, {
    method: "DELETE",
  })
}

// ── Subscribers Types & Methods ──────────────────────────────────────────────

export interface AdminSubscriber {
  _id: string
  id: string
  email: string
  createdAt: string
  updatedAt: string
}

export async function getAdminSubscribers(): Promise<AdminSubscriber[]> {
  return adminFetch<AdminSubscriber[]>("/admin/subscribers")
}

// ── Media Types & Methods ────────────────────────────────────────────────────

/** The tags an image can be filed under in the media library. */
export const MEDIA_TAGS = [
  "Project Cover",
  "Bathroom Models",
  "Services",
  "Stairwells",
  "Projects",
  "Modular Units",
]

export interface AdminMediaItem {
  _id: string
  id: string
  url: string
  alt: string
  tags: string[]
  origin: "local" | "seeded"
  uploadedBy?: string
  createdAt?: string
}

export async function getAdminMedia(): Promise<AdminMediaItem[]> {
  return adminFetch<AdminMediaItem[]>("/admin/media")
}

export async function uploadAdminMedia(
  file: File,
  page = "general",
  alt?: string,
  tags?: string[],
): Promise<AdminMediaItem> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("page", page)
  if (alt) formData.append("alt", alt)
  if (tags && tags.length > 0) formData.append("tags", tags.join(","))

  return adminFetch<AdminMediaItem>("/admin/media", {
    method: "POST",
    body: formData,
  })
}

export async function deleteAdminMedia(id: string): Promise<{ ok: boolean }> {
  return adminFetch<{ ok: boolean }>(`/admin/media/${id}`, {
    method: "DELETE",
  })
}

// ── Storage Types & Methods ──────────────────────────────────────────────────

export interface AdminStorageFolder {
  name: string
  usedBytes: number
  fileCount: number
}

export interface AdminStorage {
  usedBytes: number
  limitBytes: number
  percent: number
  fileCount: number
  folders: AdminStorageFolder[]
}

export async function getAdminStorage(): Promise<AdminStorage> {
  return adminFetch<AdminStorage>("/admin/storage")
}

// ── Dashboard Types & Methods ────────────────────────────────────────────────

/** Aggregated dashboard payload — one round trip instead of several. */
export interface AdminDashboardStats {
  newLeads: number
  totalUnits: number
  totalProjects: number
  totalPages: number
  storage: AdminStorage | null
}

export async function getAdminDashboard(): Promise<AdminDashboardStats> {
  return adminFetch<AdminDashboardStats>("/admin/dashboard")
}
