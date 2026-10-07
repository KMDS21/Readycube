import type { Request, Response, NextFunction, RequestHandler } from "express"
import { z, ZodError, type ZodType } from "zod"

import { ApiError } from "../utils/apiError.js"

function issues(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }))
}

/**
 * Validates `req.body` against a Zod schema and replaces it with the parsed
 * (and stripped) value. Unknown keys are dropped, which is also what stops
 * `$`/`.` operators reaching MongoDB.
 */
export function validate<T>(schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      return next(ApiError.validation("Validation error", issues(result.error)))
    }
    req.body = result.data
    next()
  }
}

/**
 * Validates `req.query` / `req.params`.
 *
 * The parsed value is deliberately **not** written back: Express 5 exposes
 * `req.query` as a getter-only property, so assigning to it throws (the same
 * reason `express-mongo-sanitize` was dropped). Handlers keep reading the raw
 * object, which is safe because the schema has already rejected anything
 * unexpected and named the fields the handler uses.
 */
function validateReadOnly<T>(source: "query" | "params", schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      return next(ApiError.validation("Validation error", issues(result.error)))
    }
    next()
  }
}

export function validateQuery<T>(schema: ZodType<T>): RequestHandler {
  return validateReadOnly("query", schema)
}

export function validateParams<T>(schema: ZodType<T>): RequestHandler {
  return validateReadOnly("params", schema)
}

/** Path segment used by every `:slug` route. */
export const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9-]+$/, "Invalid slug")
