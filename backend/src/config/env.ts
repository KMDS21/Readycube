import "dotenv/config"
import { z } from "zod"

/**
 * Zod-validated environment.
 *
 * `MONGODB_URI` and `JWT_SECRET` are intentionally allowed to be empty at
 * boot so the API can start (and answer `/api/health`) before `.env` is
 * filled in. Anything that actually needs them calls `requireEnv()`, which
 * throws a clear message instead of a confusing connection error.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().default(""),
  JWT_SECRET: z.string().default(""),
  JWT_IDLE_MINUTES: z.coerce.number().positive().default(30),
  SESSION_MAX_HOURS: z.coerce.number().positive().default(8),
  COOKIE_DOMAIN: z.string().default(""),
  CLIENT_ORIGIN: z.string().default("http://localhost:5173"),
  ADMIN_EMAIL: z.string().default(""),
  ADMIN_PASSWORD: z.string().default(""),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error(
    "Invalid environment:",
    JSON.stringify(parsed.error.flatten().fieldErrors, null, 2)
  )
  process.exit(1)
}

export const env = parsed.data

export type EnvVar = "MONGODB_URI" | "JWT_SECRET" | "ADMIN_EMAIL" | "ADMIN_PASSWORD"

/** Throws a readable error when a value that a later step needs is missing. */
export function requireEnv(name: EnvVar): string {
  const value = env[name]
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to backend/.env — see backend/.env.example`
    )
  }
  return value
}

export const isProd = env.NODE_ENV === "production"
