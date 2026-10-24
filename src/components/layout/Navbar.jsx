import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Heart,
  ShoppingBag,
  Store,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Package,
  User,
  MapPin,
  Mic,
  Repeat,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { FIXED_CATEGORIES } from '@/constants/categories'
import Logo from '@/components/common/Logo'
import { IconButton, Avatar, SearchBar } from '@/components/ui'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, profile, signOut, isVendor } = useAuth()
  const { itemCount: cartCount } = useCart()
  const { itemCount: wishlistCount } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountDropOpen, setAccountDropOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isListening, setIsListening] = useState(false)

  useEffect(() => {
    setMobileMenuOpen(false)
    setAccountDropOpen(false)
  }, [location.pathname])

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Voice search is not supported in this browser.')
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.lang = 'en-IN'
      recognition.continuous = false
      recognition.interimResults = false

      recognition.onstart = () => {
        setIsListening(true)
        toast.loading('Listening... speak now', { id: 'voice-toast' })
      }

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setSearchQuery(transcript)
        toast.dismiss('voice-toast')
        toast.success(`Searching for "${transcript}"`)
        navigate(`/customer?q=${encodeURIComponent(transcript)}`)
      }

      recognition.onerror = (e) => {
        setIsListening(false)
        toast.dismiss('voice-toast')
        toast.error('Voice recognition error. You can type to search.')
      }

      recognition.onend = () => {
        setIsListening(false)
        toast.dismiss('voice-toast')
      }

      recognition.start()
    } catch {
      setIsListening(false)
      toast.error('Voice search failed to initialize.')
    }
  }

  const handleSearchSubmit = (query) => {
    if (query?.trim()) {
      navigate(`/customer?q=${encodeURIComponent(query.trim())}`)
    } else {
      navigate(ROUTES.CUSTOMER_HOME)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    localStorage.removeItem('gograb_last_role')
    navigate(ROUTES.HOME)
  }

  const navLinks = [
    { label: 'Home', to: ROUTES.CUSTOMER_HOME },
    { label: 'Shop', to: '/customer?category=All' },
    { label: 'Local Sellers', to: ROUTES.LOCAL_SHOPS },
    { label: 'About', to: '/customer#about' },
  ]

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#E2DCCB] shadow-soft select-none font-sans">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-18 gap-4">

          {/* ── Left: Brand Logo (36-44px desktop, 28-32px mobile) ── */}
          <div className="shrink-0 flex items-center">
            <div className="hidden sm:block">
              <Logo
                variant="horizontal"
                size="lg"
                asLink={true}
                to={ROUTES.CUSTOMER_HOME}
                alt="Go Grab"
              />
            </div>
            <div className="block sm:hidden">
              <Logo
                variant="horizontal"
                size="sm"
                asLink={true}
                to={ROUTES.CUSTOMER_HOME}
                alt="Go Grab"
              />
            </div>
          </div>

          {/* ── Center-Left: Desktop Navigation Links ── */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#1F2A24]">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.to || (item.to === ROUTES.CUSTOMER_HOME && location.pathname === '/')
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`transition-colors py-1 ${
                    isActive
                      ? 'text-[#254336] font-bold border-b-2 border-[#254336]'
                      : 'text-[#6B7A70] hover:text-[#254336]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* ── Center-Right: Wide Pill Search Bar ── */}
          <div className="hidden md:flex flex-1 max-w-md mx-2">
            <div className="relative w-full flex items-center">
              <SearchBar
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onSearch={handleSearchSubmit}
                placeholder="Search local shops, pottery, foods, fabrics..."
                size="md"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                aria-label="Voice search"
                title="Search with Voice"
                className={`absolute right-12 p-1.5 rounded-full transition-colors cursor-pointer ${
                  isListening ? 'text-red-500 animate-pulse' : 'text-[#6B7A70] hover:text-[#254336]'
                }`}
              >
                <Mic size={16} />
              </button>
            </div>
          </div>

          {/* ── Right Actions ── */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Switch Role link */}
            <Link
              to="/?select=true"
              aria-label="Switch Role"
              title="Switch user role"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#6B8F71] bg-[#E8E0CC]/50 hover:bg-[#E8E0CC] hover:text-[#254336] transition-colors"
            >
              <Repeat size={13} />
              <span>Switch Role</span>
            </Link>

            {/* Role-Specific Header Navigation or Cart/Wishlist */}
            {isVendor ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  to={ROUTES.VENDOR_DASHBOARD}
                  className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#254336] bg-[#E8E0CC]/70 hover:bg-[#E8E0CC] transition-colors border border-[#D9CEB2]"
                >
                  <Store size={14} />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to={ROUTES.VENDOR_PRODUCTS}
                  className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-[#6B7A70] hover:text-[#254336] transition-colors px-2 py-1"
                >
                  <Package size={13} />
                  <span>Products</span>
                </Link>
                <Link
                  to={ROUTES.VENDOR_ORDERS}
                  className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-[#6B7A70] hover:text-[#254336] transition-colors px-2 py-1"
                >
                  <span>Orders</span>
                </Link>
                <Link
                  to={ROUTES.VENDOR_STOREFRONT}
                  className="hidden xl:inline-flex items-center gap-1 text-xs font-semibold text-[#6B8F71] hover:text-[#254336] transition-colors px-2 py-1"
                >
                  <span>View My Store</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Wishlist Icon */}
                <Link to={ROUTES.WISHLIST}>
                  <IconButton
                    icon={Heart}
                    label="Wishlist"
                    badge={wishlistCount > 0 ? wishlistCount : null}
                  />
                </Link>

                {/* Cart Icon */}
                <Link to={ROUTES.CART}>
                  <IconButton
                    icon={ShoppingBag}
                    label="Shopping Cart"
                    badge={cartCount > 0 ? cartCount : null}
                  />
                </Link>
              </div>
            )}

            {/* Account / Auth Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountDropOpen((prev) => !prev)}
                  className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-[#6B8F71]/30 transition-all cursor-pointer"
                  aria-label="Account menu"
                  aria-expanded={accountDropOpen}
                >
                  <Avatar name={profile?.full_name || user.email} size="sm" />
                  <ChevronDown size={14} className="text-[#6B7A70] hidden sm:block" />
                </button>

                {accountDropOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-lift p-2 z-50 animate-slide-up"
                    onMouseLeave={() => setAccountDropOpen(false)}
                  >
                    {isVendor ? (
                      <>
                        <div className="p-2 border-b border-[#E2DCCB]/60 mb-1">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-[#1F2A24] truncate">{profile?.full_name || 'Seller'}</p>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#254336] text-white">Vendor</span>
                          </div>
                          <p className="text-[11px] text-[#6B7A70] truncate mt-0.5">{user.email}</p>
                        </div>

                        <Link
                          to={ROUTES.VENDOR_DASHBOARD}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <Store size={14} />
                          <span>Seller Dashboard</span>
                        </Link>

                        <Link
                          to={ROUTES.VENDOR_PRODUCTS}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <Package size={14} />
                          <span>Manage Products</span>
                        </Link>

                        <Link
                          to={ROUTES.VENDOR_ORDERS}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <ShoppingBag size={14} />
                          <span>Store Orders</span>
                        </Link>

                        <Link
                          to={ROUTES.VENDOR_STOREFRONT}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <Store size={14} />
                          <span>Storefront Editor</span>
                        </Link>
                      </>
                    ) : (
                      <>
                        <div className="p-2 border-b border-[#E2DCCB]/60 mb-1">
                          <p className="text-xs font-bold text-[#1F2A24] truncate">{profile?.full_name || 'Customer'}</p>
                          <p className="text-[11px] text-[#6B7A70] truncate mt-0.5">{user.email}</p>
                        </div>

                        <Link
                          to={ROUTES.CUSTOMER_DASHBOARD}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <User size={14} />
                          <span>My Profile</span>
                        </Link>

                        <Link
                          to={ROUTES.ORDER_HISTORY}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <Package size={14} />
                          <span>My Orders</span>
                        </Link>

                        <Link
                          to={ROUTES.WISHLIST}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]"
                        >
                          <Heart size={14} />
                          <span>Wishlist ({wishlistCount})</span>
                        </Link>
                      </>
                    )}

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
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to={ROUTES.CUSTOMER_LOGIN}
                  className="px-4 py-2 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-all shadow-xs"
                >
                  Login / Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#254336] hover:bg-[#E8E0CC]/50 transition-colors"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>

        {/* ── Mobile Search Bar & Drawer ── */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-[#E2DCCB] space-y-4 animate-slide-down">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onSearch={handleSearchSubmit}
              placeholder="Search local shops & products..."
              size="sm"
            />

            <nav className="flex flex-col gap-1 text-sm font-semibold">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="px-3 py-2 rounded-xl text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/?select=true"
                className="px-3 py-2 rounded-xl text-[#6B8F71] font-bold hover:bg-[#E8E0CC]/50"
              >
                Switch Role (Customer / Vendor)
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
