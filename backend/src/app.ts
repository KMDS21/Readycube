import express from "express"
import helmet from "helmet"
import cors from "cors"
import cookieParser from "cookie-parser"
import pinoHttp from "pino-http"

import { env } from "./config/env.js"
import { limits } from "./config/limits.js"
import { logger } from "./utils/logger.js"
import { globalLimiter } from "./middleware/rateLimit.js"
import { requestId } from "./middleware/requestId.js"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"

import { healthRouter } from "./modules/health/health.routes.js"

/**
 * Builds the Express app. Kept separate from `server.ts` so tests can import
 * it without opening a port.
 *
 * Note: `express-mongo-sanitize` is deliberately absent — it mutates
 * `req.query`/`req.body`, which Express 5 exposes as getters. Every write
 * body goes through a Zod schema instead (`middleware/validate.ts`), which
 * strips unknown keys before anything reaches Mongoose.
 */
export function createApp() {
  const app = express()

  app.set("trust proxy", 1)

  app.use(helmet())
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-Request-Id"],
    })
  )

  app.use(express.json({ limit: limits.bodySize }))
  app.use(express.urlencoded({ extended: true, limit: limits.bodySize }))
  app.use(cookieParser())

  app.use(requestId)
  app.use(pinoHttp({ logger }))

  app.use("/api", globalLimiter)
  app.use("/api", healthRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export const app = createApp()
