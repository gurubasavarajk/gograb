import { useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ShoppingBag, Store, ArrowRight, ShieldCheck, Sparkles, Navigation } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'

export default function RoleSelection() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, profile, loading, isVendor, isCustomer } = useAuth()
  const forceSelect = searchParams.get('select') === 'true'

  useEffect(() => {
    if (loading) return

    // 1. If returning authenticated user, automatically route to appropriate dashboard
    if (user && profile) {
      if (profile.role === 'vendor') {
        navigate(ROUTES.VENDOR_DASHBOARD, { replace: true })
        return
      }
      if (profile.role === 'customer') {
        navigate(ROUTES.CUSTOMER_HOME, { replace: true })
        return
      }
    }

    // 2. If returning guest with saved role and not explicitly requesting role selection
    if (!forceSelect) {
      const savedRole = localStorage.getItem('gograb_last_role')
      if (savedRole === 'customer') {
        navigate(ROUTES.CUSTOMER_HOME, { replace: true })
        return
      }
      if (savedRole === 'vendor') {
        navigate(ROUTES.VENDOR_LOGIN, { replace: true })
        return
      }
    }
  }, [user, profile, loading, forceSelect, navigate])

  const handleSelectCustomer = () => {
    localStorage.setItem('gograb_last_role', 'customer')
    navigate(ROUTES.CUSTOMER_HOME)
  }

  const handleSelectVendor = () => {
    localStorage.setItem('gograb_last_role', 'vendor')
    navigate(ROUTES.VENDOR_LOGIN)
  }

  return (
    <div className="min-h-screen bg-[#F5F6F2] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-10">
      {/* ── Top Header Bar ── */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between pb-6 border-b border-[#E2E5DF] dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#254336] flex items-center justify-center text-white font-serif font-black text-xl shadow-md">
            G
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#254336] dark:text-white leading-none">
              Go<span className="text-[#6B8F71]">Grab</span>
            </span>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mt-0.5">
              Local Enterprise Marketplace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 hidden sm:inline">Already have a customer account?</span>
          <Link
            to={ROUTES.CUSTOMER_LOGIN}
            className="text-xs font-bold text-[#254336] hover:underline"
          >
            Customer Sign In
          </Link>
        </div>
      </header>

      {/* ── Main Role Selection Content ── */}
      <main className="max-w-4xl w-full mx-auto my-auto py-10 space-y-8 text-center animate-fade-in">
        <div className="space-y-3 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#DDE5DE] text-[#254336]">
            <Sparkles size={13} />
            <span>Welcome to Go Grab</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#254336] dark:text-white leading-tight">
            How would you like to continue?
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Choose whether you are shopping from verified neighborhood sellers or managing your own local enterprise storefront.
          </p>
        </div>

        {/* ── Two Large Role Option Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-left">

          {/* Option 1: Customer Card */}
          <div
            onClick={handleSelectCustomer}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleSelectCustomer() }}
            role="button"
            tabIndex={0}
            className="group relative bg-white dark:bg-[#141724] border-2 border-[#E2E5DF] dark:border-white/10 hover:border-[#254336] rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl cursor-pointer flex flex-col justify-between space-y-6 focus:outline-none focus:ring-4 focus:ring-[#254336]/20"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#DDE5DE] text-[#254336] flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs">
                <ShoppingBag size={28} />
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#6B8F71] uppercase tracking-wider block mb-1">
                  Shoppers & Buyers
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#254336] dark:text-white">
                  I'm a Customer
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Discover authentic local products, compare neighborhood shops, and order for doorstep delivery or convenient in-store pickup.
                </p>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium">
                  ✓ Instant browsing
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium">
                  ✓ No login required
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium">
                  ✓ Same-day pickup
                </span>
              </div>
            </div>

            <button
              type="button"
              className="w-full py-3.5 px-5 rounded-2xl bg-[#254336] group-hover:bg-[#1e362c] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
            >
              <span>Start Shopping as Customer</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Option 2: Vendor Card */}
          <div
            onClick={handleSelectVendor}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleSelectVendor() }}
            role="button"
            tabIndex={0}
            className="group relative bg-white dark:bg-[#141724] border-2 border-[#E2E5DF] dark:border-white/10 hover:border-[#6B8F71] rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl cursor-pointer flex flex-col justify-between space-y-6 focus:outline-none focus:ring-4 focus:ring-[#6B8F71]/20"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F2EAE1] text-[#A66E38] flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs">
                <Store size={28} />
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#A66E38] uppercase tracking-wider block mb-1">
                  Local Merchants & Artisans
                </span>
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  I'm a Vendor
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Create your public digital storefront, manage products & inventory, process orders, and reach customers across your city.
                </p>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium">
                  ✓ Public storefront
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium">
                  ✓ QR standee generator
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-medium">
                  ✓ Real-time sales analytics
                </span>
              </div>
            </div>

            <button
              type="button"
              className="w-full py-3.5 px-5 rounded-2xl bg-[#1e293b] group-hover:bg-slate-900 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
            >
              <span>Sign In as Vendor (Login Required)</span>
              <ArrowRight size={16} />
            </button>
          </div>

        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="max-w-5xl w-full mx-auto pt-6 border-t border-[#E2E5DF] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <p>© {new Date().getFullYear()} Go Grab Multi-Vendor Marketplace. Empowering Indian Small Enterprises.</p>
        <div className="flex items-center gap-4">
          <Link to={ROUTES.SHOPS} className="hover:text-[#254336]">Browse Shops</Link>
          <Link to={ROUTES.VENDOR_SIGNUP} className="hover:text-[#254336]">Register New Shop</Link>
        </div>
      </footer>
    </div>
  )
}
