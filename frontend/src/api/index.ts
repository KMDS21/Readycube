import type {
  Lead,
  LeadInput,
  NewsletterInput,
  Page,
  Project,
  SiteSettings,
  Testimonial,
  Unit,
} from "@/types"

import settingsJson from "@/mock/settings.json"
import homeJson from "@/mock/pages/home.json"
import servicesJson from "@/mock/pages/services.json"
import modularUnitsJson from "@/mock/pages/modular-units.json"
import aboutJson from "@/mock/pages/about.json"
import contactJson from "@/mock/pages/contact.json"
import projectsPageJson from "@/mock/pages/projects.json"
import unitsJson from "@/mock/units.json"
import projectsJson from "@/mock/projects.json"
import testimonialsJson from "@/mock/testimonials.json"
import privacyJson from "@/mock/pages/privacy.json"
import termsJson from "@/mock/pages/terms.json"

/**
 * Contract A client (frontend-integration-plan.md §3).
 *
 * Phase 1 (VITE_USE_MOCK=true): reads local mock JSON with the exact
 * shapes the Express API will return. Phase 2: set VITE_USE_MOCK=false
 * and this file is the ONLY thing that changes — no UI edits.
 */

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false"
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api"

const MOCK_LATENCY_MS = 150

function mockDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  })
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${path}`)
  }
  return (await res.json()) as T
}

/* ---- mock adapter ---- */

const pages: Page[] = [
  homeJson as Page,
  servicesJson as Page,
  modularUnitsJson as Page,
  aboutJson as Page,
  contactJson as Page,
  projectsPageJson as Page,
  privacyJson as Page,
  termsJson as Page,
]

function publishedUnits(): Unit[] {
  return (unitsJson as Unit[])
    .filter((u) => u.published)
    .sort((a, b) => a.order - b.order)
}

function publishedProjects(): Project[] {
  return (projectsJson as Project[])
    .filter((p) => p.published)
    .sort((a, b) => a.order - b.order)
}

const mockAdapter = {
  async getSettings(): Promise<SiteSettings> {
    await mockDelay()
    return settingsJson as SiteSettings
  },

  async getPage(slug: string): Promise<Page> {
    await mockDelay()
    const page = pages.find((p) => p.slug === slug)
    if (!page) throw new Error(`Mock page not found: ${slug}`)
    return {
      ...page,
      sections: page.sections
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order),
    }
  },

  async getUnits(): Promise<Unit[]> {
    await mockDelay()
    return publishedUnits()
  },

  async getUnit(slug: string): Promise<Unit> {
    await mockDelay()
    const unit = publishedUnits().find((u) => u.slug === slug)
    if (!unit) throw new Error(`Mock unit not found: ${slug}`)
    return unit
  },

  async getProjects(type?: string): Promise<Project[]> {
    await mockDelay()
    const all = publishedProjects()
    if (!type || type === "All") return all
    return all.filter((p) => p.type === type || p.status === type)
  },

  async getProject(slug: string): Promise<Project> {
    await mockDelay()
    const project = publishedProjects().find((p) => p.slug === slug)
    if (!project) throw new Error(`Mock project not found: ${slug}`)
    return project
  },

  async getTestimonials(): Promise<Testimonial[]> {
    await mockDelay()
    return (testimonialsJson as Testimonial[]).filter((t) => t.published)
  },

  async postLead(input: LeadInput): Promise<Lead> {
    await mockDelay()
    if (input.website) throw new Error("Invalid submission")
    return {
      ...input,
      id: `lead-${Date.now()}`,
      status: "new",
      createdAt: new Date().toISOString(),
    }
  },

  async postNewsletter(input: NewsletterInput): Promise<{ ok: true }> {
    await mockDelay()
    if (input.website) throw new Error("Invalid submission")
    return { ok: true }
  },
}

/* ---- public API (Contract A surface) ---- */

export async function getSettings(): Promise<SiteSettings> {
  if (USE_MOCK) return mockAdapter.getSettings()
  return request<SiteSettings>("/public/settings")
}

export async function getPage(slug: string): Promise<Page> {
  if (USE_MOCK) return mockAdapter.getPage(slug)
  return request<Page>(`/public/pages/${slug}`)
}

export async function getUnits(): Promise<Unit[]> {
  if (USE_MOCK) return mockAdapter.getUnits()
  return request<Unit[]>("/public/units")
}

export async function getUnit(slug: string): Promise<Unit> {
  if (USE_MOCK) return mockAdapter.getUnit(slug)
  return request<Unit>(`/public/units/${slug}`)
}

export async function getProjects(type?: string): Promise<Project[]> {
  if (USE_MOCK) return mockAdapter.getProjects(type)
  const qs = type && type !== "All" ? `?type=${encodeURIComponent(type)}` : ""
  return request<Project[]>(`/public/projects${qs}`)
}

export async function getProject(slug: string): Promise<Project> {
  if (USE_MOCK) return mockAdapter.getProject(slug)
  return request<Project>(`/public/projects/${slug}`)
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (USE_MOCK) return mockAdapter.getTestimonials()
  return request<Testimonial[]>("/public/testimonials")
}

export async function postLead(input: LeadInput): Promise<Lead> {
  if (USE_MOCK) return mockAdapter.postLead(input)
  return request<Lead>("/public/leads", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function postNewsletter(
  input: NewsletterInput,
): Promise<{ ok: true }> {
  if (USE_MOCK) return mockAdapter.postNewsletter(input)
  return request<{ ok: true }>("/public/newsletter", {
    method: "POST",
    body: JSON.stringify(input),
  })
}
