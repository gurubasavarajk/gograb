import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search, Filter, ChevronDown, ChevronLeft, ChevronRight, Star,
  Smartphone, Shirt, Home as HomeIcon, Sparkles, BookOpen,
  Dumbbell, Gamepad2, ShoppingBag, ArrowRight, Store, Tag, Clock, Award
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
  { name: 'Electronics', icon: Smartphone, color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  { name: 'Fashion', icon: Shirt, color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400' },
  { name: 'Home & Kitchen', icon: HomeIcon, color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  { name: 'Beauty & Personal Care', icon: Sparkles, color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' },
  { name: 'Books', icon: BookOpen, color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  { name: 'Sports & Fitness', icon: Dumbbell, color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400' },
  { name: 'Toys & Games', icon: Gamepad2, color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
  { name: 'Grocery', icon: ShoppingBag, color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' },
]

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, isVendor } = useAuth()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentBanner, setCurrentBanner] = useState(0)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)

  // Filters & sorting
  const queryParam = searchParams.get('q') || ''
  const categoryParam = searchParams.get('category') || 'All'
  const [sortBy, setSortBy] = useState('relevance')
  const [minRating, setMinRating] = useState('')
  const [priceMax, setPriceMax] = useState('')

  // Dynamic hero slides (clean empty-state fallback banner when no banners exist)
  const banners = [
    {
      id: 'banner-welcome',
      tag: 'WELCOME TO GOGRAB',
      title: 'India’s Premier Multi-Vendor Shopping Marketplace',
      subtitle: 'Discover authentic products from verified regional vendors with secure Cashfree checkout.',
      ctaText: 'Start Shopping',
      ctaLink: '#all-products',
      bgGradient: 'from-emerald-900/90 via-slate-900/95 to-slate-950',
    },
    {
      id: 'banner-sellers',
      tag: 'SELL NATIONWIDE',
      title: 'Grow Your Business With 0% Commission For 30 Days',
      subtitle: 'Join hundreds of verified merchants and reach customers across all pin codes in India.',
      ctaText: 'Become a Seller',
      ctaLink: ROUTES.VENDOR_SIGNUP,
      bgGradient: 'from-slate-950 via-slate-900 to-emerald-950/80',
    },
  ]

  useEffect(() => {
    fetchProducts()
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
        .select('*, vendor:vendors(vendor_id, business_name, owner_name, address)')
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
  const newArrivals = [...displayedProducts].slice(0, 8)
  const featured = displayedProducts.slice(0, 8)

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── 1. Hero Banner Carousel ── */}
        <div className="relative rounded-2xl overflow-hidden shadow-md">
          <div
            className={`w-full py-12 sm:py-16 px-6 sm:px-12 bg-gradient-to-r ${banners[currentBanner].bgGradient} text-white flex flex-col justify-center min-h-[260px] sm:min-h-[320px] transition-all duration-500 relative`}
          >
            <div className="max-w-2xl space-y-3 z-10">
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {banners[currentBanner].tag}
              </span>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                {banners[currentBanner].title}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                {banners[currentBanner].subtitle}
              </p>
              <div className="pt-2">
                <a
                  href={banners[currentBanner].ctaLink}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition-all shadow-md hover:shadow-lg cursor-pointer"
                >
                  <span>{banners[currentBanner].ctaText}</span>
                  <ArrowRight size={16} />
                </a>
              </div>
            </div>

            {/* Carousel navigation buttons */}
            <button
              onClick={() => setCurrentBanner((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
              aria-label="Previous Slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setCurrentBanner((prev) => (prev === banners.length - 1 ? 0 : prev + 1))}
              aria-label="Next Slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs"
            >
              <ChevronRight size={20} />
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {banners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentBanner(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    currentBanner === idx ? 'w-6 bg-emerald-400' : 'w-2 bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── 2. Guest Welcome / Account Actions Strip ── */}
        <HomeLoginSection />

        {/* ── 3. Category Icon Row ── */}
        <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4 text-center">
            {CATEGORY_ITEMS.map((cat) => {
              const Icon = cat.icon
              const isSelected = categoryParam === cat.name
              return (
                <Link
                  key={cat.name}
                  to={`/?category=${encodeURIComponent(cat.name)}`}
                  className="flex flex-col items-center gap-2 group p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                >
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${cat.color} ${
                      isSelected ? 'ring-2 ring-emerald-500' : ''
                    }`}
                  >
                    <Icon size={22} className="stroke-[1.8]" />
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs font-semibold leading-tight line-clamp-1 ${
                      isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cat.name}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* ── 3. Horizontal Product Carousels (Featured / Top Deals / New Arrivals) ── */}
        {displayedProducts.length > 0 && (
          <div className="space-y-6">
            {/* Top Deals Section */}
            {topDeals.length > 0 && (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
                      <Tag size={18} />
                    </span>
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Top Deals & Discounts</h2>
                      <p className="text-xs text-slate-500">Unbeatable discounts from verified merchants</p>
                    </div>
                  </div>
                  <a href="#all-products" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                    View All Deals
                  </a>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
                  {topDeals.map((prod) => (
                    <div key={prod.id} className="w-56 sm:w-64 shrink-0">
                      <ProductCard product={prod} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Featured Products Carousel */}
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                    <Award size={18} />
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Featured Selections</h2>
                    <p className="text-xs text-slate-500">Handpicked items with top customer ratings</p>
                  </div>
                </div>
                <a href="#all-products" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                  View All
                </a>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
                {featured.map((prod) => (
                  <div key={prod.id} className="w-56 sm:w-64 shrink-0">
                    <ProductCard product={prod} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 4. Smart AI-Style Recommendations Engine ── */}
        <SmartRecommendations type="for_you" />

        {/* ── 5. Main Product Catalog Section with Sidebar Filters & Sorting ── */}
        <div id="all-products" className="pt-2">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {categoryParam !== 'All' && categoryParam !== 'All Categories'
                  ? `${categoryParam}`
                  : 'All Products'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {loading
                  ? 'Loading products...'
                  : `${displayedProducts.length} items available from verified sellers`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141724] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Filter size={15} />
                <span>Filters</span>
              </button>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500 hidden sm:inline">Sort By:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none py-2 pl-3 pr-8 rounded-lg bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-2xs"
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

          {/* Grid Layout with Sidebar Filters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Left Sidebar Filters (Desktop + Mobile Drawer) */}
            <aside
              className={`lg:col-span-3 lg:block ${
                filterDrawerOpen
                  ? 'fixed inset-0 z-50 bg-black/60 flex flex-col justify-end p-4'
                  : 'hidden'
              }`}
            >
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-6 shadow-xs max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                  <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Filter size={16} className="text-emerald-600" /> Filter Results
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

                {/* Categories Filter */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Category</h3>
                  <div className="space-y-1 text-xs">
                    <button
                      onClick={() => setSearchParams({})}
                      className={`block w-full text-left py-1 px-2 rounded-md ${
                        categoryParam === 'All' ? 'bg-emerald-50 text-emerald-700 font-bold dark:bg-emerald-950/40 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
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
                        className={`block w-full text-left py-1 px-2 rounded-md ${
                          categoryParam === cat.name
                            ? 'bg-emerald-50 text-emerald-700 font-bold dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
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
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>₹100</span>
                      <span className="font-bold text-slate-900 dark:text-white">Up to ₹{priceMax || '50,000'}</span>
                    </div>
                  </div>
                </div>

                {/* Customer Rating Filter */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Customer Rating</h3>
                  <div className="space-y-1">
                    {['4', '3', '2'].map((star) => (
                      <label key={star} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name="rating"
                          value={star}
                          checked={minRating === star}
                          onChange={(e) => setMinRating(e.target.value)}
                          className="accent-emerald-600"
                        />
                        <span className="flex items-center gap-1">
                          {star} <Star size={11} className="fill-amber-400 stroke-amber-400" /> & above
                        </span>
                      </label>
                    ))}
                    {minRating && (
                      <button
                        onClick={() => setMinRating('')}
                        className="text-[11px] text-emerald-600 font-semibold hover:underline mt-1"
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
                    className="w-full py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            </aside>

            {/* Right Product Grid: 5 cols on 1440px+, 4 on desktop, 3 on tablet, 2 on mobile */}
            <main className="lg:col-span-9">
              {loading ? (
                <ProductGridSkeleton count={10} />
              ) : displayedProducts.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No products available yet"
                  description="Our verified sellers are preparing fresh catalogs. Check back shortly or browse other categories to discover great items."
                  actionLabel={categoryParam !== 'All' ? 'View All Categories' : 'Become a Seller'}
                  actionLink={categoryParam !== 'All' ? ROUTES.HOME : ROUTES.VENDOR_SIGNUP}
                  secondaryLabel="Refresh Catalog"
                  onSecondaryAction={fetchProducts}
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </main>

          </div>
        </div>

      </div>
    </div>
  )
}
