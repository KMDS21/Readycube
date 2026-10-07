import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  getAdminLeadsStats,
  getAdminPages,
  getAdminUnits,
  getAdminProjects,
  getAdminLeads,
  type AdminLead,
} from "@/api/admin"
import {
  Inbox,
  Boxes,
  FolderGit2,
  FileText,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
} from "lucide-react"

export function AdminDashboard() {
  const [stats, setStats] = useState({
    newLeads: 0,
    totalPages: 0,
    totalUnits: 0,
    totalProjects: 0,
  })
  const [recentLeads, setRecentLeads] = useState<AdminLead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function loadData() {
      try {
        const [leadsStats, pages, units, projects, leads] = await Promise.all([
          getAdminLeadsStats(),
          getAdminPages().catch(() => []),
          getAdminUnits().catch(() => []),
          getAdminProjects().catch(() => []),
          getAdminLeads(1, 5).catch(() => ({ data: [] })),
        ])

        if (mounted) {
          setStats({
            newLeads: leadsStats?.newCount ?? 0,
            totalPages: pages.length,
            totalUnits: units.length,
            totalProjects: projects.length,
          })
          setRecentLeads(leads.data)
        }
      } catch {
        // Handle error gracefully
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadData()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100 md:text-3xl">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-stone-400">
          Here is an overview of your ReadyCube modular architecture platform.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* New Leads (High Priority) */}
        <div className="relative overflow-hidden rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-amber-300 uppercase">
              New Inquiries
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Inbox className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-light text-stone-100">
              {loading ? "..." : stats.newLeads}
            </span>
            <span className="text-xs text-amber-400">awaiting reply</span>
          </div>
          <Link
            to="/admin/leads"
            className="mt-4 flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
          >
            <span>Open Leads Inbox</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Units */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-stone-400 uppercase">
              Modular Units
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <Boxes className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-light text-stone-100">
              {loading ? "..." : stats.totalUnits}
            </span>
            <span className="text-xs text-stone-500">models in catalog</span>
          </div>
          <Link
            to="/admin/units"
            className="mt-4 flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-stone-200"
          >
            <span>Manage Models</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Projects */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-stone-400 uppercase">
              Projects
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-light text-stone-100">
              {loading ? "..." : stats.totalProjects}
            </span>
            <span className="text-xs text-stone-500">showcased works</span>
          </div>
          <Link
            to="/admin/projects"
            className="mt-4 flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-stone-200"
          >
            <span>Manage Portfolio</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Content Pages */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-stone-400 uppercase">
              Pages
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-light text-stone-100">
              {loading ? "..." : stats.totalPages}
            </span>
            <span className="text-xs text-stone-500">published routes</span>
          </div>
          <Link
            to="/admin/pages"
            className="mt-4 flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-stone-200"
          >
            <span>Page Structure</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Leads Section */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/40 p-6 backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-medium tracking-wide text-stone-200 uppercase">
              Recent Inquiries
            </h2>
          </div>
          <Link
            to="/admin/leads"
            className="text-xs font-medium text-amber-400 hover:text-amber-300"
          >
            View All &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-stone-500">
            Loading recent inquiries...
          </div>
        ) : recentLeads.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            No inquiries received yet. Submissions from the contact and quote forms will appear here.
          </div>
        ) : (
          <div className="divide-y divide-stone-800/60">
            {recentLeads.map((lead) => (
              <div
                key={lead._id || lead.id}
                className="flex items-center justify-between py-3.5 text-xs transition hover:bg-stone-800/20"
              >
                <div className="min-w-0 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-stone-200">{lead.name}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${
                        lead.status === "new"
                          ? "bg-amber-500/20 text-amber-300"
                          : lead.status === "contacted"
                            ? "bg-blue-500/20 text-blue-300"
                            : "bg-stone-800 text-stone-400"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-stone-400">{lead.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-stone-500">
                  <span className="flex items-center gap-1 text-[11px]">
                    <Clock className="h-3 w-3" />
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </span>
                  <Link
                    to={`/admin/leads?id=${lead._id || lead.id}`}
                    className="rounded bg-stone-800 px-2.5 py-1 text-xs text-stone-300 hover:bg-stone-700 hover:text-stone-100"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/admin/settings"
          className="group rounded-xl border border-stone-800 bg-stone-900/40 p-4 transition hover:border-amber-500/40 hover:bg-stone-900/70"
        >
          <div className="flex items-center gap-2 text-stone-200 group-hover:text-amber-400">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-wide uppercase">
              Brand &amp; Themes
            </span>
          </div>
          <p className="mt-1.5 text-xs text-stone-400">
            Update palette colors, company contact details, and site navigation.
          </p>
        </Link>

        <Link
          to="/admin/media"
          className="group rounded-xl border border-stone-800 bg-stone-900/40 p-4 transition hover:border-amber-500/40 hover:bg-stone-900/70"
        >
          <div className="flex items-center gap-2 text-stone-200 group-hover:text-amber-400">
            <Boxes className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-wide uppercase">
              Upload Media
            </span>
          </div>
          <p className="mt-1.5 text-xs text-stone-400">
            Upload floorplans, exterior architectural renders, and interior photography.
          </p>
        </Link>

        <Link
          to="/admin/pages"
          className="group rounded-xl border border-stone-800 bg-stone-900/40 p-4 transition hover:border-amber-500/40 hover:bg-stone-900/70"
        >
          <div className="flex items-center gap-2 text-stone-200 group-hover:text-amber-400">
            <FileText className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-wide uppercase">
              Edit Sections
            </span>
          </div>
          <p className="mt-1.5 text-xs text-stone-400">
            Toggle visibility, reorder layout sections, and publish live content.
          </p>
        </Link>
      </div>
    </div>
  )
}
export default AdminDashboard
