import rateLimit from "express-rate-limit"
import { limits } from "../config/limits.js"

function makeLimiter(windowMs: number, max: number, message: string) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: "TOO_MANY_REQUESTS", message } },
  })
}

export const globalLimiter = makeLimiter(
  limits.global.windowMs,
  limits.global.max,
  "Too many requests. Please wait a moment and try again."
)

export const leadsLimiter = makeLimiter(
  limits.leads.windowMs,
  limits.leads.max,
  "Too many requests. Please wait an hour before submitting again."
)

export const newsletterLimiter = makeLimiter(
  limits.newsletter.windowMs,
  limits.newsletter.max,
  "Too many sign-up attempts. Please try again later."
)

export const loginLimiter = makeLimiter(
  limits.login.windowMs,
  limits.login.max,
  "Too many failed logins. Please wait 15 minutes."
)

export const adminLimiter = makeLimiter(
  limits.admin.windowMs,
  limits.admin.max,
  "Too many admin requests."
)

export const uploadLimiter = makeLimiter(
  limits.upload.windowMs,
  limits.upload.max,
  "Upload limit reached. Try again later."
)
