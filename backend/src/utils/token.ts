import jwt from "jsonwebtoken"
import type { Response } from "express"
import { env, requireEnv, isProd } from "../config/env.js"
import { limits } from "../config/limits.js"
import type { AuthTokenPayload } from "../types/express.d.js"

export const COOKIE_NAME = "readycube_token"

export function getJwtSecret(): string {
  return requireEnv("JWT_SECRET")
}

export function signAuthToken(
  user: { id: string; role: "admin" | "editor"; tokenVersion: number },
  authAt: number = Date.now(),
): string {
  const secret = getJwtSecret()
  const payload = {
    sub: user.id,
    role: user.role,
    tokenVersion: user.tokenVersion,
    authAt,
  }

  return jwt.sign(payload, secret, {
    expiresIn: `${limits.jwtIdleMinutes}m`,
  })
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const secret = getJwtSecret()
    return jwt.verify(token, secret) as AuthTokenPayload
  } catch {
    return null
  }
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    domain: env.COOKIE_DOMAIN || undefined,
    maxAge: limits.jwtIdleMinutes * 60 * 1000,
    path: "/",
  })
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    domain: env.COOKIE_DOMAIN || undefined,
    path: "/",
  })
}
