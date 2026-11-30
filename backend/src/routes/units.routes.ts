import { Router } from "express"
import { z } from "zod"
import { asyncHandler } from "../utils/asyncHandler.js"
import { validateParams, slugSchema } from "../middleware/validate.js"
import { getPublicUnits, getPublicUnit } from "../controllers/units.controller.js"

export const unitsRouter = Router()

unitsRouter.get("/units", asyncHandler(getPublicUnits))
unitsRouter.get(
  "/units/:slug",
  validateParams(z.object({ slug: slugSchema })),
  asyncHandler(getPublicUnit)
)
