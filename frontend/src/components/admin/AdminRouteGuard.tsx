import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAdminAuth } from "@/context/AdminAuthContext"

export function AdminRouteGuard() {
  const { user, isLoading } = useAdminAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="admin-root flex min-h-screen items-center justify-center bg-stone-950 text-stone-200">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          <p className="text-sm font-medium tracking-wide text-stone-400">
            Checking authentication...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
