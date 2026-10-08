import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "react-router-dom"
import {
  getAdminLeads,
  updateAdminLead,
  deleteAdminLead,
  type AdminLead,
  type PagedLeads,
} from "@/api/admin"
import {
  Inbox,
  Filter,
  Phone,
  Mail,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react"

export function AdminLeads() {
  const [searchParams, setSearchParams] = useSearchParams()
  const currentStatus = searchParams.get("status") || "all"
  const currentPage = Math.max(1, Number(searchParams.get("page") || 1))
  const selectedIdFromUrl = searchParams.get("id")

  const [leadsData, setLeadsData] = useState<PagedLeads | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedLead, setSelectedLead] = useState<AdminLead | null>(null)

  // Drawer edit state
  const [editingStatus, setEditingStatus] = useState<"new" | "contacted" | "closed">("new")
  const [editingNotes, setEditingNotes] = useState("")
  const [savingLead, setSavingLead] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Delete modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let ignore = false
    async function fetchLeads() {
      try {
        const res = await getAdminLeads(currentPage, 25, currentStatus)
        if (!ignore) {
          setLeadsData(res)
          if (selectedIdFromUrl && res.data.length > 0) {
            const found = res.data.find(
              (l) => l._id === selectedIdFromUrl || l.id === selectedIdFromUrl,
            )
            if (found) {
              setSelectedLead(found)
              setEditingStatus(found.status)
              setEditingNotes(found.notes || "")
            }
          }
        }
      } catch {
        // Silently ignore
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    fetchLeads()
    return () => {
      ignore = true
    }
  }, [currentPage, currentStatus, selectedIdFromUrl])

  const refreshLeads = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdminLeads(currentPage, 25, currentStatus)
      setLeadsData(res)
    } finally {
      setLoading(false)
    }
  }, [currentPage, currentStatus])

  // Select a lead for the drawer
  function handleSelectLead(lead: AdminLead) {
    setSelectedLead(lead)
    setEditingStatus(lead.status)
    setEditingNotes(lead.notes || "")
    setSaveSuccess(false)
    setSearchParams((prev) => {
      prev.set("id", lead._id || lead.id)
      return prev
    })
  }

  function handleCloseDrawer() {
    setSelectedLead(null)
    setSearchParams((prev) => {
      prev.delete("id")
      return prev
    })
  }

  // Save status & notes
  async function handleSaveLead() {
    if (!selectedLead) return
    const id = selectedLead._id || selectedLead.id
    setSavingLead(true)
    setSaveSuccess(false)
    try {
      const updated = await updateAdminLead(id, {
        status: editingStatus,
        notes: editingNotes,
      })
      setSelectedLead(updated)
      setSaveSuccess(true)
      // Refresh local list
      setLeadsData((prev) => {
        if (!prev) return null
        return {
          ...prev,
          data: prev.data.map((l) =>
            (l._id || l.id) === id ? { ...l, status: editingStatus, notes: editingNotes } : l,
          ),
        }
      })
      setTimeout(() => setSaveSuccess(false), 2500)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update lead")
    } finally {
      setSavingLead(false)
    }
  }

  // Delete lead
  async function handleDeleteLead(id: string) {
    setDeleting(true)
    try {
      await deleteAdminLead(id)
      setDeleteConfirmId(null)
      if (selectedLead && (selectedLead._id === id || selectedLead.id === id)) {
        handleCloseDrawer()
      }
      refreshLeads()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete lead")
    } finally {
      setDeleting(false)
    }
  }

  function handleFilterChange(status: string) {
    setSearchParams((prev) => {
      if (status === "all") prev.delete("status")
      else prev.set("status", status)
      prev.set("page", "1")
      return prev
    })
  }

  function handlePageChange(newPage: number) {
    setSearchParams((prev) => {
      prev.set("page", String(newPage))
      return prev
    })
  }

  const statuses = [
    { id: "all", label: "All Leads" },
    { id: "new", label: "New", color: "text-amber-400 bg-amber-500/15" },
    { id: "contacted", label: "Contacted", color: "text-blue-400 bg-blue-500/15" },
    { id: "closed", label: "Closed", color: "text-stone-400 bg-stone-800" },
  ]

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-wide text-stone-100">
            Leads &amp; Inquiries
          </h1>
          <p className="mt-1 text-xs text-stone-400">
            Manage quote requests and consultation messages submitted through your website
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900/80 p-1">
          <Filter className="ml-2 h-3.5 w-3.5 text-stone-500" />
          {statuses.map((s) => (
            <button
              key={s.id}
              onClick={() => handleFilterChange(s.id)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                currentStatus === s.id
                  ? "bg-amber-500 text-stone-950 font-semibold"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/50 shadow-xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-800 bg-stone-900/90 text-[0.6875rem] font-medium tracking-wider text-stone-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Project Details</th>
                <th className="px-5 py-3.5">Budget &amp; Timeline</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Received</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 text-stone-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                      <span>Loading inquiries...</span>
                    </div>
                  </td>
                </tr>
              ) : leadsData?.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <Inbox className="mx-auto mb-2 h-8 w-8 text-stone-600" />
                    <span>No inquiries found matching this filter.</span>
                  </td>
                </tr>
              ) : (
                leadsData?.data.map((lead) => (
                  <tr
                    key={lead._id || lead.id}
                    className="cursor-pointer transition hover:bg-stone-800/40"
                    onClick={() => handleSelectLead(lead)}
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-stone-100">{lead.name}</div>
                      <div className="mt-0.5 text-stone-400">{lead.email}</div>
                      {lead.phone && (
                        <div className="mt-0.5 text-[0.6875rem] text-stone-500">{lead.phone}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-stone-200">
                        {lead.projectType || lead.source || "General Inquiry"}
                      </div>
                      {lead.location && (
                        <div className="mt-0.5 text-[0.6875rem] text-stone-400">{lead.location}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-stone-300">{lead.budget || "Not specified"}</div>
                      {lead.timeline && (
                        <div className="mt-0.5 text-[0.6875rem] text-stone-500">{lead.timeline}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.625rem] font-medium capitalize ${
                          lead.status === "new"
                            ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30"
                            : lead.status === "contacted"
                              ? "bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30"
                              : "bg-stone-800 text-stone-400 ring-1 ring-stone-700"
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-stone-400">
                      {new Date(lead.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleSelectLead(lead)}
                          className="rounded bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-300 hover:bg-stone-700 hover:text-stone-100"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(lead._id || lead.id)}
                          className="rounded p-1 text-stone-500 hover:bg-red-950/30 hover:text-red-400"
                          title="Delete inquiry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {leadsData && leadsData.meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-stone-800 bg-stone-900/60 px-5 py-3 text-xs text-stone-400">
            <div>
              Showing Page {leadsData.meta.page} of {leadsData.meta.totalPages} (
              {leadsData.meta.total} total inquiries)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={leadsData.meta.page <= 1}
                onClick={() => handlePageChange(leadsData.meta.page - 1)}
                className="flex items-center gap-1 rounded bg-stone-800 px-2.5 py-1 text-stone-300 hover:bg-stone-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                disabled={leadsData.meta.page >= leadsData.meta.totalPages}
                onClick={() => handlePageChange(leadsData.meta.page + 1)}
                className="flex items-center gap-1 rounded bg-stone-800 px-2.5 py-1 text-stone-300 hover:bg-stone-700 disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Detail Drawer ── */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            onClick={handleCloseDrawer}
            className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
          />

          <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
            <div className="w-screen max-w-lg border-l border-stone-800 bg-stone-950 p-6 shadow-2xl overflow-y-auto">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                <div>
                  <h2 className="font-serif text-xl font-light text-stone-100">
                    Inquiry Details
                  </h2>
                  <p className="text-xs text-stone-400">
                    Received on {new Date(selectedLead.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={handleCloseDrawer}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Contact Actions (Click to Call & Email) */}
              <div className="my-6 grid grid-cols-2 gap-3">
                {selectedLead.phone ? (
                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="flex items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Client</span>
                  </a>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 rounded-lg border border-stone-800 bg-stone-900/50 px-4 py-2.5 text-xs text-stone-500">
                    <Phone className="h-3.5 w-3.5" />
                    <span>No phone provided</span>
                  </div>
                )}

                <a
                  href={`mailto:${selectedLead.email}?subject=Regarding your ReadyCube Modular Inquiry`}
                  className="flex items-center justify-center gap-2 rounded-lg border border-stone-700 bg-stone-900 px-4 py-2.5 text-xs font-semibold text-stone-200 hover:bg-stone-800"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                  <ExternalLink className="h-3 w-3 text-stone-500" />
                </a>
              </div>

              {/* Client Info Grid */}
              <div className="space-y-4 rounded-xl border border-stone-800 bg-stone-900/40 p-4 text-xs">
                <div>
                  <span className="text-[0.6875rem] text-stone-500 uppercase">Client Name</span>
                  <p className="text-sm font-medium text-stone-200">{selectedLead.name}</p>
                </div>
                <div>
                  <span className="text-[0.6875rem] text-stone-500 uppercase">Email</span>
                  <p className="font-mono text-stone-200">{selectedLead.email}</p>
                </div>
                {selectedLead.phone && (
                  <div>
                    <span className="text-[0.6875rem] text-stone-500 uppercase">Phone</span>
                    <p className="font-mono text-stone-200">{selectedLead.phone}</p>
                  </div>
                )}
                {selectedLead.location && (
                  <div>
                    <span className="text-[0.6875rem] text-stone-500 uppercase">Location</span>
                    <p className="text-stone-200">{selectedLead.location}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 border-t border-stone-800/60 pt-3">
                  <div>
                    <span className="text-[0.6875rem] text-stone-500 uppercase">Budget</span>
                    <p className="text-stone-200">{selectedLead.budget || "Not set"}</p>
                  </div>
                  <div>
                    <span className="text-[0.6875rem] text-stone-500 uppercase">Timeline</span>
                    <p className="text-stone-200">{selectedLead.timeline || "Not set"}</p>
                  </div>
                </div>
              </div>

              {/* Message */}
              {selectedLead.message && (
                <div className="mt-5">
                  <span className="text-xs font-medium tracking-wide text-stone-400 uppercase">
                    Client Message
                  </span>
                  <div className="mt-1.5 rounded-xl border border-stone-800 bg-stone-900/60 p-4 text-xs text-stone-300 whitespace-pre-wrap leading-relaxed">
                    {selectedLead.message}
                  </div>
                </div>
              )}

              {/* Management Form: Status & Notes */}
              <div className="mt-6 space-y-4 border-t border-stone-800 pt-5">
                <div>
                  <label className="block text-xs font-medium tracking-wide text-stone-300 uppercase">
                    Inquiry Status
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(["new", "contacted", "closed"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setEditingStatus(status)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition ${
                          editingStatus === status
                            ? status === "new"
                              ? "border-amber-500 bg-amber-500/20 text-amber-300 font-semibold"
                              : status === "contacted"
                                ? "border-blue-500 bg-blue-500/20 text-blue-300 font-semibold"
                                : "border-stone-500 bg-stone-800 text-stone-200 font-semibold"
                            : "border-stone-800 bg-stone-900/40 text-stone-500 hover:text-stone-300"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-stone-300 uppercase">
                    Admin Notes (Internal Follow-up)
                  </label>
                  <textarea
                    rows={4}
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    placeholder="e.g. Called client on Wednesday. Interested in Cube 2 with solar roof option..."
                    className="mt-2 w-full rounded-xl border border-stone-800 bg-stone-900/60 p-3 text-xs text-stone-200 placeholder-stone-600 transition focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/80 focus:outline-none"
                  />
                </div>

                {saveSuccess && (
                  <div className="flex items-center gap-2 rounded-lg bg-emerald-950/40 p-2.5 text-xs text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Inquiry updated successfully</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setDeleteConfirmId(selectedLead._id || selectedLead.id)}
                    className="flex items-center gap-1.5 text-xs text-red-400/80 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Record</span>
                  </button>

                  <button
                    onClick={handleSaveLead}
                    disabled={savingLead}
                    className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-400 disabled:opacity-50"
                  >
                    {savingLead ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setDeleteConfirmId(null)}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-stone-800 bg-stone-900 p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="font-serif text-lg font-light text-stone-100">
                Confirm Deletion
              </h3>
            </div>
            <p className="mt-2 text-xs text-stone-400">
              Are you sure you want to permanently delete this inquiry record? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="rounded-lg border border-stone-800 px-3.5 py-1.5 text-xs text-stone-400 hover:bg-stone-800 hover:text-stone-200"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={() => handleDeleteLead(deleteConfirmId)}
                className="rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default AdminLeads
