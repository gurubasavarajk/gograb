import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShieldAlert, ArrowLeft, Store, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import BotanicalFlourish from '@/components/common/BotanicalDecoration'

export default function AccessDenied() {
  const { user, profile, signOut, isVendor } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const requiredRole = location.state?.requiredRole || 'different'

  const handleSignOutAndSwitch = async () => {
    await signOut()
    localStorage.removeItem('gograb_last_role')
    navigate(requiredRole === 'vendor' ? ROUTES.VENDOR_LOGIN : ROUTES.CUSTOMER_LOGIN)
  }

  return (
    <div className="min-h-screen bg-[#F4F1E8] flex items-center justify-center p-4 sm:p-6 text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="relative max-w-md w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft text-center space-y-6 overflow-hidden">
        <BotanicalFlourish position="top-right" opacity={0.2} />

        <div className="w-16 h-16 rounded-2xl bg-[#E8E0CC]/60 text-[#254336] mx-auto flex items-center justify-center shadow-xs border border-[#E2DCCB]">
          <ShieldAlert size={32} />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold text-[#1F2A24]">
            Access Restricted
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] leading-relaxed">
            {requiredRole === 'vendor'
              ? 'This section is reserved exclusively for registered vendors and storekeepers. You are currently browsing with a customer account.'
              : 'This section is reserved for customer accounts. Please switch accounts to continue.'}
          </p>
        </div>

        {user && (
          <div className="p-3.5 rounded-2xl bg-white border border-[#E2DCCB] text-xs text-left">
            <p className="text-[#6B7A70]">Current Active Session:</p>
            <p className="font-bold text-[#1F2A24] truncate mt-0.5">{profile?.full_name || user.email}</p>
            <span className="inline-block text-[10px] text-[#254336] bg-[#E8E0CC] font-bold px-2 py-0.5 rounded-full uppercase mt-1">
              Role: {profile?.role || 'Customer'}
            </span>
          </div>
        )}

        <div className="space-y-2.5 pt-2">
          {requiredRole === 'vendor' ? (
            <button
              type="button"
              onClick={handleSignOutAndSwitch}
              className="w-full py-3.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <Store size={15} />
              <span>Sign In with Vendor Account</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignOutAndSwitch}
              className="w-full py-3.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <ShoppingBag size={15} />
              <span>Sign In with Customer Account</span>
            </button>
          )}

          <Link
            to={isVendor ? ROUTES.VENDOR_DASHBOARD : ROUTES.CUSTOMER_HOME}
            className="w-full py-3 px-4 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold text-[#1F2A24] hover:bg-[#FAF8F2] flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
          >
            <ArrowLeft size={14} />
            <span>Return to {isVendor ? 'Vendor Portal' : 'Customer Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
