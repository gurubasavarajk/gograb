import React, { useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ShoppingBag, Store, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'

export default function RoleSelection() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, profile, role, loading } = useAuth()
  const forceSelect = searchParams.get('select') === 'true'

  useEffect(() => {
    if (loading) return

    // 1. If returning authenticated user, automatically route to appropriate dashboard
    if (user) {
      const activeRole = role || profile?.role
      if (activeRole === 'vendor') {
        navigate(ROUTES.VENDOR_DASHBOARD, { replace: true })
        return
      }
      if (activeRole === 'customer') {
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
    <div className="min-h-screen bg-[#F4F1E8] text-[#1F2A24] flex flex-col justify-between p-4 sm:p-6 lg:p-10 relative overflow-hidden font-sans">
      {/* Botanical Line-Art Leaves in Corners */}
      <BotanicalFlourish position="top-right" opacity={0.35} />
      <BotanicalFlourish position="bottom-left" opacity={0.25} />

      {/* ── Top Header Bar ── */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between pb-6 border-b border-[#E2DCCB] relative z-10">
        <Logo variant="full" size="sm" asLink={true} to="/" alt="Go Grab" />

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#6B7A70] hidden sm:inline">Already have an account?</span>
          <Link
            to={ROUTES.CUSTOMER_LOGIN}
            className="text-xs font-bold text-[#254336] hover:underline"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-4xl w-full mx-auto my-auto py-8 sm:py-12 space-y-8 text-center relative z-10 animate-fade-in">
        <div className="space-y-4 max-w-2xl mx-auto flex flex-col items-center">
          <div className="p-3 bg-white rounded-2xl shadow-xs border border-[#E2DCCB]/60 inline-flex items-center justify-center">
            <Logo variant="full" size="md" alt="Go Grab" />
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1F2A24] tracking-tight">
            Welcome to Go Grab
          </h1>
          <p className="text-sm sm:text-base text-[#6B7A70] max-w-lg mx-auto leading-relaxed">
            Start Local. Shop Across India. Choose how you would like to proceed today.
          </p>
        </div>

        {/* ── Two Large Equal Cards Side-by-Side ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-left">

          {/* Option 1: Customer Card (Cream Card, Shopping Basket, Forest Green Button) */}
          <div
            onClick={handleSelectCustomer}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleSelectCustomer() }}
            role="button"
            tabIndex={0}
            aria-label="I'm a Customer. Browse and buy from local sellers, no login needed."
            className="group relative bg-[#FAF8F2] border-2 border-[#E2DCCB] hover:border-[#6B8F71] rounded-2xl p-6 sm:p-8 transition-all duration-300 shadow-soft hover:shadow-lift hover:-translate-y-1 cursor-pointer flex flex-col justify-between space-y-6 focus:outline-none focus:ring-4 focus:ring-[#6B8F71]/30 select-none"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E8E0CC] text-[#254336] flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
                <ShoppingBag size={28} />
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                  I'm a Customer
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7A70] mt-2 leading-relaxed">
                  Browse and buy from local sellers, no login needed. Discover authentic crafts, food, textiles, and everyday essentials.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-[#E8E0CC]/60 text-[#254336] font-semibold">
                  ✓ Instant browsing
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#E8E0CC]/60 text-[#254336] font-semibold">
                  ✓ Guest cart enabled
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#E8E0CC]/60 text-[#254336] font-semibold">
                  ✓ No login required
                </span>
              </div>
            </div>

            <button
              type="button"
              tabIndex={-1}
              className="w-full py-3.5 px-5 rounded-xl bg-[#254336] group-hover:bg-[#1D362B] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs group-hover:shadow-sm"
            >
              <span>Explore Marketplace</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Option 2: Vendor Card (Forest Green Card, Storefront Icon, Cream Button) */}
          <div
            onClick={handleSelectVendor}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleSelectVendor() }}
            role="button"
            tabIndex={0}
            aria-label="I'm a Vendor. Sell your products to customers across India."
            className="group relative bg-[#254336] border-2 border-[#1B3127] hover:border-[#6B8F71] text-white rounded-2xl p-6 sm:p-8 transition-all duration-300 shadow-soft hover:shadow-lift hover:-translate-y-1 cursor-pointer flex flex-col justify-between space-y-6 focus:outline-none focus:ring-4 focus:ring-[#6B8F71]/40 select-none"
          >
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 text-[#E8E0CC] flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
                <Store size={28} />
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF8F2]">
                  I'm a Vendor
                </h2>
                <p className="text-xs sm:text-sm text-[#E8E0CC]/90 mt-2 leading-relaxed">
                  Sell your products to customers across India. Manage inventory, orders, storefront identity, and local delivery.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#FAF8F2] font-semibold">
                  ✓ Verified local store
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#FAF8F2] font-semibold">
                  ✓ Direct customer reach
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#FAF8F2] font-semibold">
                  ✓ Secure seller portal
                </span>
              </div>
            </div>

            <button
              type="button"
              tabIndex={-1}
              className="w-full py-3.5 px-5 rounded-xl bg-[#E8E0CC] group-hover:bg-[#D9CEB2] text-[#254336] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <span>Vendor Login & Portal</span>
              <ArrowRight size={16} />
            </button>
          </div>

        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="max-w-5xl w-full mx-auto text-center pt-6 border-t border-[#E2DCCB] text-xs text-[#6B7A70] relative z-10">
        <p>© 2026 Go Grab. All rights reserved. Supporting neighborhood sellers & artisans across India.</p>
      </footer>
    </div>
  )
}
