import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  ShoppingBag, Heart, Search, Menu, X, LogOut,
  User, Store, ChevronDown, Package, MapPin, ClipboardList,
  LayoutDashboard, Sparkles, Compass, Radio
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'

export default function Navbar() {
  const { user, profile, signOut, isCustomer, isVendor } = useAuth()
  const { itemCount: cartCount }     = useCart()
  const { itemCount: wishlistCount } = useWishlist()
  const navigate   = useNavigate()
  const location   = useLocation()

  const [menuOpen,    setMenuOpen]    = useState(false)
  const [dropOpen,    setDropOpen]    = useState(false)
  const [searchOpen,  setSearchOpen]  = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled,    setScrolled]    = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); setDropOpen(false) }, [location.pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate(ROUTES.HOME)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* ── Top Editorial Dispatch Ticker ────────────────────────── */}
      <div className="bg-[#0b0d14] border-b border-white/[0.06] text-[11px] font-mono tracking-widest uppercase text-slate-400 py-1.5 px-4 hidden md:block">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <Radio size={12} className="animate-pulse" /> ISSUE Nº 04 · SPRING '26
            </span>
            <span className="text-white/20">|</span>
            <span className="text-slate-400">DISCOVER REGIONAL ATELIERS & LOCAL MAKERS</span>
          </div>
          <div className="flex items-center gap-4 text-[10px]">
            <span className="text-slate-500">MUMBAI · BENGALURU · JAIPUR · CHENNAI</span>
            <span className="text-white/20">|</span>
            <span className="text-emerald-400">COMPLIMENTARY SHIPPING OVER ₹1,500</span>
          </div>
        </div>
      </div>

      {/* ── Main Navigation Bar ──────────────────────────────────── */}
      <div
        className={`border-b transition-all duration-300 ${
          scrolled
            ? 'bg-[#090a0f]/95 backdrop-blur-md border-white/10 shadow-2xl'
            : 'bg-[#090a0f]/80 backdrop-blur-sm border-white/[0.05]'
        }`}
      >
        <div className="container">
          <nav className="flex items-center justify-between h-20 gap-4">

            {/* Left: Editorial Navigation Links */}
            <div className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-widest font-mono text-slate-400">
              <Link to={ROUTES.HOME} className="hover:text-amber-300 transition-colors">
                The Lookbook
              </Link>
              <a href="/#catalog" className="hover:text-amber-300 transition-colors">
                Catalog
              </a>
              <a href="/#demand-radar" className="hover:text-amber-300 transition-colors flex items-center gap-1">
                <Sparkles size={12} className="text-amber-400" /> Demand Radar
              </a>
              <a href="/#ateliers" className="hover:text-amber-300 transition-colors">
                Ateliers
              </a>
            </div>

            {/* Center: Editorial Masthead Logo */}
            <Link
              to={ROUTES.HOME}
              className="flex flex-col items-center justify-center text-center group"
            >
              <div className="flex items-center gap-2">
                <span className="font-editorial text-2xl sm:text-3xl font-bold tracking-[0.25em] text-white group-hover:text-amber-300 transition-colors">
                  GOGRA<span className="italic font-normal text-amber-400">B</span>
                </span>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400 -mt-0.5">
                The Regional Atelier
              </span>
            </Link>

            {/* Right: Search, Moodboard, Bag & Profile */}
            <div className="flex items-center gap-2 sm:gap-3">

              {/* Desktop Search */}
              <form
                onSubmit={handleSearch}
                className="hidden md:flex relative items-center"
              >
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="search"
                    placeholder="Search curated pieces..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48 lg:w-60 bg-white/[0.03] border border-white/10 rounded-full pl-9 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/50 focus:w-64 transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-600 border border-white/10 px-1 rounded">
                    ⌘K
                  </span>
                </div>
              </form>

              {/* Mobile Search Toggle */}
              <button
                id="nav-search-mobile"
                className="p-2 text-slate-400 hover:text-white md:hidden"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search"
              >
                <Search size={18} />
              </button>

              {/* Wishlist / Moodboard */}
              {isCustomer && (
                <Link
                  to={ROUTES.WISHLIST}
                  className="relative p-2 text-slate-400 hover:text-amber-300 transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart size={18} />
                  {wishlistCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-black text-[10px] font-bold rounded-full flex items-center justify-center font-mono">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Shopping Bag (Cart) */}
              {isCustomer ? (
                <Link
                  to={ROUTES.CART}
                  className="relative p-2 text-slate-300 hover:text-amber-300 transition-colors flex items-center gap-1.5"
                  aria-label="Atelier Bag"
                >
                  <ShoppingBag size={18} />
                  {cartCount > 0 && (
                    <span className="w-5 h-5 bg-gradient-to-r from-amber-500 to-orange-500 text-black text-[10px] font-bold rounded-full flex items-center justify-center font-mono">
                      {cartCount}
                    </span>
                  )}
                </Link>
              ) : (
                <Link
                  to={ROUTES.CUSTOMER_LOGIN}
                  className="relative p-2 text-slate-400 hover:text-amber-300 transition-colors"
                  aria-label="Cart Login"
                >
                  <ShoppingBag size={18} />
                </Link>
              )}

              {/* User Account / Dropdown */}
              {user ? (
                <div className="relative">
                  <button
                    id="nav-user-menu"
                    onClick={() => setDropOpen(!dropOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 hover:border-amber-400/40 bg-white/[0.03] transition-all text-xs font-mono"
                    aria-expanded={dropOpen}
                  >
                    <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-bold">
                      {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline text-slate-300 max-w-[100px] truncate">
                      {profile?.full_name?.split(' ')[0]}
                    </span>
                    <ChevronDown size={12} className="text-slate-500" />
                  </button>

                  {/* Dropdown Menu */}
                  {dropOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 w-56 bg-[#11131c] border border-white/10 rounded-xl shadow-2xl p-2 z-50 animate-fade-in"
                      onMouseLeave={() => setDropOpen(false)}
                    >
                      <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                        <p className="text-xs font-semibold text-white truncate">{profile?.full_name}</p>
                        <p className="text-[10px] font-mono text-amber-400 uppercase mt-0.5">
                          {isVendor ? '✦ Verified Atelier' : '✦ Curated Patron'}
                        </p>
                      </div>

                      {isCustomer && (
                        <>
                          <Link
                            to={ROUTES.CUSTOMER_DASHBOARD}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-white/[0.04] rounded-lg transition-colors font-mono"
                          >
                            <User size={14} /> Patron Dossier
                          </Link>
                          <Link
                            to={ROUTES.ORDER_HISTORY}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-white/[0.04] rounded-lg transition-colors font-mono"
                          >
                            <Package size={14} /> Acquisition History
                          </Link>
                          <Link
                            to={ROUTES.SAVED_ADDRESSES}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-white/[0.04] rounded-lg transition-colors font-mono"
                          >
                            <MapPin size={14} /> Delivery Addresses
                          </Link>
                        </>
                      )}

                      {isVendor && (
                        <>
                          <Link
                            to={ROUTES.VENDOR_DASHBOARD}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-white/[0.04] rounded-lg transition-colors font-mono"
                          >
                            <LayoutDashboard size={14} /> Atelier Console
                          </Link>
                          <Link
                            to={ROUTES.VENDOR_PRODUCTS}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-white/[0.04] rounded-lg transition-colors font-mono"
                          >
                            <Package size={14} /> Catalog Pieces
                          </Link>
                          <Link
                            to={ROUTES.VENDOR_ORDERS}
                            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-white/[0.04] rounded-lg transition-colors font-mono"
                          >
                            <ClipboardList size={14} /> Dispatch Queue
                          </Link>
                        </>
                      )}

                      <div className="border-t border-white/[0.08] mt-1 pt-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors font-mono"
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to={ROUTES.CUSTOMER_LOGIN}
                    className="px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-slate-300 hover:text-white border border-white/10 hover:border-white/30 rounded-full transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to={ROUTES.VENDOR_SIGNUP}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-black bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-full font-semibold transition-all shadow-lg shadow-amber-500/10"
                  >
                    <Store size={12} /> Open Atelier
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                id="nav-mobile-toggle"
                className="p-2 text-slate-400 hover:text-white lg:hidden"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* ── Mobile Search Dropdown ───────────────────────────────── */}
      {searchOpen && (
        <div className="bg-[#0e1017] border-b border-white/10 p-4 md:hidden animate-slide-down">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="search"
              placeholder="Search handcrafted pieces, ateliers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input flex-1 py-2 text-sm bg-white/5 border-white/10 text-white"
              autoFocus
            />
            <button type="submit" className="btn btn-primary text-xs px-4">
              Search
            </button>
          </form>
        </div>
      )}

      {/* ── Mobile Menu Flyout ───────────────────────────────────── */}
      {menuOpen && (
        <div className="lg:hidden bg-[#090a0f] border-b border-white/10 px-6 py-6 space-y-4 animate-slide-down">
          <div className="space-y-3 font-mono text-xs uppercase tracking-widest text-slate-300">
            <Link to={ROUTES.HOME} className="block py-2 border-b border-white/5">
              The Lookbook
            </Link>
            <a href="/#catalog" className="block py-2 border-b border-white/5">
              Curated Catalog
            </a>
            <a href="/#demand-radar" className="block py-2 border-b border-white/5 text-amber-400 flex items-center gap-1">
              <Sparkles size={12} /> Live Demand Radar
            </a>
            <a href="/#ateliers" className="block py-2 border-b border-white/5">
              Featured Ateliers
            </a>
            {!user && (
              <div className="pt-2 flex flex-col gap-2">
                <Link to={ROUTES.CUSTOMER_LOGIN} className="btn btn-secondary text-xs text-center">
                  Customer Sign In
                </Link>
                <Link to={ROUTES.VENDOR_SIGNUP} className="btn btn-primary text-xs text-center">
                  Register as Atelier / Vendor
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
