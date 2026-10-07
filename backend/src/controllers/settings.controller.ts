import type { Request, Response } from "express"
import { SiteSettings, SETTINGS_KEY } from "../models/settings.model.js"
import { ApiError } from "../utils/apiError.js"
import { stripIds } from "../utils/plain.js"

export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  const settings = await SiteSettings.findOne({ key: SETTINGS_KEY }).lean()
  if (!settings) {
    throw ApiError.notFound("Site settings not found")
  }
  const plain = stripIds<Record<string, unknown>>(settings)
  delete plain.key
  res.json(plain)
}
