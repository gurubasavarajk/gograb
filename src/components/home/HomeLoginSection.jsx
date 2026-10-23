import { Link } from 'react-router-dom'
import { LogIn, UserPlus, Store, Package, Heart, MapPin, BarChart3, ShieldCheck, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'

export default function HomeLoginSection() {
  const { user, profile, isCustomer, isVendor } = useAuth()

  if (!user) {
    return (
      <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-white/5">
          
          {/* Customer Sign-In Prompt */}
          <div className="space-y-3 md:pr-6">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <LogIn size={20} />
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Sign in for your best experience
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track orders, get neighborhood shop recommendations, and earn loyalty points
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={ROUTES.CUSTOMER_LOGIN}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs"
              >
                Sign In Securely
              </Link>
              <span className="text-xs text-slate-400">or</span>
              <Link
                to={ROUTES.CUSTOMER_SIGNUP}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>New customer? Start here</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* Local Enterprise / Vendor CTA */}
          <div className="space-y-3 pt-4 md:pt-0 md:pl-6">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
                <Store size={20} />
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Sell online as a local enterprise
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Get your unique Vendor ID, 0% commission first 30 days, and reach neighborhood buyers
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={ROUTES.VENDOR_SIGNUP}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs transition-colors shadow-xs"
              >
                Register Your Store
              </Link>
              <Link
                to={ROUTES.VENDOR_LOGIN}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
              >
                Vendor Sign In
              </Link>
            </div>
          </div>

        </div>
      </div>
    )
  }

  // Authenticated State
  return (
    <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Welcome Text */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-sm">
            {profile?.full_name?.charAt(0) || user.email?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Welcome back, {profile?.full_name || profile?.business_name || user.email?.split('@')[0]}!</span>
              {isVendor && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                  Seller
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isVendor
                ? 'Your store is active. Manage inventory and live orders from your console.'
                : 'Browse verified neighborhood stores and enjoy fast hyperlocal delivery.'}
            </p>
          </div>
        </div>

        {/* Quick Nav Shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          {isCustomer ? (
            <>
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <Package size={14} className="text-emerald-600" />
                <span>My Orders</span>
              </Link>
              <Link
                to={ROUTES.WISHLIST}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <Heart size={14} className="text-rose-500" />
                <span>Wishlist</span>
              </Link>
              <Link
                to={ROUTES.SAVED_ADDRESSES}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <MapPin size={14} className="text-blue-500" />
                <span>Saved Addresses</span>
              </Link>
            </>
          ) : isVendor ? (
            <>
              <Link
                to={ROUTES.VENDOR_DASHBOARD}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors shadow-xs"
              >
                <BarChart3 size={14} />
                <span>Vendor Dashboard</span>
              </Link>
              <Link
                to={ROUTES.VENDOR_ADD_PRODUCT}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <Package size={14} className="text-emerald-600" />
                <span>Add Product</span>
              </Link>
              <Link
                to={ROUTES.VENDOR_ORDERS}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <Store size={14} className="text-blue-500" />
                <span>Orders</span>
              </Link>
            </>
          ) : null}
        </div>

      </div>
    </div>
  )
}
