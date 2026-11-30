import type { Request, Response } from "express"
import { Subscriber } from "../models/subscriber.model.js"
import { ApiError } from "../utils/apiError.js"
import type { NewsletterInputDto } from "../schemas/newsletter.schema.js"

export async function subscribeNewsletter(req: Request, res: Response): Promise<void> {
  const body = req.body as NewsletterInputDto

  if (body.website) {
    throw ApiError.badRequest("Invalid submission")
  }

  await Subscriber.findOneAndUpdate(
    { email: body.email.toLowerCase() },
    { email: body.email.toLowerCase(), source: "website" },
    { upsert: true, new: true }
  )

  res.json({ ok: true })
}
