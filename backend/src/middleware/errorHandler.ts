import type { ErrorRequestHandler, RequestHandler } from "express"
import { ZodError } from "zod"
import { ApiError } from "../utils/apiError.js"
import { isProd, env } from "../config/env.js"
import { logger } from "../utils/logger.js"

/** Terminal 404 — mounted after every router. */
export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: `Route not found: ${req.method} ${req.originalUrl}` },
  })
}

function statusFor(err: unknown): { status: number; code: string; message: string; details?: unknown[] } {
  if (err instanceof ApiError) {
    return {
      status: err.statusCode,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    }
  }

  if (err instanceof ZodError) {
    return {
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Validation error",
      details: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    }
  }

  const mongoose = err as { name?: string; code?: number; errors?: Record<string, { message: string }> }

  if (mongoose?.name === "ValidationError" && mongoose.errors) {
    return {
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Validation error",
      details: Object.entries(mongoose.errors).map(([field, e]) => ({ field, message: e.message })),
    }
  }

  if (mongoose?.code === 11000) {
    return { status: 409, code: "CONFLICT", message: "Duplicate value" }
  }

  if (mongoose?.name === "CastError") {
    return { status: 400, code: "BAD_REQUEST", message: "Invalid identifier" }
  }

  return { status: 500, code: "INTERNAL_ERROR", message: "Internal server error" }
}

/** Terminal error handler — must be registered last. */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const { status, code, message, details } = statusFor(err)

  const payload = {
    status,
    code,
    message,
    requestId: req.requestId,
    ...(details ? { details } : {}),
  }

  if (status >= 500) logger.error({ err, ...payload }, "request failed")
  else logger.debug(payload, "request error")

  if (!isProd && status >= 500 && err instanceof Error) {
    logger.debug({ stack: err.stack }, err.message)
  }

  res.status(status).json({
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(env.NODE_ENV === "development" && status >= 500 && err instanceof Error
        ? { debug: err.message }
        : {}),
    },
  })
}
