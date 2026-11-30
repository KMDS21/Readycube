import { Router } from "express"
import multer from "multer"
import { asyncHandler } from "../utils/asyncHandler.js"
import { validate, validateQuery } from "../middleware/validate.js"
import { requireAuth, requireCsrf } from "../middleware/auth.js"
import { adminLimiter, uploadLimiter } from "../middleware/rateLimit.js"
import { limits } from "../config/limits.js"
import {
  adminSettingsSchema,
  adminPageUpdateSchema,
  adminUnitSchema,
  adminProjectSchema,
  adminLeadUpdateSchema,
  adminPaginationSchema,
} from "../schemas/admin.schema.js"
import {
  getAdminSettings,
  updateAdminSettings,
  listAdminPages,
  getAdminPage,
  updateAdminPage,
  setAdminPageStatus,
  listAdminUnits,
  createAdminUnit,
  updateAdminUnit,
  deleteAdminUnit,
  listAdminProjects,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
  listAdminLeads,
  getAdminLeadsStats,
  updateAdminLead,
  deleteAdminLead,
  listAdminSubscribers,
  listAdminMedia,
  uploadAdminMedia,
  deleteAdminMedia,
  getAdminStorage,
  getAdminDashboard,
} from "../controllers/admin.controller.js"

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: limits.uploadBytes },
})

export const adminRouter = Router()

// All admin routes require rate limiting, authentication, and CSRF protection on mutations
adminRouter.use(adminLimiter)
adminRouter.use(requireAuth)
adminRouter.use(requireCsrf)

// ── Dashboard ────────────────────────────────────────────────────────────────
adminRouter.get("/dashboard", asyncHandler(getAdminDashboard))

// ── Settings ─────────────────────────────────────────────────────────────────
adminRouter.get("/settings", asyncHandler(getAdminSettings))
adminRouter.put("/settings", validate(adminSettingsSchema), asyncHandler(updateAdminSettings))

// ── Pages ────────────────────────────────────────────────────────────────────
adminRouter.get("/pages", asyncHandler(listAdminPages))
adminRouter.get("/pages/:slug", asyncHandler(getAdminPage))
adminRouter.put("/pages/:slug", validate(adminPageUpdateSchema), asyncHandler(updateAdminPage))
adminRouter.patch("/pages/:slug/status", asyncHandler(setAdminPageStatus))

// ── Units ────────────────────────────────────────────────────────────────────
adminRouter.get("/units", asyncHandler(listAdminUnits))
adminRouter.post("/units", validate(adminUnitSchema), asyncHandler(createAdminUnit))
adminRouter.put("/units/:id", validate(adminUnitSchema.partial()), asyncHandler(updateAdminUnit))
adminRouter.delete("/units/:id", asyncHandler(deleteAdminUnit))

// ── Projects ─────────────────────────────────────────────────────────────────
adminRouter.get("/projects", asyncHandler(listAdminProjects))
adminRouter.post("/projects", validate(adminProjectSchema), asyncHandler(createAdminProject))
adminRouter.put("/projects/:id", validate(adminProjectSchema.partial()), asyncHandler(updateAdminProject))
adminRouter.delete("/projects/:id", asyncHandler(deleteAdminProject))

// ── Leads ────────────────────────────────────────────────────────────────────
adminRouter.get("/leads", validateQuery(adminPaginationSchema), asyncHandler(listAdminLeads))
adminRouter.get("/leads/stats", asyncHandler(getAdminLeadsStats))
adminRouter.patch("/leads/:id", validate(adminLeadUpdateSchema), asyncHandler(updateAdminLead))
adminRouter.delete("/leads/:id", asyncHandler(deleteAdminLead))

// ── Subscribers ──────────────────────────────────────────────────────────────
adminRouter.get("/subscribers", asyncHandler(listAdminSubscribers))

// ── Media ────────────────────────────────────────────────────────────────────
adminRouter.get("/media", asyncHandler(listAdminMedia))
adminRouter.post("/media", uploadLimiter, upload.single("file"), asyncHandler(uploadAdminMedia))
adminRouter.delete("/media/:id", asyncHandler(deleteAdminMedia))

// ── Storage ─────────────────────────────────────────────────────
adminRouter.get("/storage", asyncHandler(getAdminStorage))
