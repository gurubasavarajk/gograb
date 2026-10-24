import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  Search, Filter, ChevronDown, ChevronLeft, ChevronRight, Star,
  Smartphone, Shirt, Home as HomeIcon, Sparkles, BookOpen,
  Dumbbell, Gamepad2, ShoppingBag, ArrowRight, Store, Tag, Clock, Award,
  ShieldCheck, MapPin, Truck, HeartHandshake, Leaf, Navigation
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import ProductCard from '@/components/common/ProductCard'
import EmptyState from '@/components/common/EmptyState'
import { ProductGridSkeleton, Skeleton } from '@/components/common/Skeleton'
import HomeLoginSection from '@/components/home/HomeLoginSection'
import SmartRecommendations from '@/components/recommendations/SmartRecommendations'

const CATEGORY_ITEMS = [
  { name: 'Grocery & Kirana', icon: ShoppingBag, color: 'bg-[#DDE5DE] text-[#254336]' },
  { name: 'Fashion & Handlooms', icon: Shirt, color: 'bg-[#F2EAE1] text-[#A66E38]' },
  { name: 'Home & Living', icon: HomeIcon, color: 'bg-[#E5EFF2] text-[#2C6B82]' },
  { name: 'Organic & Wellness', icon: Sparkles, color: 'bg-[#EAE8F2] text-[#5C4D7D]' },
  { name: 'Handicrafts & Decor', icon: BookOpen, color: 'bg-[#EBF2E8] text-[#3D7336]' },
  { name: 'Fitness & Sports', icon: Dumbbell, color: 'bg-[#F4ECE5] text-[#9E5A2A]' },
  { name: 'Kids & Games', icon: Gamepad2, color: 'bg-[#F4EBF2] text-[#8C3F7A]' },
  { name: 'Electronics & Repairs', icon: Smartphone, color: 'bg-[#E8EFF7] text-[#2B547E]' },
]

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, isVendor } = useAuth()

  const [products, setProducts] = useState([])
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingShops, setLoadingShops] = useState(true)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const [pincodeInput, setPincodeInput] = useState('')

  // Filters & sorting
  const queryParam = searchParams.get('q') || ''
  const categoryParam = searchParams.get('category') || 'All'
  const [sortBy, setSortBy] = useState('relevance')
  const [minRating, setMinRating] = useState('')
  const [priceMax, setPriceMax] = useState('')

  useEffect(() => {
    fetchProducts()
    fetchLocalShops()
  }, [categoryParam, sortBy, priceMax, minRating])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setProducts([])
        setLoading(false)
        return
      }

      let query = supabase
        .from('products')
        .select('*, vendor:vendors(vendor_id, business_name, owner_name, address, slug, city, is_verified, rating)')
        .eq('is_active', true)

      if (categoryParam && categoryParam !== 'All' && categoryParam !== 'All Categories') {
        query = query.eq('category', categoryParam)
      }

      if (priceMax) {
        query = query.lte('price', Number(priceMax))
      }

      if (minRating) {
        query = query.gte('rating', Number(minRating))
      }

      if (sortBy === 'price_asc') query = query.order('price', { ascending: true })
      else if (sortBy === 'price_desc') query = query.order('price', { ascending: false })
      else query = query.order('created_at', { ascending: false })

      const { data, error } = await query

      if (!error && Array.isArray(data)) {
        setProducts(data)
      } else {
        setProducts([])
      }
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  const fetchLocalShops = async () => {
    setLoadingShops(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setShops([])
        setLoadingShops(false)
        return
      }

      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8)

      if (!error && Array.isArray(data)) {
        setShops(data)
      } else {
        setShops([])
      }
    } catch {
      setShops([])
    } finally {
      setLoadingShops(false)
    }
  }

  // Filter client-side search query
  const displayedProducts = products.filter((p) => {
    if (!queryParam) return true
    const q = queryParam.toLowerCase()
    return (
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.vendor?.business_name?.toLowerCase().includes(q)
    )
  })

  // Slices for Horizontal Carousels
  const topDeals = displayedProducts.filter((p) => p.original_price && p.original_price > p.price)
  const popularShops = shops.slice(0, 4)
  const newShops = shops.slice(4, 8)

  const handleHeroSearch = (e) => {
    e.preventDefault()
    if (pincodeInput.trim()) {
      navigate(`/shops?pin=${encodeURIComponent(pincodeInput.trim())}`)
    } else {
      navigate(ROUTES.SHOPS)
    }
  }

  return (
    <div className="min-h-screen pb-16 bg-[#F5F6F2] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 space-y-10">

        {/* ── 1. Hero Editorial Section (Matching customer-design.png) ── */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#254336] via-[#1f382e] to-[#15251e] text-white overflow-hidden shadow-lg p-8 sm:p-14">
          {/* Subtle decorative circles */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-emerald-300 border border-white/10">
              <Sparkles size={13} />
              <span>Hyperlocal Shopping • Empowering Small Enterprises</span>
            </span>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Shop Local, Support Neighborhood Artisans & Kiranas
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              Connect directly with verified independent storekeepers in your city. Pick up orders same-day or get rapid doorstep delivery in hours.
            </p>

            {/* Hyperlocal Locality / Pincode Discovery Bar */}
            <form onSubmit={handleHeroSearch} className="pt-2 max-w-xl flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value)}
                  placeholder="Enter your Pincode or Locality (e.g. 560001)..."
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#DDE5DE] shadow-md"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-2xl bg-[#DDE5DE] hover:bg-white text-[#254336] font-bold text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Find Nearby Shops</span>
                <ArrowRight size={16} />
              </button>
            </form>
          </div>

          {/* 4 Value Pillars directly on Hero */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-8 mt-6 border-t border-white/10 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-white/10 text-emerald-300 shrink-0">
                <Store size={18} />
              </span>
              <div>
                <p className="font-bold">100% Local Sellers</p>
                <p className="text-[11px] text-slate-300">Verified neighborhood stores</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-white/10 text-emerald-300 shrink-0">
                <Clock size={18} />
              </span>
              <div>
                <p className="font-bold">Same-Day Pickup</p>
                <p className="text-[11px] text-slate-300">Ready in store today</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-white/10 text-emerald-300 shrink-0">
                <Truck size={18} />
              </span>
              <div>
                <p className="font-bold">2-4 Hr Delivery</p>
                <p className="text-[11px] text-slate-300">Hyperlocal radius transit</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-white/10 text-emerald-300 shrink-0">
                <ShieldCheck size={18} />
              </span>
              <div>
                <p className="font-bold">Community Backed</p>
                <p className="text-[11px] text-slate-300">Direct WhatsApp support</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. Guest Welcome / Account Actions Strip ── */}
        <HomeLoginSection />

        {/* ── 3. Shop by Category Pills ── */}
        <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E2E5DF] dark:border-white/5">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#254336] dark:text-white">
                Shop by Neighborhood Category
              </h2>
              <p className="text-xs text-slate-500">Explore curated collections from local merchants</p>
            </div>
            <Link to={ROUTES.SHOPS} className="text-xs font-semibold text-[#254336] hover:underline">
              View All Shops →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 text-center">
            {CATEGORY_ITEMS.map((cat) => {
              const Icon = cat.icon
              const isSelected = categoryParam === cat.name
              return (
                <Link
                  key={cat.name}
                  to={`/?category=${encodeURIComponent(cat.name)}`}
                  className={`flex flex-col items-center gap-2.5 group p-3 rounded-2xl transition-all ${
                    isSelected ? 'bg-[#DDE5DE] shadow-xs' : 'hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${cat.color}`}>
                    <Icon size={22} className="stroke-[1.8]" />
                  </div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                    {cat.name}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* ── 4. Shops Near You Section (Hyperlocal Marketplace Directory) ── */}
        <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E5DF] dark:border-white/5">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-[#DDE5DE] text-[#254336]">
                <MapPin size={20} />
              </span>
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#254336] dark:text-white">
                  Shops Near You
                </h2>
                <p className="text-xs text-slate-500">Local boutiques, grocers, and craftspeople in your vicinity</p>
              </div>
            </div>
            <Link
              to={ROUTES.SHOPS}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#254336] hover:underline"
            >
              <span>Explore Interactive Map</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loadingShops ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 rounded-2xl border border-[#E2E5DF] space-y-2">
                  <Skeleton className="h-6 w-3/4 rounded" />
                  <Skeleton className="h-4 w-1/2 rounded" />
                  <Skeleton className="h-8 w-full rounded" />
                </div>
              ))}
            </div>
          ) : shops.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Store size={40} className="mx-auto text-slate-300" />
              <p className="font-serif text-lg font-bold text-slate-700 dark:text-slate-300">
                Be the first local shop in your neighborhood!
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No vendors have registered yet in this area. Create your digital storefront in 2 minutes, manage stock, and sell to neighborhood buyers.
              </p>
              <div className="pt-2">
                <Link
                  to={ROUTES.VENDOR_SIGNUP}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#254336] text-white font-bold text-xs hover:bg-[#1e362c] transition-colors"
                >
                  <span>Register Your Shop</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {shops.map((shop) => {
                const shopSlug = shop.slug || shop.vendor_id || shop.id
                return (
                  <div
                    key={shop.id}
                    className="p-5 rounded-2xl border border-[#E2E5DF] dark:border-white/10 bg-white dark:bg-[#141724] hover:border-[#254336] transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                            {shop.business_name}
                          </h3>
                          {shop.is_verified && (
                            <ShieldCheck size={14} className="text-[#254336] shrink-0" title="Verified Merchant" />
                          )}
                        </div>
                        <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DDE5DE] text-[#254336]">
                          Local Store
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-1">
                        {shop.address?.city || shop.city || 'Regional Store'} • PIN {shop.address?.pincode || shop.pincode || '—'}
                      </p>

                      {shop.about && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                          {shop.about}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {shop.offers_pickup && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                            Pickup today
                          </span>
                        )}
                        {shop.offers_delivery && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800">
                            Delivery available
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E5DF] dark:border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                        <Star size={12} className="fill-amber-400" />
                        <span>{shop.rating || '4.8'}</span>
                      </div>
                      <Link
                        to={`/shop/${shopSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#254336] bg-[#DDE5DE] hover:bg-[#ced9cf] px-3 py-1.5 rounded-full transition-colors"
                      >
                        <span>Visit Store</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* ── 5. Smart AI-Style Recommendations Engine ── */}
        <SmartRecommendations type="for_you" />

        {/* ── 6. Main Product Catalog Section with Sidebar Filters ── */}
        <div id="all-products" className="pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E5DF] dark:border-white/10 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#254336] dark:text-white">
                {categoryParam !== 'All' && categoryParam !== 'All Categories'
                  ? `${categoryParam}`
                  : 'Neighborhood Marketplace Catalog'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {loading
                  ? 'Loading products...'
                  : `${displayedProducts.length} items available from local verified sellers`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-white dark:bg-[#141724] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Filter size={15} />
                <span>Filters</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500 hidden sm:inline">Sort By:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none py-2 pl-3 pr-8 rounded-xl bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 text-xs font-semibold text-[#254336] focus:outline-none focus:ring-1 focus:ring-[#254336] cursor-pointer shadow-2xs"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Left Sidebar Filters */}
            <aside
              className={`lg:col-span-3 lg:block ${
                filterDrawerOpen
                  ? 'fixed inset-0 z-50 bg-black/60 flex flex-col justify-end p-4'
                  : 'hidden'
              }`}
            >
              <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 space-y-6 shadow-xs max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E5DF] dark:border-white/5">
                  <span className="text-sm font-bold text-[#254336] dark:text-white flex items-center gap-1.5">
                    <Filter size={16} className="text-[#254336]" /> Filter Catalog
                  </span>
                  {filterDrawerOpen && (
                    <button
                      onClick={() => setFilterDrawerOpen(false)}
                      className="lg:hidden text-xs font-bold text-rose-500"
                    >
                      Close
                    </button>
                  )}
                </div>

                {/* Categories */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Category</h3>
                  <div className="space-y-1 text-xs">
                    <button
                      onClick={() => setSearchParams({})}
                      className={`block w-full text-left py-1.5 px-2.5 rounded-lg font-medium ${
                        categoryParam === 'All' ? 'bg-[#DDE5DE] text-[#254336] font-bold' : 'text-slate-600 hover:text-[#254336]'
                      }`}
                    >
                      All Categories
                    </button>
                    {CATEGORY_ITEMS.map((cat) => (
                      <button
                        key={cat.name}
                        onClick={() => {
                          const p = new URLSearchParams(searchParams)
                          p.set('category', cat.name)
                          setSearchParams(p)
                          setFilterDrawerOpen(false)
                        }}
                        className={`block w-full text-left py-1.5 px-2.5 rounded-lg font-medium ${
                          categoryParam === cat.name
                            ? 'bg-[#DDE5DE] text-[#254336] font-bold'
                            : 'text-slate-600 hover:text-[#254336]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Filter */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Price Limit</h3>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="100"
                      max="50000"
                      step="100"
                      value={priceMax || '50000'}
                      onChange={(e) => setPriceMax(e.target.value)}
                      className="w-full accent-[#254336] cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>₹100</span>
                      <span className="font-bold text-[#254336] dark:text-white">Up to ₹{priceMax || '50,000'}</span>
                    </div>
                  </div>
                </div>

                {/* Rating Filter */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Customer Rating</h3>
                  <div className="space-y-1.5">
                    {['4', '3', '2'].map((star) => (
                      <label key={star} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name="rating"
                          value={star}
                          checked={minRating === star}
                          onChange={(e) => setMinRating(e.target.value)}
                          className="accent-[#254336]"
                        />
                        <span className="flex items-center gap-1">
                          {star} <Star size={11} className="fill-amber-400 stroke-amber-400" /> & above
                        </span>
                      </label>
                    ))}
                    {minRating && (
                      <button
                        onClick={() => setMinRating('')}
                        className="text-[11px] text-[#254336] font-semibold hover:underline mt-1"
                      >
                        Clear Rating Filter
                      </button>
                    )}
                  </div>
                </div>

                {/* Reset Filters CTA */}
                {(categoryParam !== 'All' || priceMax || minRating || queryParam) && (
                  <button
                    onClick={() => {
                      setSearchParams({})
                      setPriceMax('')
                      setMinRating('')
                      setSortBy('relevance')
                      setFilterDrawerOpen(false)
                    }}
                    className="w-full py-2.5 rounded-xl border border-[#E2E5DF] text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            </aside>

            {/* Right Product Grid */}
            <main className="lg:col-span-9">
              {loading ? (
                <ProductGridSkeleton count={8} />
              ) : displayedProducts.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No products available yet"
                  description="Our verified sellers are preparing fresh catalogs. Check back shortly or browse other categories to discover great items."
                  actionLabel={categoryParam !== 'All' ? 'View All Categories' : 'Become a Seller'}
                  actionLink={categoryParam !== 'All' ? ROUTES.CUSTOMER_HOME : ROUTES.VENDOR_SIGNUP}
                  secondaryLabel="Refresh Catalog"
                  onSecondaryAction={fetchProducts}
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </main>

          </div>
        </div>

        {/* ── 7. "Why Shop Local" Trust Section (Positioning Against Big E-Commerce) ── */}
        <div className="rounded-3xl bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 p-8 sm:p-12 shadow-xs space-y-8">
          <div className="max-w-2xl text-left space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">The GoGrab Difference</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#254336] dark:text-white">
              Why Shopping Local Beats Big E-Commerce
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              When you buy from neighborhood shops on GoGrab, your purchase directly fuels city families, reduces shipping carbon, and preserves vibrant high streets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-[#DDE5DE] text-[#254336] flex items-center justify-center font-bold">
                <HeartHandshake size={20} />
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">95% Stays in Your Community</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Money spent with neighborhood sellers recirculates locally 4x more than multinational giant platforms.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-[#DDE5DE] text-[#254336] flex items-center justify-center font-bold">
                <Clock size={20} />
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Same-Day In-Store Pickup</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Need it right now? Reserve online with zero waiting for multi-day national warehouse shipping.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-[#DDE5DE] text-[#254336] flex items-center justify-center font-bold">
                <Leaf size={20} />
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Minimal Carbon Footprint</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Products travel 2-5 kilometers from around your corner instead of crossing state lines via air freight.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F6F2] dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 space-y-3">
              <span className="w-10 h-10 rounded-xl bg-[#DDE5DE] text-[#254336] flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Human Customer Care</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Direct WhatsApp contact with the shop owner for custom requests, fresh batches, and personal advice.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
