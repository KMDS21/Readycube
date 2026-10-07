import { Router } from "express"
import { settingsRouter } from "./settings/settings.routes.js"
import { pagesRouter } from "./pages/pages.routes.js"
import { unitsRouter } from "./units/units.routes.js"
import { projectsRouter } from "./projects/projects.routes.js"
import { leadsRouter } from "./leads/leads.routes.js"
import { newsletterRouter } from "./newsletter/newsletter.routes.js"
import { testimonialsRouter } from "./testimonials/testimonials.routes.js"

export const publicRouter = Router()

publicRouter.use(settingsRouter)
publicRouter.use(pagesRouter)
publicRouter.use(unitsRouter)
publicRouter.use(projectsRouter)
publicRouter.use(leadsRouter)
publicRouter.use(newsletterRouter)
publicRouter.use(testimonialsRouter)
