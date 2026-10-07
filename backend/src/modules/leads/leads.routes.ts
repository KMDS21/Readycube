import { Router } from "express"
import { asyncHandler } from "../../utils/asyncHandler.js"
import { validate } from "../../middleware/validate.js"
import { leadsLimiter } from "../../middleware/rateLimit.js"
import { leadInputSchema } from "./lead.schema.js"
import { createLead } from "./leads.controller.js"

export const leadsRouter = Router()

leadsRouter.post(
  "/leads",
  leadsLimiter,
  validate(leadInputSchema),
  asyncHandler(createLead)
)
