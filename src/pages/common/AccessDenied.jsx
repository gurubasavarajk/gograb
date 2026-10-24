import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShieldAlert, ArrowLeft, LogOut, Store, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'

export default function AccessDenied() {
  const { user, profile, signOut, isVendor, isCustomer } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const requiredRole = location.state?.requiredRole || 'different'

  const handleSignOutAndSwitch = async () => {
    await signOut()
    localStorage.removeItem('gograb_last_role')
    navigate(requiredRole === 'vendor' ? ROUTES.VENDOR_LOGIN : ROUTES.CUSTOMER_LOGIN)
  }

  return (
    <div className="min-h-screen bg-[#F5F6F2] dark:bg-[#090a0f] flex items-center justify-center p-4 sm:p-6 text-slate-900 dark:text-slate-100">
      <div className="max-w-md w-full bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 mx-auto flex items-center justify-center shadow-xs">
          <ShieldAlert size={32} />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {requiredRole === 'vendor'
              ? 'This section is reserved exclusively for registered vendors and merchants. You are currently browsing with a customer account.'
              : 'This section is reserved for customer accounts. Please switch accounts to continue.'}
          </p>
        </div>

        {user && (
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-left">
            <p className="text-slate-400">Current Session:</p>
            <p className="font-bold text-slate-900 dark:text-white truncate">{profile?.full_name || user.email}</p>
            <p className="text-[11px] text-[#6B8F71] font-semibold uppercase mt-0.5">Role: {profile?.role || 'Guest'}</p>
          </div>
        )}

        <div className="space-y-2.5 pt-2">
          {requiredRole === 'vendor' ? (
            <button
              onClick={handleSignOutAndSwitch}
              className="w-full py-3 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <Store size={15} />
              <span>Sign In with Vendor Account</span>
            </button>
          ) : (
            <button
              onClick={handleSignOutAndSwitch}
              className="w-full py-3 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <ShoppingBag size={15} />
              <span>Sign In with Customer Account</span>
            </button>
          )}

          <Link
            to={isVendor ? ROUTES.VENDOR_DASHBOARD : ROUTES.CUSTOMER_HOME}
            className="w-full py-2.5 px-4 rounded-xl border border-[#E2E5DF] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Return to {isVendor ? 'Vendor Dashboard' : 'Customer Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
