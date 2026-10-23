import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  User, Package, Heart, MapPin, Sparkles, Truck,
  ArrowRight, ShieldCheck, LogOut, CheckCircle2
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { useWishlist } from '@/hooks/useWishlist'

export default function CustomerDashboard() {
  const { user, profile, signOut } = useAuth()
  const { itemCount: wishlistCount } = useWishlist()
  const [ordersCount, setOrdersCount] = useState(0)

  useEffect(() => {
    if (user) {
      supabase
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('customer_id', user.id)
        .then(({ count }) => {
          setOrdersCount(count || 0)
        })
    }
  }, [user])

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              My Account
            </h1>
            <p className="text-xs text-slate-500">
              Welcome back, {profile?.full_name || 'Customer'}
            </p>
          </div>
          <button
            onClick={signOut}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* ── Grid with Account Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Account Sidebar (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-1 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Account Navigation</p>
              <Link
                to={ROUTES.CUSTOMER_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                <User size={15} className="text-emerald-600" />
                <span>My Profile</span>
              </Link>
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Package size={15} />
                <span>My Orders ({ordersCount})</span>
              </Link>
              <Link
                to={ROUTES.WISHLIST}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Heart size={15} />
                <span>My Wishlist ({wishlistCount})</span>
              </Link>
            </div>
          </aside>

          {/* Main Account Details (Col 9) */}
          <main className="lg:col-span-9 space-y-6">

            {/* Profile Overview Card */}
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-2xl flex items-center justify-center">
                  {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {profile?.full_name || 'Customer Account'}
                  </h2>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                    Verified Customer
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-white/5 text-xs">
                <div>
                  <span className="text-slate-400 block mb-0.5">Contact Phone</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {profile?.phone || 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Account Role</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                    {profile?.role || 'Customer'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 hover:border-emerald-500 transition-all shadow-xs flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-slate-500">Total Orders</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{ordersCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
                  <Package size={20} />
                </div>
              </Link>

              <Link
                to={ROUTES.WISHLIST}
                className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 hover:border-emerald-500 transition-all shadow-xs flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-slate-500">Saved Wishlist</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{wishlistCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
                  <Heart size={20} />
                </div>
              </Link>

              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Security Shield</p>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">Cashfree PG</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
              </div>
            </div>

          </main>

        </div>

      </div>
    </div>
  )
}
