import { Router } from "express"
import { settingsRouter } from "./settings.routes.js"
import { pagesRouter } from "./pages.routes.js"
import { unitsRouter } from "./units.routes.js"
import { projectsRouter } from "./projects.routes.js"
import { leadsRouter } from "./leads.routes.js"
import { newsletterRouter } from "./newsletter.routes.js"
import { testimonialsRouter } from "./testimonials.routes.js"

export const publicRouter = Router()

publicRouter.use(settingsRouter)
publicRouter.use(pagesRouter)
publicRouter.use(unitsRouter)
publicRouter.use(projectsRouter)
publicRouter.use(leadsRouter)
publicRouter.use(newsletterRouter)
publicRouter.use(testimonialsRouter)
