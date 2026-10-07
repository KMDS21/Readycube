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

import path from "node:path"
import { existsSync } from "node:fs"

import { healthRouter } from "./routes/health.routes.js"
import { publicRouter } from "./routes/public.routes.js"
import { authRouter } from "./routes/auth.routes.js"
import { adminRouter } from "./routes/admin.routes.js"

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
      allowedHeaders: [
        "Content-Type",
        "X-Request-Id",
        "X-Requested-With",
        "X-ReadyCube-Admin",
      ],
    })
  )

  // Static content imagery (Step 5)
  const mediaDirs = [
    path.resolve(process.cwd(), "backend/media"),
    path.resolve(process.cwd(), "media"),
    path.resolve(__dirname, "../media"),
  ]
  const mediaDir = mediaDirs.find((d) => existsSync(d)) || mediaDirs[0]
  app.use("/images", express.static(mediaDir))

  app.use(express.json({ limit: limits.bodySize }))
  app.use(express.urlencoded({ extended: true, limit: limits.bodySize }))
  app.use(cookieParser())

  app.use(requestId)
  app.use(pinoHttp({ logger }))

  app.use("/api", globalLimiter)
  app.use("/api", healthRouter)
  app.use("/api/public", publicRouter)
  app.use("/api/auth", authRouter)
  app.use("/api/admin", adminRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export const app = createApp()
