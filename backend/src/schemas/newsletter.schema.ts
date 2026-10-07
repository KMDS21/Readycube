import { z } from "zod"

export const newsletterInputSchema = z.object({
  email: z.string().trim().email("Invalid email address").max(254),
  website: z.string().optional(),
})

export type NewsletterInputDto = z.infer<typeof newsletterInputSchema>
