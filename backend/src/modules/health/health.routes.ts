import { Router } from "express"
import { isConnected, mongoReady } from "../../config/db.js"

export const healthRouter = Router()

/** Liveness probe. Always 200 while the process is up; `db` reports state. */
healthRouter.get("/health", (_req, res) => {
  const db = isConnected() ? "connected" : mongoReady() ? "disconnected" : "not configured"
  res.json({ status: "ok", timestamp: new Date().toISOString(), db })
})
