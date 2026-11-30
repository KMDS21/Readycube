import type { Request, Response, NextFunction } from "express"
import { ApiError } from "../utils/apiError.js"
import { COOKIE_NAME, verifyAuthToken, signAuthToken, setAuthCookie } from "../utils/token.js"
import { User } from "../models/user.model.js"
import { limits } from "../config/limits.js"

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[COOKIE_NAME] as string | undefined
  if (!token) {
    return next(ApiError.unauthorized("Authentication required"))
  }

  const payload = verifyAuthToken(token)
  if (!payload || !payload.sub) {
    return next(ApiError.unauthorized("Session expired or invalid"))
  }

  // 1. Check absolute session cap (8 hours)
  const maxSessionMs = limits.sessionMaxHours * 60 * 60 * 1000
  if (Date.now() - payload.authAt > maxSessionMs) {
    return next(ApiError.unauthorized("Session expired (maximum session duration reached)"))
  }

  // 2. Fetch user from DB and verify tokenVersion
  const user = await User.findById(payload.sub).lean()
  if (!user) {
    return next(ApiError.unauthorized("User account no longer exists"))
  }

  if (user.tokenVersion !== payload.tokenVersion) {
    return next(ApiError.unauthorized("Session has been invalidated"))
  }

  // 3. Sliding renewal: renew if token is older than jwtRenewAfterMinutes
  const tokenAgeMs = Date.now() - ((payload.iat || 0) * 1000)
  const renewThresholdMs = limits.jwtRenewAfterMinutes * 60 * 1000
  if (tokenAgeMs >= renewThresholdMs) {
    const newToken = signAuthToken(
      { id: String(user._id), role: user.role as "admin" | "editor", tokenVersion: user.tokenVersion },
      payload.authAt,
    )
    setAuthCookie(res, newToken)
  }

  req.user = {
    id: String(user._id),
    role: user.role as "admin" | "editor",
    tokenVersion: user.tokenVersion,
    authAt: payload.authAt,
  }

  next()
}

/**
 * State-changing admin requests require a custom header for CSRF protection.
 */
export function requireCsrf(req: Request, _res: Response, next: NextFunction): void {
  const stateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)
  if (!stateChanging) {
    return next()
  }

  const header = req.headers["x-requested-with"] || req.headers["x-readycube-admin"]
  if (!header) {
    return next(ApiError.forbidden("Missing CSRF protection header (X-Requested-With or X-ReadyCube-Admin)"))
  }

  next()
}
