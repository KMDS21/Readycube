import { Router } from "express"
import { z } from "zod"
import { asyncHandler } from "../utils/asyncHandler.js"
import { validateParams, validateQuery, slugSchema } from "../middleware/validate.js"
import { getPublicProjects, getPublicProject } from "../controllers/projects.controller.js"

export const projectsRouter = Router()

projectsRouter.get(
  "/projects",
  validateQuery(z.object({ type: z.string().optional() })),
  asyncHandler(getPublicProjects)
)
projectsRouter.get(
  "/projects/:slug",
  validateParams(z.object({ slug: slugSchema })),
  asyncHandler(getPublicProject)
)
