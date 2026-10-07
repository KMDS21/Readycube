import { z } from "zod"

export const leadInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(254),
  phone: z.string().trim().max(30).optional().default(""),
  projectType: z.string().trim().max(100).optional().default(""),
  location: z.string().trim().max(200).optional().default(""),
  budget: z.string().trim().max(100).optional().default(""),
  timeline: z.string().trim().max(100).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  source: z.string().trim().max(100).optional().default("contact"),
  website: z.string().optional(),
})

export type LeadInputDto = z.infer<typeof leadInputSchema>
