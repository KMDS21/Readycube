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
  AdminApiError,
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

// 30 minute inactivity timeout in ms, warning at 28 minutes
const IDLE_TIMEOUT_MS = 30 * 60 * 1000
const WARNING_BEFORE_MS = 2 * 60 * 1000
const WARNING_TIMEOUT_MS = IDLE_TIMEOUT_MS - WARNING_BEFORE_MS // 28 minutes

// User activity that counts as "not idle" (admin routes only)
const ACTIVITY_EVENTS = [
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
] as const

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sessionWarning, setSessionWarning] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()

  // Everything admin-scoped: the public site must never run session logic.
  const isAdminPath = location.pathname.startsWith("/admin")

  const warningTimerRef = useRef<number | null>(null)
  const expiryTimerRef = useRef<number | null>(null)
  const userRef = useRef<AdminUser | null>(null)
  const isAdminPathRef = useRef(false)
  const hadSessionRef = useRef(false)

  const setUserState = useCallback((next: AdminUser | null) => {
    userRef.current = next
    setUser(next)
  }, [])

  // Keep the path ref current before any effect reads it
  useEffect(() => {
    isAdminPathRef.current = isAdminPath
  }, [isAdminPath])

  // noindex only while inside /admin — the public site stays indexable
  useEffect(() => {
    if (!isAdminPath) return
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
  }, [isAdminPath])

  // Pure timer handle cleanup — no React state (safe to call from effects)
  const clearTimerHandles = useCallback(() => {
    if (warningTimerRef.current) {
      window.clearTimeout(warningTimerRef.current)
      warningTimerRef.current = null
    }
    if (expiryTimerRef.current) {
      window.clearTimeout(expiryTimerRef.current)
      expiryTimerRef.current = null
    }
  }, [])

  // Arm warning + expiry timers (pure — only touches window timers)
  const armIdleTimers = useCallback(() => {
    clearTimerHandles()
    if (!userRef.current || !isAdminPathRef.current) return

    warningTimerRef.current = window.setTimeout(() => {
      setSessionWarning(true)
    }, WARNING_TIMEOUT_MS)

    expiryTimerRef.current = window.setTimeout(() => {
      setUserState(null)
      clearTimerHandles()
      setSessionWarning(false)
      if (hadSessionRef.current && isAdminPathRef.current) {
        navigate("/admin/login?expired=1", { replace: true })
      }
    }, IDLE_TIMEOUT_MS)
  }, [clearTimerHandles, navigate, setUserState])

  // Event-handler variant: also hides any visible warning banner
  const resetIdleTimers = useCallback(() => {
    setSessionWarning(false)
    armIdleTimers()
  }, [armIdleTimers])

  const clearIdleTimers = useCallback(() => {
    clearTimerHandles()
    setSessionWarning(false)
  }, [clearTimerHandles])

  // Session lifecycle: timers run only while an admin session exists on an
  // admin route. Leaving /admin (or logging out) always clears them, so the
  // public site can never be redirected by session expiry.
  useEffect(() => {
    if (user && isAdminPath) {
      armIdleTimers()
    } else {
      clearTimerHandles()
    }
    return clearTimerHandles
  }, [user, isAdminPath, armIdleTimers, clearTimerHandles])

  // Real inactivity tracking: any activity inside /admin restarts the clock
  useEffect(() => {
    if (!user || !isAdminPath) return
    const onActivity = () => resetIdleTimers()
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, onActivity, {
        passive: true,
        capture: true,
      })
    }
    return () => {
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, onActivity, { capture: true })
      }
    }
  }, [user, isAdminPath, resetIdleTimers])

  // Validate the session only when entering /admin. Public loads make no
  // auth request at all (no 401, no redirect, no expired banner).
  useEffect(() => {
    if (!isAdminPath) return
    let mounted = true
    async function checkAuth() {
      try {
        // Silent: never dispatch AUTH_EXPIRED_EVENT for the bootstrap probe
        const res = await getAdminMe({ suppressAuthEvent: true })
        if (mounted && res?.user) {
          hadSessionRef.current = true
          setIsLoading(false)
          setSessionWarning(false)
          setUserState(res.user)
        } else if (mounted) {
          setIsLoading(false)
          setSessionWarning(false)
        }
      } catch (err: unknown) {
        if (!mounted) return
        setUserState(null)
        setIsLoading(false)
        setSessionWarning(false)
        // Returning admin with a dead cookie gets the expired banner;
        // a first-ever visitor just gets redirected to the plain login.
        if (
          err instanceof AdminApiError &&
          err.status === 401 &&
          hadSessionRef.current
        ) {
          navigate("/admin/login?expired=1", { replace: true })
        }
      }
    }
    checkAuth()
    return () => {
      mounted = false
    }
  }, [isAdminPath, navigate, setUserState])

  // 401s from admin calls: end the session, but only ever navigate away
  // from an admin route (never from the public site).
  useEffect(() => {
    function handleAuthExpired() {
      setUserState(null)
      clearIdleTimers()
      if (isAdminPathRef.current && !location.pathname.includes("/admin/login")) {
        navigate("/admin/login?expired=1", { replace: true })
      }
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    }
  }, [navigate, location.pathname, clearIdleTimers, setUserState])

  // Extend / renew session (admin routes only, "Stay Signed In")
  const refreshSession = useCallback(async () => {
    try {
      const res = await getAdminMe()
      if (res?.user) {
        hadSessionRef.current = true
        setUserState(res.user)
        resetIdleTimers()
      }
    } catch {
      setUserState(null)
      clearIdleTimers()
      navigate("/admin/login?expired=1", { replace: true })
    }
  }, [resetIdleTimers, clearIdleTimers, navigate, setUserState])

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      setError(null)
      try {
        const res = await loginAdmin(credentials)
        if (res?.user) {
          hadSessionRef.current = true
          setUserState(res.user)
          resetIdleTimers()
          navigate("/admin", { replace: true })
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Invalid credentials"
        setError(msg)
        throw err
      }
    },
    [navigate, resetIdleTimers, setUserState],
  )

  const logout = useCallback(async () => {
    try {
      await logoutAdmin()
    } finally {
      hadSessionRef.current = false
      setUserState(null)
      clearIdleTimers()
      navigate("/admin/login", { replace: true })
    }
  }, [navigate, clearIdleTimers, setUserState])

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
