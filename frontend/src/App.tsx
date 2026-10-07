import { Suspense, lazy } from "react"
import { Route, Routes } from "react-router-dom"
import { Layout } from "@/components/layout/Layout"
import { PageView } from "@/pages/PageView"

import { AdminAuthProvider } from "@/context/AdminAuthContext"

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

// Admin Lazy Routes (Step 8)
const AdminLogin = lazy(() => import("@/pages/admin/AdminLogin"))
const AdminRouteGuard = lazy(() =>
  import("@/components/admin/AdminRouteGuard").then((m) => ({
    default: m.AdminRouteGuard,
  })),
)
const AdminLayout = lazy(() => import("@/components/admin/AdminLayout"))
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"))
const AdminLeads = lazy(() => import("@/pages/admin/AdminLeads"))
const AdminMedia = lazy(() => import("@/pages/admin/AdminMedia"))
const AdminSubscribers = lazy(() => import("@/pages/admin/AdminSubscribers"))
const AdminSettings = lazy(() => import("@/pages/admin/AdminSettings"))
const AdminUnits = lazy(() => import("@/pages/admin/AdminUnits"))
const AdminProjects = lazy(() => import("@/pages/admin/AdminProjects"))
const AdminPages = lazy(() => import("@/pages/admin/AdminPages"))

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
    <AdminAuthProvider>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Public Website Routes */}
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

          {/* Admin Management Routes (Step 8) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRouteGuard />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="leads" element={<AdminLeads />} />
              <Route path="pages" element={<AdminPages />} />
              <Route path="units" element={<AdminUnits />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="media" element={<AdminMedia />} />
              <Route path="subscribers" element={<AdminSubscribers />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </AdminAuthProvider>
  )
}

export default App
