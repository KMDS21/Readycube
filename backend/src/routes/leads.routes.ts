import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { validate } from "../middleware/validate.js"
import { leadsLimiter } from "../middleware/rateLimit.js"
import { leadInputSchema } from "../schemas/lead.schema.js"
import { createLead } from "../controllers/leads.controller.js"

export const leadsRouter = Router()

leadsRouter.post(
  "/leads",
  leadsLimiter,
  validate(leadInputSchema),
  asyncHandler(createLead)
)
