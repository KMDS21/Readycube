import { Router } from "express"
import { asyncHandler } from "../../utils/asyncHandler.js"
import { validate } from "../../middleware/validate.js"
import { newsletterLimiter } from "../../middleware/rateLimit.js"
import { newsletterInputSchema } from "./newsletter.schema.js"
import { subscribeNewsletter } from "./newsletter.controller.js"

export const newsletterRouter = Router()

newsletterRouter.post(
  "/newsletter",
  newsletterLimiter,
  validate(newsletterInputSchema),
  asyncHandler(subscribeNewsletter)
)
