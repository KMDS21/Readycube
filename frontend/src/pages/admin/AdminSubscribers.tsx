import { useState, useEffect } from "react"
import { getAdminSubscribers, type AdminSubscriber } from "@/api/admin"
import { Users, Search, Copy, Check, Calendar, Loader2 } from "lucide-react"

export function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState<AdminSubscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [copiedAll, setCopiedAll] = useState(false)

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const res = await getAdminSubscribers()
        if (!ignore) {
          setSubscribers(res)
        }
      } catch {
        // Silently catch
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [])

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase()),
  )

  function handleCopyAllEmails() {
    const list = filtered.map((s) => s.email).join(", ")
    navigator.clipboard.writeText(list)
    setCopiedAll(true)
    setTimeout(() => setCopiedAll(false), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100">
            Newsletter Subscribers
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Read-only archive of users who subscribed to the ReadyCube newsletter
          </p>
        </div>

        <button
          disabled={filtered.length === 0}
          onClick={handleCopyAllEmails}
          className="flex items-center gap-2 rounded-lg border border-stone-800 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-200 transition hover:bg-stone-800 disabled:opacity-40"
        >
          {copiedAll ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy All Email Addresses</span>
            </>
          )}
        </button>
      </div>

      {/* Search & Count Bar */}
      <div className="flex items-center justify-between rounded-xl border border-stone-800 bg-stone-900/50 p-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-500" />
          <input
            type="text"
            placeholder="Search subscriber email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-stone-800 bg-stone-900 py-1.5 pr-3 pl-8 text-xs text-stone-200 placeholder-stone-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="text-xs text-stone-400">
          Total Subscribers:{" "}
          <strong className="text-stone-200">{filtered.length}</strong>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/50 shadow-xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-800 bg-stone-900/90 text-[0.6875rem] font-medium tracking-wider text-stone-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Email Address</th>
                <th className="px-5 py-3.5">Subscription Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-stone-300">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-stone-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                      <span>Loading subscribers...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-stone-500">
                    <Users className="mx-auto mb-2 h-8 w-8 text-stone-600" />
                    <span>No newsletter subscribers found.</span>
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr key={item._id || item.id} className="transition hover:bg-stone-800/30">
                    <td className="px-5 py-3.5 text-stone-500 font-mono text-[0.6875rem]">
                      {index + 1}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-stone-200">{item.email}</span>
                    </td>
                    <td className="px-5 py-3.5 text-stone-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 text-stone-500" />
                        <span>
                          {item.subscribedAt
                            ? new Date(item.subscribedAt).toLocaleString()
                            : "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(item.email)
                        }}
                        className="rounded bg-stone-800 px-2.5 py-1 text-[0.6875rem] text-stone-300 hover:bg-stone-700 hover:text-stone-100"
                        title="Copy email address"
                      >
                        Copy Email
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
export default AdminSubscribers
