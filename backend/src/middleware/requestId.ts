import { randomUUID } from "node:crypto"
import type { Request, Response, NextFunction } from "express"

const HEADER = "X-Request-Id"

/** Assigns a request id (honouring an inbound one) and echoes it back. */
export function requestId(req: Request, res: Response, next: NextFunction): void {
  const inbound = req.headers[HEADER.toLowerCase()]
  const id = typeof inbound === "string" && inbound ? inbound : randomUUID()

  req.requestId = id
  res.setHeader(HEADER, id)
  next()
}
