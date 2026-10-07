import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react"
import { useNavigate, useLocation } from "react-router-dom"
import {
  getAdminMe,
  loginAdmin,
  logoutAdmin,
  type AdminUser,
  AUTH_EXPIRED_EVENT,
} from "@/api/admin"

interface AdminAuthContextValue {
  user: AdminUser | null
  isLoading: boolean
  error: string | null
  login: (credentials: { email: string; password: string }) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  sessionWarning: boolean
  dismissSessionWarning: () => void
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)

// 30 minute idle timeout in ms, warning at 28 minutes
const IDLE_TIMEOUT_MS = 30 * 60 * 1000
const WARNING_BEFORE_MS = 2 * 60 * 1000
const WARNING_TIMEOUT_MS = IDLE_TIMEOUT_MS - WARNING_BEFORE_MS // 28 minutes

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sessionWarning, setSessionWarning] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()

  const warningTimerRef = useRef<number | null>(null)
  const expiryTimerRef = useRef<number | null>(null)

  // Enforce noindex for all admin pages
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]')
    const created = !meta
    if (!meta) {
      meta = document.createElement("meta")
      meta.setAttribute("name", "robots")
      document.head.appendChild(meta)
    }
    const prevContent = meta.getAttribute("content")
    meta.setAttribute("content", "noindex, nofollow")

    return () => {
      if (created && meta && meta.parentNode) {
        meta.parentNode.removeChild(meta)
      } else if (meta && prevContent !== null) {
        meta.setAttribute("content", prevContent)
      }
    }
  }, [])

  // Timer reset helper
  const resetIdleTimers = useCallback(() => {
    if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current)
    if (expiryTimerRef.current) window.clearTimeout(expiryTimerRef.current)

    setSessionWarning(false)

    // Only set timers if user is logged in
    warningTimerRef.current = window.setTimeout(() => {
      setSessionWarning(true)
    }, WARNING_TIMEOUT_MS)

    expiryTimerRef.current = window.setTimeout(() => {
      setUser(null)
      setSessionWarning(false)
      navigate("/admin/login?expired=1", { replace: true })
    }, IDLE_TIMEOUT_MS)
  }, [navigate])

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current)
      if (expiryTimerRef.current) window.clearTimeout(expiryTimerRef.current)
    }
  }, [])

  // Check auth state on mount
  useEffect(() => {
    let mounted = true
    async function checkAuth() {
      try {
        const res = await getAdminMe()
        if (mounted && res?.user) {
          setUser(res.user)
          resetIdleTimers()
        }
      } catch {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }
    checkAuth()
    return () => {
      mounted = false
    }
  }, [resetIdleTimers])

  // Listen for 401 auth expired events from api/admin
  useEffect(() => {
    function handleAuthExpired() {
      setUser(null)
      setSessionWarning(false)
      if (!location.pathname.includes("/admin/login")) {
        navigate("/admin/login?expired=1", { replace: true })
      }
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    }
  }, [navigate, location])

  // Extend / renew session
  const refreshSession = useCallback(async () => {
    try {
      const res = await getAdminMe()
      if (res?.user) {
        setUser(res.user)
        resetIdleTimers()
      }
    } catch {
      setUser(null)
      navigate("/admin/login?expired=1", { replace: true })
    }
  }, [resetIdleTimers, navigate])

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      setError(null)
      try {
        const res = await loginAdmin(credentials)
        if (res?.user) {
          setUser(res.user)
          resetIdleTimers()
          navigate("/admin", { replace: true })
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Invalid credentials"
        setError(msg)
        throw err
      }
    },
    [navigate, resetIdleTimers],
  )

  const logout = useCallback(async () => {
    try {
      await logoutAdmin()
    } finally {
      setUser(null)
      setSessionWarning(false)
      if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current)
      if (expiryTimerRef.current) window.clearTimeout(expiryTimerRef.current)
      navigate("/admin/login", { replace: true })
    }
  }, [navigate])

  const dismissSessionWarning = useCallback(() => {
    setSessionWarning(false)
  }, [])

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        login,
        logout,
        refreshSession,
        sessionWarning,
        dismissSessionWarning,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider")
  }
  return ctx
}
