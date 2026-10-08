import pino from "pino"
import { env } from "../config/env.js"

export const logger = pino({
  level: env.NODE_ENV === "production" ? "info" : "debug",
  redact: {
    paths: [
      "req.headers.cookie",
      "req.headers.authorization",
      "req.headers['x-csrf-token']",
      "res.headers['set-cookie']",
      "headers.cookie",
      "headers.authorization",
      "cookie",
      "token",
      "password",
      "*.password",
      "passwordHash",
      "secret",
      "*.secret",
      "MONGODB_URI",
      "JWT_SECRET",
    ],
    censor: "[REDACTED]",
  },
  ...(env.NODE_ENV === "production"
    ? {}
    : { transport: { target: "pino-pretty", options: { translateTime: "HH:MM:ss" } } }),
})
