import { z } from "zod"

/**
 * Shared validation rules (Tier 1 forms now, Tier 2 API in Phase 2 —
 * one source of truth per readycube-mern-stack-plan.md §1).
 */

const honeypot = z.string().max(0, "Invalid submission").optional().or(z.literal(""))

export const quoteBarSchema = z.object({
  projectType: z.string().min(1, "Choose a project type"),
  location: z.string().min(2, "Enter a location or ZIP"),
  budget: z.string().optional().or(z.literal("")),
  website: honeypot,
})

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .min(7, "Enter a valid phone number")
    .regex(/^[0-9+()\-\s]+$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  projectType: z.string().min(1, "Choose a project type"),
  location: z.string().min(2, "Where is your project?"),
  budget: z.string().optional().or(z.literal("")),
  message: z.string().min(10, "Tell us a little more (10+ characters)"),
  website: honeypot,
})

export const leadFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || /^[0-9+()\-\s]{7,}$/.test(v), "Enter a valid phone number"),
  projectType: z.string().min(1, "Choose a project type"),
  location: z.string().min(1, "Enter a location or ZIP"),
  timeline: z.string().min(1, "Choose a timeline"),
  message: z.string().optional(),
  website: honeypot,
})

export const newsletterSchema = z.object({
  email: z.string().email("Enter a valid email"),
  website: honeypot,
})

export type QuoteBarValues = z.infer<typeof quoteBarSchema>
export type ContactFormValues = z.infer<typeof contactFormSchema>
export type LeadFormValues = z.infer<typeof leadFormSchema>
export type NewsletterValues = z.infer<typeof newsletterSchema>

export const projectTypes = [
  "ADU",
  "Stairwell",
  "Bathroom",
  "Mixed-use",
  "Custom",
] as const

export const timelines = [
  "As soon as possible",
  "1–3 months",
  "3–6 months",
  "6–12 months",
  "Just exploring",
] as const

export const budgetRanges = [
  "Under $50k",
  "$50k – $100k",
  "$100k – $250k",
  "$250k – $500k",
  "$500k+",
  "Not sure yet",
] as const
