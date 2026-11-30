import mongoose from "mongoose"
import { env, requireEnv } from "./env.js"
import { logger } from "../utils/logger.js"

/** Opens the MongoDB connection. Throws if `MONGODB_URI` is missing. */
export async function connectDB(): Promise<void> {
  const uri = requireEnv("MONGODB_URI")
  await mongoose.connect(uri)
  logger.info({ host: mongoose.connection.host }, "MongoDB connected")
}

/** True when a connection is currently open. */
export function isConnected(): boolean {
  return mongoose.connection.readyState === 1
}

export async function disconnectDB(): Promise<void> {
  if (isConnected()) await mongoose.disconnect()
}

export const mongoReady = () => Boolean(env.MONGODB_URI)
