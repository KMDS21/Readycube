import type { Request, Response, NextFunction, RequestHandler } from "express"

/**
 * Wraps an async route handler and forwards any rejection to next(),
 * so controllers never need their own try/catch.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    void Promise.resolve(fn(req, res, next)).catch(next)
  }
}
