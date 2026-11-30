import { env } from "./env.js"

/**
 * Rate-limit, body and session limits.
 * Centralised here so they can be tuned without touching route code.
 * Values and rationale: backend-integration-plan.md §8a.
 */
export const limits = {
  /** Global API rate limit (every /api request) */
  global: { windowMs: 15 * 60 * 1000, max: 300 },
  /** Quote / contact form submissions */
  leads: { windowMs: 60 * 60 * 1000, max: 5 },
  /** Newsletter sign-ups */
  newsletter: { windowMs: 60 * 60 * 1000, max: 5 },
  /** Login attempts (per IP + email) */
  login: { windowMs: 15 * 60 * 1000, max: 5 },
  /** Authenticated admin requests */
  admin: { windowMs: 15 * 60 * 1000, max: 600 },
  /** Media uploads (per user) */
  upload: { windowMs: 60 * 60 * 1000, max: 20 },

  /** JSON body size */
  bodySize: "100kb",
  /** Single image upload */
  uploadBytes: 5 * 1024 * 1024,
  uploadMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  /** Total site-image storage budget on the server (500 MB) */
  storageMaxBytes: 500 * 1024 * 1024,
  /** Lead message max length */
  leadMessageMax: 2000,
  /** List page default / max */
  listDefaultSize: 20,
  listMaxSize: 50,

  /** JWT idle timeout — a token is refreshed once it is older than this… */
  jwtIdleMinutes: env.JWT_IDLE_MINUTES,
  /** …but never past `authAt + sessionMaxHours`. */
  sessionMaxHours: env.SESSION_MAX_HOURS,
  /** Renew a token once it is older than this (half the idle window). */
  jwtRenewAfterMinutes: Math.floor(env.JWT_IDLE_MINUTES / 2),
  /** Failed-login lockout */
  lockoutMinutes: 15,
  lockoutMaxAttempts: 5,
}
