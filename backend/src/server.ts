import type { Server } from "node:http"

import { app } from "./app.js"
import { connectDB, disconnectDB, mongoReady } from "./config/db.js"
import { env } from "./config/env.js"
import { logger } from "./utils/logger.js"

async function main(): Promise<void> {
  if (mongoReady()) {
    await connectDB()
  } else {
    logger.warn(
      "MONGODB_URI is not set — starting without a database connection. See backend/.env.example"
    )
  }

  const server: Server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}`)
  })

  const shutdown = (signal: string) => {
    logger.info({ signal }, "shutting down")
    server.close(() => {
      void disconnectDB().finally(() => process.exit(0))
    })
  }

  process.on("SIGINT", () => shutdown("SIGINT"))
  process.on("SIGTERM", () => shutdown("SIGTERM"))
}

main().catch((err: unknown) => {
  logger.error({ err }, "failed to start")
  process.exit(1)
})
