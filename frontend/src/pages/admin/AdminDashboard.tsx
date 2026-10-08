import { useEffect, useState } from "react"
import {
  getAdminLeadsStats,
  getAdminPages,
  getAdminUnits,
  getAdminProjects,
  getAdminStorage,
  type AdminStorage,
} from "@/api/admin"
import { Inbox, Boxes, FolderGit2, FileText, HardDrive } from "lucide-react"

const MB = 1024 * 1024
const toMB = (bytes: number) => (bytes / MB).toFixed(1)

export function AdminDashboard() {
  const [stats, setStats] = useState({
    newLeads: 0,
    totalPages: 0,
    totalUnits: 0,
    totalProjects: 0,
  })
  const [storage, setStorage] = useState<AdminStorage | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function loadData() {
      try {
        const [leadsStats, pages, units, projects, storageStats] =
          await Promise.all([
            getAdminLeadsStats(),
            getAdminPages().catch(() => []),
            getAdminUnits().catch(() => []),
            getAdminProjects().catch(() => []),
            getAdminStorage().catch(() => null),
          ])

        if (mounted) {
          setStats({
            newLeads: leadsStats?.newCount ?? 0,
            totalPages: pages.length,
            totalUnits: units.length,
            totalProjects: projects.length,
          })
          setStorage(storageStats)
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
      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {/* New Inquiries */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 backdrop-blur-md sm:p-5">
          <div className="flex items-center justify-between">
            <span className="truncate text-xs font-medium tracking-wide text-stone-400 uppercase">
              New Inquiries
            </span>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <Inbox className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-light text-stone-100 sm:text-3xl">
              {loading ? "..." : stats.newLeads}
            </span>
            <span className="hidden text-xs text-stone-500 sm:inline">
              awaiting reply
            </span>
          </div>
        </div>

        {/* Units */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 backdrop-blur-md sm:p-5">
          <div className="flex items-center justify-between">
            <span className="truncate text-xs font-medium tracking-wide text-stone-400 uppercase">
              Modular Units
            </span>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <Boxes className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-light text-stone-100 sm:text-3xl">
              {loading ? "..." : stats.totalUnits}
            </span>
            <span className="hidden text-xs text-stone-500 sm:inline">
              models in catalog
            </span>
          </div>
        </div>

        {/* Projects */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 backdrop-blur-md sm:p-5">
          <div className="flex items-center justify-between">
            <span className="truncate text-xs font-medium tracking-wide text-stone-400 uppercase">
              Projects
            </span>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-light text-stone-100 sm:text-3xl">
              {loading ? "..." : stats.totalProjects}
            </span>
            <span className="hidden text-xs text-stone-500 sm:inline">
              showcased works
            </span>
          </div>
        </div>

        {/* Pages */}
        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 backdrop-blur-md sm:p-5">
          <div className="flex items-center justify-between">
            <span className="truncate text-xs font-medium tracking-wide text-stone-400 uppercase">
              Pages
            </span>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-light text-stone-100 sm:text-3xl">
              {loading ? "..." : stats.totalPages}
            </span>
            <span className="hidden text-xs text-stone-500 sm:inline">
              published routes
            </span>
          </div>
        </div>
      </div>

      {/* Storage capacity bar */}
      <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 backdrop-blur-md sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-medium tracking-wide text-stone-400 uppercase">
              Server Storage
            </span>
            <p className="mt-1 text-[0.6875rem] text-stone-500">
              Site image weight against the server's 500 MB space
            </p>
          </div>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300">
            <HardDrive className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-2xl font-light text-stone-100 sm:text-3xl">
            {loading && !storage ? "..." : `${toMB(storage?.usedBytes ?? 0)} MB`}
          </span>
          <span className="text-xs text-stone-500">
            of {toMB(storage?.limitBytes ?? 500 * MB)} MB used
          </span>
          <span
            className={`ml-auto text-xs font-medium ${
              (storage?.percent ?? 0) >= 90
                ? "text-red-400"
                : (storage?.percent ?? 0) >= 70
                  ? "text-amber-400"
                  : "text-gold"
            }`}
          >
            {storage?.percent ?? 0}%
          </span>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-stone-800"
          role="progressbar"
          aria-valuenow={storage?.percent ?? 0}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Server storage usage"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${
              (storage?.percent ?? 0) >= 90
                ? "bg-red-500"
                : (storage?.percent ?? 0) >= 70
                  ? "bg-amber-500"
                  : "bg-gold"
            }`}
            style={{ width: `${storage?.percent ?? 0}%` }}
          />
        </div>
      </div>
    </div>
  )
}
export default AdminDashboard
