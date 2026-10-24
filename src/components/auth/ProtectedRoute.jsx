import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'

/**
 * ProtectedRoute — redirects unauthenticated users to login.
 * Preserves the intended path so we can redirect back after login.
 */
export function ProtectedRoute({ children, requiredRole }) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    const loginPath = requiredRole === 'vendor'
      ? ROUTES.VENDOR_LOGIN
      : ROUTES.CUSTOMER_LOGIN
    return <Navigate to={loginPath} state={{ from: location }} replace />
  }

  // Role check — prevents cross-role access with dedicated Access Denied screen
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to={ROUTES.ACCESS_DENIED} state={{ requiredRole, from: location }} replace />
  }

  return children
}

/**
 * RoleGuard — renders children only if the user has the required role.
 * Falls back to a fallback element or null.
 */
export function RoleGuard({ role, children, fallback = null }) {
  const { profile } = useAuth()
  return profile?.role === role ? children : fallback
}

/**
 * GuestRoute — redirects already-authenticated users away from auth pages.
 */
export function GuestRoute({ children }) {
  const { user, profile, loading } = useAuth()

  if (loading) return null

  if (user && profile) {
    const dest = profile.role === 'vendor'
      ? ROUTES.VENDOR_DASHBOARD
      : ROUTES.CUSTOMER_HOME
    return <Navigate to={dest} replace />
  }

  return children
}
