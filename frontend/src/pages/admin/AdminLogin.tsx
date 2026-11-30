import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { useAdminAuth } from "@/context/AdminAuthContext"
import { Lock, Mail, AlertCircle, ArrowRight } from "lucide-react"

export function AdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [searchParams] = useSearchParams()
  const isExpired = searchParams.get("expired") === "1"

  const { login } = useAdminAuth()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!email.trim() || !password) {
      setFormError("Please enter both email and password")
      return
    }

    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Invalid email or password",
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-root flex min-h-screen items-center justify-center bg-stone-950 px-4 py-12 text-stone-100">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <img
              src="/images/brand/logo.webp"
              alt="ReadyCube"
              className="h-14 w-auto shrink-0 object-contain brightness-0 invert"
            />
            <span className="text-sm font-semibold tracking-wider text-amber-500 uppercase">
              Admin Panel
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-400">
            Sign in to manage modular units, projects, and leads
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-8 shadow-2xl backdrop-blur-xl">
          {/* Session expired alert */}
          {isExpired && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="font-medium">Session Expired</p>
                <p className="mt-0.5 text-amber-400/80">
                  Your session expired due to 30 minutes of inactivity. Please
                  log in again.
                </p>
              </div>
            </div>
          )}

          {/* Form error alert */}
          {formError && (
            <div className="mb-6 flex items-center gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium tracking-wide text-stone-300 uppercase"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@readycube.com"
                  className="w-full rounded-lg border border-stone-800 bg-stone-950/80 py-2.5 pr-4 pl-9 text-sm text-stone-100 placeholder-stone-600 transition focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/80 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium tracking-wide text-stone-300 uppercase"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-stone-800 bg-stone-950/80 py-2.5 pr-4 pl-9 text-sm text-stone-100 placeholder-stone-600 transition focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/80 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-stone-950 border-t-transparent" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-8 text-center text-xs text-stone-600">
          ReadyCube Modular Architecture &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}
export default AdminLogin
