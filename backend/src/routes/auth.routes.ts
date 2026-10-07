import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { validate } from "../middleware/validate.js"
import { loginLimiter } from "../middleware/rateLimit.js"
import { requireAuth } from "../middleware/auth.js"
import { loginSchema } from "../schemas/auth.schema.js"
import { login, logout, getMe } from "../controllers/auth.controller.js"

export const authRouter = Router()

authRouter.post("/login", loginLimiter, validate(loginSchema), asyncHandler(login))
authRouter.post("/logout", asyncHandler(logout))
authRouter.get("/me", requireAuth, asyncHandler(getMe))
