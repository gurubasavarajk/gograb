import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Search, ShoppingCart, Heart, User, Store, ChevronDown,
  Menu, X, LogOut, Package, MapPin, Sparkles, ShieldCheck, Mic, MicOff, Globe, Repeat
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useLanguage } from '@/context/LanguageContext'
import LoyaltyPointsBadge from '@/components/customer/LoyaltyPointsBadge'
import toast from 'react-hot-toast'

export const MAIN_CATEGORIES = [
  'All Categories',
  'Electronics',
  'Fashion',
  'Home & Kitchen',
  'Beauty & Personal Care',
  'Books',
  'Sports & Fitness',
  'Toys & Games',
  'Grocery'
]

export default function Navbar() {
  const { user, profile, signOut, isCustomer, isVendor } = useAuth()
  const { lang, changeLanguage, t } = useLanguage()
  const { itemCount: cartCount } = useCart()
  const { itemCount: wishlistCount } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountDropOpen, setAccountDropOpen] = useState(false)
  const [searchCategory, setSearchCategory] = useState('All Categories')
  const [searchQuery, setSearchQuery] = useState('')
  const [isListening, setIsListening] = useState(false)

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error(t('voiceUnsupported'))
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
      recognition.continuous = false
      recognition.interimResults = false

      recognition.onstart = () => {
        setIsListening(true)
        toast.loading(t('voiceListening'), { id: 'voice-toast' })
      }

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setSearchQuery(transcript)
        toast.dismiss('voice-toast')
        toast.success(`Heard: "${transcript}"`)
        navigate(`/?q=${encodeURIComponent(transcript)}`)
      }

      recognition.onerror = (e) => {
        setIsListening(false)
        toast.dismiss('voice-toast')
        if (e.error === 'not-allowed') {
          toast.error('Microphone access was denied. Please allow mic permission.')
        } else {
          toast.error('Voice input error. You can type to search.')
        }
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

  useEffect(() => {
    setMobileMenuOpen(false)
    setAccountDropOpen(false)
  }, [location.pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('q', searchQuery.trim())
    if (searchCategory && searchCategory !== 'All Categories') {
      params.set('category', searchCategory)
    }
    navigate(`/?${params.toString()}`)
  }

  const handleSignOut = async () => {
    await signOut()
    localStorage.removeItem('gograb_last_role')
    navigate(ROUTES.ROLE_SELECTION)
  }

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#0e111a] border-b border-slate-200 dark:border-white/10 shadow-xs">
      {/* ── Top Primary Header Bar ── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3 sm:gap-6">

          {/* Left: Brand Logo & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link to={ROUTES.CUSTOMER_HOME} className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-sm group-hover:scale-105 transition-transform">
                G
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
                  Go<span className="text-emerald-600">Grab</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                  Multi-Vendor Marketplace
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Wide Search Bar with Category Select */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl items-center border-2 border-emerald-600/30 dark:border-emerald-500/40 focus-within:border-emerald-600 rounded-xl bg-slate-50 dark:bg-[#141724] overflow-hidden transition-all shadow-2xs"
          >
            <div className="relative border-r border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/5">
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="appearance-none bg-transparent py-2.5 pl-3 pr-8 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {MAIN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="dark:bg-[#141724] text-slate-900 dark:text-white">
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full py-2.5 px-4 text-sm text-slate-900 dark:text-white bg-transparent placeholder:text-slate-400 focus:outline-none"
            />

            {/* Voice Search Button */}
            <button
              type="button"
              onClick={handleVoiceSearch}
              title="Search with Voice"
              aria-label="Voice Search"
              className={`p-2 transition-colors cursor-pointer mr-1 ${
                isListening ? 'text-rose-500 animate-pulse' : 'text-slate-400 hover:text-emerald-600'
              }`}
            >
              <Mic size={18} />
            </button>

            <button
              type="submit"
              aria-label="Search"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search size={18} />
            </button>
          </form>

          {/* Right: Actions (Language, Become a Seller, Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* Multilingual i18n Language Switcher */}
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Globe size={13} className="text-emerald-600 shrink-0" />
              <select
                value={lang}
                onChange={(e) => changeLanguage(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer text-slate-800 dark:text-slate-200 font-semibold"
                aria-label="Select Language"
              >
                <option value="en" className="dark:bg-[#141724]">EN</option>
                <option value="kn" className="dark:bg-[#141724]">ಕನ್ನಡ</option>
                <option value="hi" className="dark:bg-[#141724]">हिन्दी</option>
              </select>
            </div>

            {/* Small Switch Role link for quick role change */}
            <Link
              to="/?select=true"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title="Switch between Customer and Vendor mode"
            >
              <Repeat size={13} className="text-emerald-600 shrink-0" />
              <span className="hidden sm:inline">Switch Role</span>
            </Link>

            {/* Become a Seller Link */}
            {!isVendor && (
              <Link
                to={ROUTES.VENDOR_SIGNUP}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <Store size={14} className="text-emerald-600" />
                <span>Become a Seller</span>
              </Link>
            )}

            {/* Vendor Portal Shortcut if Vendor */}
            {isVendor && (
              <Link
                to={ROUTES.VENDOR_DASHBOARD}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition-colors"
              >
                <Store size={14} />
                <span>Vendor Console</span>
              </Link>
            )}

            {/* Account Dropdown */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setAccountDropOpen(!accountDropOpen)}
                    className="flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center">
                      {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-xs font-semibold hidden sm:inline max-w-[100px] truncate">
                      {profile?.full_name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown size={14} className="text-slate-400" />
                  </button>

                  {accountDropOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-white/5">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Signed in as</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {profile?.full_name || user.email}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          {profile?.role || 'Customer'}
                        </span>
                      </div>

                      {isCustomer && (
                        <>
                          <Link
                            to={ROUTES.CUSTOMER_DASHBOARD}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                          >
                            <User size={15} />
                            <span>My Profile</span>
                          </Link>
                          <Link
                            to={ROUTES.ORDER_HISTORY}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                          >
                            <Package size={15} />
                            <span>My Orders</span>
                          </Link>
                          <Link
                            to={ROUTES.WISHLIST}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                          >
                            <Heart size={15} />
                            <span>Wishlist ({wishlistCount})</span>
                          </Link>
                        </>
                      )}

                      {isVendor && (
                        <>
                          <Link
                            to={ROUTES.VENDOR_DASHBOARD}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                          >
                            <Store size={15} />
                            <span>Dashboard</span>
                          </Link>
                          <Link
                            to={ROUTES.VENDOR_PRODUCTS}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                          >
                            <Package size={15} />
                            <span>Products</span>
                          </Link>
                          <Link
                            to={ROUTES.VENDOR_ORDERS}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                          >
                            <Package size={15} />
                            <span>Orders</span>
                          </Link>
                        </>
                      )}

                      <div className="border-t border-slate-100 dark:border-white/5 mt-1 pt-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-left cursor-pointer"
                        >
                          <LogOut size={15} />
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
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs"
                  >
                    Login
                  </Link>
                </div>
              )}
            </div>

            {/* Customer Loyalty Points Badge */}
            <LoyaltyPointsBadge />

            {/* Wishlist Link (Quick Shortcut) */}
            <Link
              to={ROUTES.WISHLIST}
              aria-label="Wishlist"
              className="relative p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <Link
              to={ROUTES.CART}
              aria-label="Shopping Cart"
              className="relative flex items-center gap-2 py-1.5 px-3 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-900 dark:text-white font-semibold text-xs sm:text-sm transition-colors"
            >
              <div className="relative">
                <ShoppingCart size={19} className="text-emerald-600" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-orange-600 text-white font-bold text-[10px] flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Cart</span>
            </Link>

          </div>
        </div>

        {/* Mobile Search Input */}
        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="flex items-center border border-slate-200 dark:border-white/15 rounded-xl bg-slate-50 dark:bg-[#141724] overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full py-2 px-3 text-xs text-slate-900 dark:text-white bg-transparent placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 bg-emerald-600 text-white flex items-center justify-center"
            >
              <Search size={16} />
            </button>
          </div>
        </form>
      </div>

      {/* ── Secondary Category Navigation Bar ── */}
      <div className="border-t border-slate-100 dark:border-white/5 bg-slate-50/90 dark:bg-[#0a0d14]/90 backdrop-blur-xs hidden md:block">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <ul className="flex items-center justify-between gap-1 overflow-x-auto py-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <li>
              <Link
                to={ROUTES.LOCAL_SHOPS}
                className="px-3 py-1 rounded-md text-emerald-600 dark:text-emerald-400 font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/40 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors"
              >
                <MapPin size={13} />
                <span>Nearby Shops</span>
              </Link>
            </li>
            {MAIN_CATEGORIES.slice(1).map((cat) => (
              <li key={cat}>
                <Link
                  to={`/customer?category=${encodeURIComponent(cat)}`}
                  className="px-3 py-1 rounded-md hover:text-emerald-600 hover:bg-white dark:hover:bg-white/5 transition-all whitespace-nowrap"
                >
                  {cat}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to={ROUTES.CUSTOMER_HOME}
                className="px-3 py-1 rounded-md text-orange-600 dark:text-orange-400 font-bold hover:underline whitespace-nowrap"
              >
                Top Deals
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* ── Mobile Drawer Navigation ── */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0e111a] px-4 py-4 space-y-4 shadow-xl">
          <div className="space-y-1">
            <Link
              to={ROUTES.LOCAL_SHOPS}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30"
            >
              <MapPin size={16} />
              <span>Nearby Local Shops & Stores</span>
            </Link>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 pt-2">Categories</p>
            {MAIN_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/customer?category=${encodeURIComponent(cat)}`}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                {cat}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-white/5 space-y-2">
            {!isVendor && (
              <Link
                to={ROUTES.VENDOR_SIGNUP}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
              >
                <Store size={16} />
                <span>Become a Seller on GoGrab</span>
              </Link>
            )}
            {user ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to={ROUTES.CUSTOMER_LOGIN}
                  className="py-2 text-center rounded-lg bg-emerald-600 text-white font-semibold text-xs"
                >
                  Customer Login
                </Link>
                <Link
                  to={ROUTES.VENDOR_LOGIN}
                  className="py-2 text-center rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Vendor Login
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
