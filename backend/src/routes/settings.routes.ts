import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { getPublicSettings } from "../controllers/settings.controller.js"

export const settingsRouter = Router()

settingsRouter.get("/settings", asyncHandler(getPublicSettings))
