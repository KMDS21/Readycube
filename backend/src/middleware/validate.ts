import type { Request, Response, NextFunction } from "express"
import { ZodError, type ZodType } from "zod"

import { ApiError } from "../utils/apiError.js"

/**
 * Validates `req.body` against a Zod schema and replaces it with the parsed
 * (and stripped) value. Unknown keys are dropped, which is also what stops
 * `$`/`.` operators reaching MongoDB.
 */
export function validate<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const details = (result.error as ZodError).issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
      return next(ApiError.validation("Validation error", details))
    }
    req.body = result.data
    next()
  }
}
