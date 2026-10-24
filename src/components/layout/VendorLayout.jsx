import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingBag, Boxes, BarChart3,
  MessageSquare, Star, Settings, Bell, Search, Menu, X,
  LogOut, HelpCircle, Store, ChevronDown, User, ShieldCheck, Repeat
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/common/Logo'
import { Avatar, SearchBar } from '@/components/ui'
import toast from 'react-hot-toast'

export default function VendorLayout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, profile, signOut } = useAuth()

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const vendorName = profile?.full_name || 'Store Owner'
  const shopName = profile?.business_name || profile?.guild || 'Go Grab Partner Store'

  const navItems = [
    { label: 'Dashboard', path: ROUTES.VENDOR_DASHBOARD, icon: LayoutDashboard },
    { label: 'Products', path: ROUTES.VENDOR_PRODUCTS, icon: Package },
    { label: 'Orders', path: ROUTES.VENDOR_ORDERS, icon: ShoppingBag },
    { label: 'Inventory', path: ROUTES.VENDOR_INVENTORY, icon: Boxes },
    { label: 'Analytics', path: ROUTES.VENDOR_ANALYTICS, icon: BarChart3 },
    { label: 'Messages', path: ROUTES.VENDOR_INQUIRIES, icon: MessageSquare },
    { label: 'Reviews', path: `${ROUTES.VENDOR_STOREFRONT}#reviews`, icon: Star },
    { label: 'Settings', path: ROUTES.VENDOR_STOREFRONT, icon: Settings },
  ]

  const handleSignOut = async () => {
    await signOut()
    localStorage.removeItem('gograb_last_role')
    navigate(ROUTES.HOME)
  }

  const handleSearch = (q) => {
    if (q?.trim()) {
      navigate(`${ROUTES.VENDOR_PRODUCTS}?q=${encodeURIComponent(q.trim())}`)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#1F2A24] font-sans flex flex-col md:flex-row selection:bg-[#6B8F71]/30">

      {/* ── Desktop Left Sidebar (Slightly Darker Beige #EDE8DC) ── */}
      <aside className="hidden md:flex w-64 bg-[#EDE8DC] border-r border-[#E2DCCB] min-h-screen flex-col justify-between p-5 shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          {/* Logo Block */}
          <div className="px-2 pt-2">
            <Logo variant="horizontal" size="md" asLink={true} to={ROUTES.VENDOR_DASHBOARD} alt="Go Grab" />
          </div>

          {/* Navigation Items with Sage-Tinted Active Highlight */}
          <nav aria-label="Vendor Portal Navigation" className="space-y-1.5 pt-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path ||
                (item.path.includes('#') && location.pathname === item.path.split('#')[0])

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#6B8F71]/25 text-[#254336] shadow-xs'
                      : 'text-[#6B7A70] hover:bg-[#FAF8F2] hover:text-[#1F2A24]'
                  }`}
                >
                  <Icon
                    size={17}
                    className={`transition-colors ${isActive ? 'text-[#254336]' : 'text-[#6B7A70]'}`}
                  />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Bottom: "Need Help? Contact Support" Card */}
        <div className="pt-6 border-t border-[#E2DCCB]/80 space-y-3">
          <div className="bg-[#FAF8F2] p-4 rounded-2xl border border-[#E2DCCB] space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold text-[#254336]">
              <HelpCircle size={15} className="text-[#6B8F71]" />
              <span>Need Help?</span>
            </div>
            <p className="text-[11px] text-[#6B7A70] leading-snug">
              Have questions about inventory, payouts or orders?
            </p>
            <a
              href="mailto:support@gograb.in"
              className="mt-1 block text-center py-1.5 rounded-xl bg-[#254336] text-white text-[11px] font-bold hover:bg-[#1D362B] transition-colors shadow-2xs"
            >
              Contact Support
            </a>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#6B7A70] px-2">
            <span>Go Grab v2.4</span>
            <Link to="/?select=true" className="hover:text-[#254336] flex items-center gap-1 font-semibold">
              <Repeat size={11} /> Switch Role
            </Link>
          </div>
        </div>
      </aside>

      {/* ── Right Content Area with Top Bar ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Bar (Pill Search, Notification Bell, Avatar Dropdown) */}
        <header className="sticky top-0 z-30 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#E2DCCB] shadow-soft">
          <div className="px-4 sm:px-8 h-18 flex items-center justify-between gap-4">

            {/* Mobile Hamburger Toggle & Brand Logo */}
            <div className="flex items-center gap-3 md:hidden">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open vendor drawer"
                className="p-2 rounded-xl text-[#254336] hover:bg-[#E8E0CC]/50"
              >
                <Menu size={22} />
              </button>
              <GoGrabLogo variant="vendor" size="sm" />
            </div>

            {/* Desktop Pill Search */}
            <div className="hidden sm:flex flex-1 max-w-md">
              <SearchBar
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onSearch={handleSearch}
                placeholder="Search vendor orders, products, SKU..."
                size="md"
              />
            </div>

            {/* Right: Notification Bell & Avatar Profile Dropdown */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Notification Bell with indicator */}
              <button
                type="button"
                onClick={() => toast('No new unread store notifications', { icon: '🔔' })}
                aria-label="Notifications"
                className="relative p-2.5 rounded-full bg-[#E8E0CC]/50 hover:bg-[#E8E0CC] text-[#254336] transition-colors cursor-pointer"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F78B83]" />
              </button>

              {/* View Live Store Shortcut */}
              <Link
                to={profile?.slug ? `/shop/${profile.slug}` : ROUTES.CUSTOMER_HOME}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8E0CC]/50 hover:bg-[#E8E0CC] text-[#254336] text-xs font-bold transition-colors"
                title="Open live customer view of your shop"
              >
                <Store size={14} />
                <span>View Store</span>
              </Link>

              {/* Avatar with Vendor Name and Shop Name */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-3 p-1 rounded-full hover:ring-2 hover:ring-[#6B8F71]/30 transition-all cursor-pointer text-left"
                >
                  <Avatar name={vendorName} size="md" />
                  <div className="hidden sm:block leading-tight">
                    <p className="text-xs font-bold text-[#1F2A24] truncate max-w-[130px]">{vendorName}</p>
                    <p className="text-[11px] text-[#6B7A70] truncate max-w-[130px]">{shopName}</p>
                  </div>
                  <ChevronDown size={14} className="text-[#6B7A70] hidden sm:block" />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-lift p-2 z-50 animate-slide-up"
                    onMouseLeave={() => setProfileDropdownOpen(false)}
                  >
                    <div className="p-2 border-b border-[#E2DCCB]/60 mb-1">
                      <p className="text-xs font-bold text-[#1F2A24] truncate">{vendorName}</p>
                      <p className="text-[11px] text-[#6B7A70] truncate">{shopName}</p>
                    </div>

                    <Link
                      to={ROUTES.VENDOR_STOREFRONT}
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
                    >
                      <Store size={14} className="text-[#6B8F71]" />
                      <span>Store Settings</span>
                    </Link>

                    <Link
                      to="/?select=true"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
                    >
                      <Repeat size={14} className="text-[#6B8F71]" />
                      <span>Switch to Customer</span>
                    </Link>

                    <div className="border-t border-[#E2DCCB]/60 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#C53030] hover:bg-[#F78B83]/15 transition-colors cursor-pointer"
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </header>

        {/* ── Main Content View ── */}
        <main className="flex-1 p-4 sm:p-8">
          {children}
        </main>

      </div>

      {/* ── Mobile and Tablet: Forest-Green Drawer ── */}
      {mobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-72 max-w-[80vw] bg-[#254336] text-[#FAF8F2] p-6 flex flex-col justify-between z-10 shadow-lift animate-slide-right">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <Logo variant="horizontal" size="sm" onDark={true} asLink={true} to={ROUTES.VENDOR_DASHBOARD} alt="Go Grab" />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1 rounded-full text-white/80 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Avatar + Name inside drawer */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/10">
                <Avatar name={vendorName} size="md" />
                <div className="leading-tight truncate">
                  <p className="text-xs font-bold text-white truncate">{vendorName}</p>
                  <p className="text-[11px] text-[#E8E0CC] truncate">{shopName}</p>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path

                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-colors ${
                        isActive
                          ? 'bg-white text-[#254336]'
                          : 'text-[#E8E0CC] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>

            {/* Bottom Links (My Profile, Store Settings, Payment Details, Help, Logout) */}
            <div className="pt-4 border-t border-white/15 space-y-1.5 text-xs">
              <Link
                to={ROUTES.VENDOR_STOREFRONT}
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-[#E8E0CC] hover:text-white"
              >
                <Settings size={15} />
                <span>Store Settings</span>
              </Link>

              <Link
                to="/?select=true"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-[#E8E0CC] hover:text-white"
              >
                <Repeat size={15} />
                <span>Switch Role</span>
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[#F78B83] font-bold"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
