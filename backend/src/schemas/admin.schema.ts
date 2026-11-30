import { z } from "zod"

export const adminSettingsSchema = z.object({
  brand: z
    .object({
      name: z.string().min(1),
      logoUrl: z.string().optional().default(""),
      faviconUrl: z.string().optional().default(""),
      tagline: z.string().optional().default(""),
    })
    .optional(),
  theme: z.record(z.string()).optional(),
  contact: z
    .object({
      phone: z.string().optional().default(""),
      email: z.string().optional().default(""),
      address: z.string().optional().default(""),
      mapUrl: z.string().optional().default(""),
      whatsapp: z.string().optional().default(""),
    })
    .optional(),
  social: z
    .object({
      instagram: z.string().optional().default(""),
      youtube: z.string().optional().default(""),
      facebook: z.string().optional().default(""),
    })
    .optional(),
  nav: z
    .object({
      items: z.array(
        z.object({
          label: z.string(),
          path: z.string(),
          visible: z.boolean().default(true),
          order: z.number().default(0),
        })
      ),
      cta: z.object({
        label: z.string().default(""),
        path: z.string().default(""),
      }),
    })
    .optional(),
  footer: z
    .object({
      columns: z.array(
        z.object({
          title: z.string(),
          links: z.array(z.object({ label: z.string(), path: z.string() })),
        })
      ),
      legal: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
      copyright: z.string().default(""),
    })
    .optional(),
  seoDefaults: z
    .object({
      titleTemplate: z.string().default(""),
      description: z.string().default(""),
      ogImage: z.string().default(""),
    })
    .optional(),
})

export const adminPageUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      ogImage: z.string().optional(),
    })
    .optional(),
  sections: z.array(z.record(z.unknown())).optional(),
  status: z.enum(["draft", "published"]).optional(),
})

export const adminUnitSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Invalid slug"),
  name: z.string().min(1),
  tagline: z.string().optional().default(""),
  heroImage: z.object({ url: z.string(), alt: z.string().default("") }),
  gallery: z.array(z.object({ url: z.string(), alt: z.string().default("") })).default([]),
  summary: z.string().optional().default(""),
  highlights: z.array(z.string()).default([]),
  facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  steps: z.array(z.object({ title: z.string(), description: z.string().default("") })).default([]),
  testimonialIds: z.array(z.string()).default([]),
  order: z.number().default(0),
  published: z.boolean().default(true),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      ogImage: z.string().optional(),
    })
    .optional(),
})

export const adminProjectSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Invalid slug"),
  title: z.string().min(1),
  type: z.string().optional().default(""),
  location: z.string().optional().default(""),
  status: z.enum(["completed", "under construction"]).default("completed"),
  description: z.string().optional().default(""),
  heroImage: z.object({ url: z.string(), alt: z.string().default("") }),
  gallery: z.array(z.object({ url: z.string(), alt: z.string().default("") })).default([]),
  videoUrl: z.string().optional(),
  featured: z.boolean().default(false),
  order: z.number().default(0),
  published: z.boolean().default(true),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      ogImage: z.string().optional(),
    })
    .optional(),
})

export const adminLeadUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]).optional(),
  notes: z.string().max(2000).optional(),
})

export const adminPaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.string().optional(),
})
