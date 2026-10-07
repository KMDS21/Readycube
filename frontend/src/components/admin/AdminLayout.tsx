import { useEffect, useState } from "react"
import { NavLink, Outlet, useLocation } from "react-router-dom"
import { useAdminAuth } from "@/context/AdminAuthContext"
import { getAdminLeadsStats } from "@/api/admin"
import {
  LayoutDashboard,
  Inbox,
  FileText,
  Boxes,
  FolderGit2,
  Image as ImageIcon,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Clock,
  Shield,
  Menu,
  X,
} from "lucide-react"

export function AdminLayout() {
  const { user, logout, sessionWarning, refreshSession } = useAdminAuth()
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  // Load new leads count for the badge
  useEffect(() => {
    let mounted = true
    async function loadStats() {
      try {
        const stats = await getAdminLeadsStats()
        if (mounted && typeof stats.newCount === "number") {
          setNewLeadsCount(stats.newCount)
        }
      } catch {
        // Silently ignore if background stats poll fails
      }
    }
    loadStats()
    const interval = setInterval(loadStats, 60000)
    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [location.pathname])

  const navItems = [
    { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
    {
      label: "Leads Inbox",
      to: "/admin/leads",
      icon: Inbox,
      badge: newLeadsCount > 0 ? newLeadsCount : undefined,
    },
    { label: "Pages", to: "/admin/pages", icon: FileText },
    { label: "Units", to: "/admin/units", icon: Boxes },
    { label: "Projects", to: "/admin/projects", icon: FolderGit2 },
    { label: "Media Library", to: "/admin/media", icon: ImageIcon },
    { label: "Subscribers", to: "/admin/subscribers", icon: Users },
    { label: "Settings", to: "/admin/settings", icon: Settings },
  ]

  return (
    <div className="flex min-h-screen bg-stone-950 text-stone-200">
      {/* ── Idle session warning banner ── */}
      {sessionWarning && (
        <div className="fixed top-0 right-0 left-0 z-50 flex items-center justify-between border-b border-amber-500/40 bg-amber-950/95 px-6 py-2.5 text-xs text-amber-200 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>
              Your session will expire in 2 minutes due to inactivity.
            </span>
          </div>
          <button
            onClick={refreshSession}
            className="rounded bg-amber-500 px-3 py-1 font-semibold text-stone-950 transition hover:bg-amber-400"
          >
            Stay Signed In
          </button>
        </div>
      )}

      {/* ── Mobile menu backdrop ── */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-stone-800 bg-stone-900/90 backdrop-blur-xl transition-transform duration-200 md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-stone-800 px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/30">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <span className="font-serif text-lg font-light tracking-wide text-stone-100">
                ReadyCube
              </span>
              <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-400">
                ADMIN
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="text-stone-400 hover:text-stone-200 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30"
                      : "text-stone-400 hover:bg-stone-800/60 hover:text-stone-200"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 transition-colors group-hover:text-amber-400" />
                  <span>{item.label}</span>
                </div>
                {typeof item.badge === "number" && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-stone-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User & Logout footer */}
        <div className="border-t border-stone-800 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-800 text-xs font-semibold text-stone-300">
              {user?.email?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-stone-200">
                {user?.email || "Administrator"}
              </p>
              <p className="text-[10px] text-stone-500 capitalize">
                {user?.role || "admin"}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-800 bg-stone-950/60 px-3 py-2 text-xs font-medium text-stone-400 transition hover:border-red-900/50 hover:bg-red-950/30 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main content area ── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b border-stone-800 bg-stone-900/50 px-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="text-stone-400 hover:text-stone-200 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium tracking-wide text-stone-400 uppercase">
              Management Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-stone-800 bg-stone-900/80 px-3 py-1.5 text-xs text-stone-300 transition hover:border-stone-700 hover:text-stone-100"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5 text-stone-500" />
            </a>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ onLeadUpdated: () => setNewLeadsCount((c) => Math.max(0, c - 1)) }} />
          </div>
        </main>
      </div>
    </div>
  )
}
export default AdminLayout
