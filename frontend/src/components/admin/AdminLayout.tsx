import { useEffect, useState } from "react"
import { NavLink, Outlet, useLocation } from "react-router-dom"
import { useAdminAuth } from "@/context/AdminAuthContext"
import { AdminErrorBoundary } from "@/components/admin/AdminErrorBoundary"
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
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"

const SIDEBAR_COLLAPSED_KEY = "admin-sidebar-collapsed"

export function AdminLayout() {
  const { user, logout, sessionWarning, refreshSession } = useAdminAuth()
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<boolean>(
    () => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true",
  )
  const location = useLocation()

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next))
      return next
    })
  }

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
    { label: "Modular Units", to: "/admin/units", icon: Boxes },
    { label: "Projects", to: "/admin/projects", icon: FolderGit2 },
    { label: "Media Library", to: "/admin/media", icon: ImageIcon },
    { label: "Subscribers", to: "/admin/subscribers", icon: Users },
    { label: "Settings", to: "/admin/settings", icon: Settings },
  ]

  return (
    <div className="admin-root flex min-h-screen bg-stone-950 text-stone-200">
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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-stone-800 bg-stone-900/90 backdrop-blur-xl transition-[transform,width] duration-200 md:static md:translate-x-0 ${
          collapsed ? "md:w-16" : "md:w-64"
        } ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Sidebar header: title + collapse toggle */}
        <div
          className={`relative flex h-16 shrink-0 items-center border-b border-stone-800 px-4 ${
            collapsed ? "md:justify-center md:px-0" : "justify-between"
          } gap-2`}
        >
          <span
            className={`shrink-0 text-[0.6875rem] font-semibold tracking-wide text-stone-400 uppercase ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Management Portal
          </span>
          <button
            onClick={toggleCollapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`hidden shrink-0 items-center gap-2 rounded-lg text-stone-500 transition hover:bg-stone-800/60 hover:text-stone-200 md:flex ${
              collapsed ? "px-0 py-2" : "px-2 py-2"
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span className="text-[0.6875rem] font-medium tracking-wide uppercase">
                  Collapse
                </span>
              </>
            )}
          </button>
          {/* Mobile-only close button */}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="absolute right-4 text-stone-400 hover:text-stone-200 md:hidden"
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
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-lg px-3 text-xs font-medium transition ${
                    collapsed ? "md:justify-center md:px-0" : ""
                  } py-2.5 ${
                    isActive
                      ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30"
                      : "text-stone-400 hover:bg-stone-800/60 hover:text-stone-200"
                  }`
                }
              >
                <div
                  className={`flex items-center ${collapsed ? "md:gap-0" : "gap-3"}`}
                >
                  <span className="relative shrink-0">
                    <Icon className="h-4 w-4 transition-colors group-hover:text-amber-400" />
                    {typeof item.badge === "number" && collapsed && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[0.5625rem] font-bold text-stone-950">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className={collapsed ? "md:hidden" : ""}>{item.label}</span>
                </div>
                {!collapsed && typeof item.badge === "number" && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[0.625rem] font-bold text-stone-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User & Logout footer */}
        <div className="border-t border-stone-800 p-4">
          <div
            className={`mb-3 flex items-center ${collapsed ? "md:justify-center" : ""} gap-3`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-800 text-xs font-semibold text-stone-300">
              {user?.email?.charAt(0).toUpperCase() || "A"}
            </div>
            <div
              className={`min-w-0 flex-1 ${collapsed ? "md:hidden" : ""}`}
            >
              <p className="truncate text-xs font-medium text-stone-200">
                {user?.email || "Administrator"}
              </p>
              <p className="text-[0.625rem] text-stone-500 capitalize">
                {user?.role || "admin"}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            title={collapsed ? "Sign Out" : undefined}
            className={`flex w-full items-center justify-center gap-2 rounded-lg border border-stone-800 bg-stone-950/60 px-3 py-2 text-xs font-medium text-stone-400 transition hover:border-red-900/50 hover:bg-red-950/30 hover:text-red-400 ${
              collapsed ? "md:px-0" : ""
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className={collapsed ? "md:hidden" : ""}>Sign Out</span>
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
            <img
              src="/images/brand/logo.webp"
              alt="ReadyCube"
              className="h-10 w-auto shrink-0 object-contain brightness-0 invert"
            />
            <span className="shrink-0 text-[0.6875rem] font-semibold tracking-wide text-gold uppercase">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold transition hover:border-gold/70 hover:bg-gold/20"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5 text-gold/80" />
            </a>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            {/* Keyed by route: navigating away resets a caught error */}
            <AdminErrorBoundary key={location.pathname}>
              <Outlet context={{ onLeadUpdated: () => setNewLeadsCount((c) => Math.max(0, c - 1)) }} />
            </AdminErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  )
}
export default AdminLayout
