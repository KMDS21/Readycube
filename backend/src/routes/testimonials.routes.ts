import { Router, type Request, type Response } from "express"

export const testimonialsRouter = Router()

/** Testimonials module is deferred (plan §6). Returns empty list. */
testimonialsRouter.get("/testimonials", (_req: Request, res: Response) => {
  res.json([])
})
