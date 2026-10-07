import type { Request, Response } from "express"
import { Unit } from "./unit.model.js"
import { ApiError } from "../../utils/apiError.js"
import { stripIds } from "../../utils/plain.js"
import type { Unit as UnitContract } from "../../types/contract.js"

export async function getPublicUnits(_req: Request, res: Response): Promise<void> {
  const units = await Unit.find({ published: true }).sort({ order: 1 }).lean()
  res.json(stripIds<UnitContract[]>(units))
}

export async function getPublicUnit(req: Request, res: Response): Promise<void> {
  const { slug } = req.params
  const unit = await Unit.findOne({ slug, published: true }).lean()
  if (!unit) {
    throw ApiError.notFound(`Unit not found: ${slug}`)
  }
  res.json(stripIds<UnitContract>(unit))
}
