import { Router } from "express"
import { z } from "zod"
import { asyncHandler } from "../utils/asyncHandler.js"
import { validateParams, slugSchema } from "../middleware/validate.js"
import { getPublicPage } from "../controllers/pages.controller.js"

export const pagesRouter = Router()

pagesRouter.get(
  "/pages/:slug",
  validateParams(z.object({ slug: slugSchema })),
  asyncHandler(getPublicPage)
)
