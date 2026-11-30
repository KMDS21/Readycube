import type { Request, Response } from "express"
import { Lead } from "../models/lead.model.js"
import { ApiError } from "../utils/apiError.js"
import { stripIds } from "../utils/plain.js"
import type { LeadInputDto } from "../schemas/lead.schema.js"

export async function createLead(req: Request, res: Response): Promise<void> {
  const body = req.body as LeadInputDto

  if (body.website) {
    throw ApiError.badRequest("Invalid submission")
  }

  const { website: _, ...leadData } = body
  const doc = await Lead.create({
    ...leadData,
    status: "new",
    notes: "",
  })

  const plain = stripIds<Record<string, unknown>>(doc.toObject())
  res.status(201).json({
    ...plain,
    id: doc._id.toString(),
  })
}
