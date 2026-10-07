import type { JwtPayload } from "jsonwebtoken"

/**
 * Extra fields this API puts on Express's `Request`.
 * `user` is attached by `middleware/auth.ts` once Step 6 lands.
 */
declare global {
  namespace Express {
    interface Request {
      requestId?: string
      user?: AuthUser
    }
  }
}

export interface AuthUser {
  id: string
  role: "admin" | "editor"
  tokenVersion: number
  /** Original login time (epoch ms) — the 8-hour absolute session cap. */
  authAt: number
}

export interface AuthTokenPayload extends JwtPayload {
  sub: string
  role: "admin" | "editor"
  tokenVersion: number
  authAt: number
}

export {}
