import { Suspense, lazy } from "react"
import { Route, Routes } from "react-router-dom"
import { Layout } from "@/components/layout/Layout"
import { PageView } from "@/pages/PageView"

const ContactPage = lazy(() =>
  import("@/pages/ContactPage").then((m) => ({ default: m.ContactPage })),
)
const ProjectsPage = lazy(() =>
  import("@/pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })),
)
const ProjectDetail = lazy(() =>
  import("@/pages/ProjectDetail").then((m) => ({ default: m.ProjectDetail })),
)
const UnitDetail = lazy(() =>
  import("@/pages/UnitDetail").then((m) => ({ default: m.UnitDetail })),
)
const NotFound = lazy(() =>
  import("@/pages/NotFound").then((m) => ({ default: m.NotFound })),
)
const Legal = lazy(() =>
  import("@/pages/Legal").then((m) => ({ default: m.Legal })),
)

function PageFallback() {
  return (
    <div className="pt-32 pb-24 md:pt-44">
      <div className="container-site space-y-4">
        <div className="h-10 w-1/2 animate-pulse rounded bg-white/10" />
        <div className="h-40 w-full animate-pulse rounded-2xl bg-white/5" />
      </div>
    </div>
  )
}

export function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<PageView slug="home" />} />
          <Route path="/services" element={<PageView slug="services" />} />
          <Route
            path="/modular-units"
            element={<PageView slug="modular-units" />}
          />
          <Route path="/modular-units/:slug" element={<UnitDetail />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/about" element={<PageView slug="about" />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
