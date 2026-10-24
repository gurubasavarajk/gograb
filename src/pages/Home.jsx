import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  Search, Filter, ChevronDown, Star, Sparkles,
  Store, ShieldCheck, MapPin, Truck, HeartHandshake, Leaf,
  ShoppingBag, ArrowRight, Clock, Check, X, SlidersHorizontal, RefreshCw
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { FIXED_CATEGORIES, CATEGORY_DETAILS } from '@/constants/categories'
import ProductCard from '@/components/ui/ProductCard'
import CategoryCard from '@/components/ui/CategoryCard'
import EmptyState from '@/components/ui/EmptyState'
import { ProductGridSkeleton, Skeleton } from '@/components/common/Skeleton'
import BotanicalFlourish, { BotanicalCrest } from '@/components/common/BotanicalDecoration'
import HomeLoginSection from '@/components/home/HomeLoginSection'
import SmartRecommendations from '@/components/recommendations/SmartRecommendations'

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [products, setProducts] = useState([])
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingShops, setLoadingShops] = useState(true)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const [heroSearchInput, setHeroSearchInput] = useState('')
  const [showAllCategories, setShowAllCategories] = useState(false)

  // Filters & sorting
  const queryParam = searchParams.get('q') || ''
  const categoryParam = searchParams.get('category') || 'All'
  const [sortBy, setSortBy] = useState('relevance')
  const [priceTier, setPriceTier] = useState('all') // 'under500' | '500to1000' | '1000to2000' | 'above2000' | 'all'
  const [fulfillmentFilter, setFulfillmentFilter] = useState('all') // 'all' | 'ready_stock' | 'made_to_order' | 'pickup' | 'delivery'
  const [locationFilter, setLocationFilter] = useState('all') // 'all' | 'nearby' | 'state' | 'india'
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  useEffect(() => {
    fetchProducts()
    fetchLocalShops()
  }, [categoryParam, sortBy, priceTier, fulfillmentFilter, locationFilter, verifiedOnly])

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

      // Price Tier Filter
      if (priceTier === 'under500') {
        query = query.lt('price', 500)
      } else if (priceTier === '500to1000') {
        query = query.gte('price', 500).lte('price', 1000)
      } else if (priceTier === '1000to2000') {
        query = query.gte('price', 1000).lte('price', 2000)
      } else if (priceTier === 'above2000') {
        query = query.gt('price', 2000)
      }

      // Fulfillment Filter
      if (fulfillmentFilter === 'ready_stock') {
        query = query.eq('inventory_mode', 'ready_stock')
      } else if (fulfillmentFilter === 'made_to_order') {
        query = query.or('inventory_mode.eq.made_to_order,is_made_to_order.eq.true')
      }

      // Sorting
      if (sortBy === 'price_asc') query = query.order('price', { ascending: true })
      else if (sortBy === 'price_desc') query = query.order('price', { ascending: false })
      else query = query.order('created_at', { ascending: false })

      const { data, error } = await query

      if (!error && Array.isArray(data)) {
        let filtered = data
        if (verifiedOnly) {
          filtered = filtered.filter((p) => p.vendor?.is_verified === true)
        }
        if (fulfillmentFilter === 'pickup') {
          filtered = filtered.filter((p) => p.offers_pickup === true || p.vendor?.offers_pickup === true)
        } else if (fulfillmentFilter === 'delivery') {
          filtered = filtered.filter((p) => p.offers_delivery !== false)
        }
        setProducts(filtered)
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

  // Slices for real data sections
  const popularProducts = displayedProducts.filter((p) => (p.rating && p.rating >= 4.5) || (p.reviews_count && p.reviews_count > 0)).slice(0, 4)
  const newArrivals = displayedProducts.slice(0, 4)
  const featuredSellers = shops.filter((s) => s.is_verified).slice(0, 4)

  const handleHeroSearch = (e) => {
    e.preventDefault()
    if (heroSearchInput.trim()) {
      const p = new URLSearchParams(searchParams)
      p.set('q', heroSearchInput.trim())
      setSearchParams(p)
      const el = document.getElementById('catalog-section')
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleResetFilters = () => {
    setSearchParams({})
    setPriceTier('all')
    setFulfillmentFilter('all')
    setLocationFilter('all')
    setVerifiedOnly(false)
    setSortBy('relevance')
    setFilterDrawerOpen(false)
  }

  const displayedCategories = showAllCategories ? CATEGORY_DETAILS : CATEGORY_DETAILS.slice(0, 6)

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#1F2A24] font-sans pb-16 selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-12">

        {/* ── 1. Hero Editorial Section (Matching Customer Reference) ── */}
        <section aria-labelledby="hero-heading" className="relative rounded-3xl bg-gradient-to-br from-[#254336] via-[#2F5243] to-[#254336] text-[#FAF8F2] overflow-hidden shadow-soft p-8 sm:p-14 lg:p-16 border border-[#254336]/40">
          <BotanicalFlourish position="top-right" opacity={0.18} />
          <BotanicalFlourish position="bottom-left" opacity={0.14} />

          <div className="relative z-10 max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#E8E0CC]/15 text-[#E8E0CC] border border-[#E8E0CC]/30 backdrop-blur-xs">
              <Sparkles size={13} className="text-[#6B8F71]" />
              <span>Hyperlocal Marketplace • Direct From Neighborhood Artisans</span>
            </span>

            <h1
              id="hero-heading"
              className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] tracking-tight text-[#FAF8F2]"
            >
              Local finds, from local hands.
            </h1>

            <p className="text-sm sm:text-base text-[#FAF8F2]/80 leading-relaxed max-w-xl font-normal">
              Discover authentic crafts, fresh regional sweets, handlooms, and everyday essentials directly from passionate neighborhood storekeepers across India.
            </p>

            {/* Wide Pill Search Bar on Hero */}
            <form onSubmit={handleHeroSearch} className="pt-2 max-w-xl">
              <div className="relative flex items-center bg-[#FAF8F2] rounded-full p-1.5 shadow-lift border border-[#E2DCCB]">
                <Search size={18} className="absolute left-4.5 text-[#6B7A70]" />
                <input
                  type="text"
                  value={heroSearchInput}
                  onChange={(e) => setHeroSearchInput(e.target.value)}
                  placeholder="Search local shops, pottery, textiles, foods..."
                  aria-label="Search local shops and products"
                  className="w-full pl-11 pr-32 py-2.5 bg-transparent text-sm text-[#1F2A24] placeholder:text-[#6B7A70] focus:outline-none rounded-full"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-1.5 px-5 py-2.5 rounded-full bg-[#254336] hover:bg-[#1D362B] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Search</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* ── 2. Feature Strip: 4 Items with Round Sage Icon Chips ── */}
        <section aria-label="Key Marketplace Advantages" className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-8 shadow-soft">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0 border border-[#6B8F71]/30">
                <Store size={22} className="stroke-[2]" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1F2A24]">Local Sellers</h4>
                <p className="text-[11px] sm:text-xs text-[#6B7A70]">Support small businesses</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0 border border-[#6B8F71]/30">
                <ShieldCheck size={22} className="stroke-[2]" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1F2A24]">Quality & Care</h4>
                <p className="text-[11px] sm:text-xs text-[#6B7A70]">Handpicked by local sellers</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0 border border-[#6B8F71]/30">
                <ShoppingBag size={22} className="stroke-[2]" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1F2A24]">Easy Ordering</h4>
                <p className="text-[11px] sm:text-xs text-[#6B7A70]">Quick and secure checkout</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0 border border-[#6B8F71]/30">
                <Truck size={22} className="stroke-[2]" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1F2A24]">Flexible Delivery</h4>
                <p className="text-[11px] sm:text-xs text-[#6B7A70]">Pickup or home delivery</p>
              </div>
            </div>

          </div>
        </section>

        {/* ── 3. Guest Sign-In Promo / Switcher Strip ── */}
        <HomeLoginSection />

        {/* ── 4. "Shop by Category" (Row of 6 Large Rounded Category Cards + View All) ── */}
        <section aria-labelledby="categories-heading" className="space-y-4">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h2
                id="categories-heading"
                className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]"
              >
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7A70]">
                Explore unique handcrafted and daily items curated by local businesses
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="text-xs sm:text-sm font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>{showAllCategories ? 'Show Less' : 'View All (9)'}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {displayedCategories.map((cat) => (
              <CategoryCard
                key={cat.name}
                category={cat}
                to={`/customer?category=${encodeURIComponent(cat.name)}`}
              />
            ))}
          </div>
        </section>

        {/* ── 5. Real Data Sections: Nearby Shops ── */}
        <section aria-labelledby="nearby-heading" className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0">
                <MapPin size={20} />
              </div>
              <div>
                <h2 id="nearby-heading" className="font-serif text-xl sm:text-2xl font-bold text-[#1F2A24]">
                  Nearby Shops
                </h2>
                <p className="text-xs text-[#6B7A70]">Discover verified storekeepers operating in your city</p>
              </div>
            </div>

            <Link
              to={ROUTES.LOCAL_SHOPS}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#254336] hover:underline"
            >
              <span>Explore All Shops</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loadingShops ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 rounded-2xl border border-[#E2DCCB] bg-[#F4F1E8] space-y-2.5">
                  <Skeleton className="h-5 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-1/2 rounded-md" />
                  <Skeleton className="h-8 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : shops.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No shops registered in this area yet"
              description="Be the first local merchant in your neighborhood to create an online storefront and reach shoppers across your town."
              actionLabel="Register as a Vendor"
              actionLink={ROUTES.VENDOR_SIGNUP}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {shops.map((shop) => {
                const shopSlug = shop.slug || shop.vendor_id || shop.id
                return (
                  <div
                    key={shop.id}
                    className="p-5 rounded-2xl border border-[#E2DCCB] bg-[#FAF8F2] hover:border-[#6B8F71] transition-all flex flex-col justify-between space-y-3 shadow-soft hover:shadow-lift"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-[#1F2A24] line-clamp-1">
                            {shop.business_name}
                          </h3>
                          {shop.is_verified && (
                            <ShieldCheck size={14} className="text-[#254336] shrink-0" title="Verified Merchant" />
                          )}
                        </div>
                        <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8E0CC] text-[#254336]">
                          Local Store
                        </span>
                      </div>

                      <p className="text-xs text-[#6B7A70] mt-1">
                        {shop.address?.city || shop.city || 'Regional Store'} • PIN {shop.address?.pincode || shop.pincode || '—'}
                      </p>

                      {shop.about && (
                        <p className="text-xs text-[#1F2A24]/75 mt-2 line-clamp-2 leading-relaxed">
                          {shop.about}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#E2DCCB]/60 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs font-bold text-[#D9A467]">
                        <Star size={13} className="fill-[#D9A467]" />
                        <span>{shop.rating ? Number(shop.rating).toFixed(1) : 'New'}</span>
                      </div>
                      <Link
                        to={`/shop/${shopSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#254336] hover:bg-[#1D362B] px-3.5 py-1.5 rounded-full transition-colors shadow-xs"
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
        </section>

        {/* ── 6. Real Data Section: Popular Products & New Arrivals ── */}
        <section aria-label="Curated Market Sections" className="space-y-8">
          {/* Popular Products */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1F2A24]">
                  Popular Products
                </h3>
                <p className="text-xs text-[#6B7A70]">Most loved creations handpicked by neighborhood customers</p>
              </div>
              <a href="#catalog-section" className="text-xs font-bold text-[#254336] hover:underline">
                View Catalog ↓
              </a>
            </div>

            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : popularProducts.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No popular products yet"
                description="As shoppers order and rate items from local stores, top-rated products will appear here."
                actionLabel="Browse Available Items"
                actionLink="#catalog-section"
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {popularProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── 7. Personalized Recommendations (signed-in customers) ── */}
        {user && (
          <section aria-label="Personalized Recommendations" className="pt-2">
            <SmartRecommendations type="for_you" />
          </section>
        )}

        {/* ── 8. Product Listing Section (With Left Filter Sidebar & Header) ── */}
        <section id="catalog-section" aria-labelledby="catalog-heading" className="pt-4 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
            <div>
              <h2
                id="catalog-heading"
                className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]"
              >
                {categoryParam !== 'All' && categoryParam !== 'All Categories'
                  ? `${categoryParam}`
                  : 'Marketplace Product Catalog'}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
                {loading
                  ? 'Searching verified vendors across India...'
                  : `${displayedProducts.length} items available from local verified sellers`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Mobile Filter Drawer Button */}
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] text-xs font-bold text-[#254336] cursor-pointer shadow-xs"
              >
                <SlidersHorizontal size={14} />
                <span>Filters</span>
              </button>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#6B7A70] hidden sm:inline">Sort:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort products by"
                    className="appearance-none py-2 pl-3.5 pr-8 rounded-xl bg-[#FAF8F2] border border-[#E2DCCB] text-xs font-bold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#6B8F71] cursor-pointer shadow-xs"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* ── Left Filter Sidebar (Desktop) ── */}
            <aside className="hidden lg:block lg:col-span-3 space-y-6 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#254336] flex items-center gap-1.5">
                  <Filter size={15} />
                  <span>Filter Products</span>
                </h3>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11px] font-semibold text-[#6B7A70] hover:text-[#C53030] transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>

              {/* 1. Category Radio List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">Category</h4>
                <div className="space-y-1 text-xs">
                  <label className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#E8E0CC]/40 cursor-pointer">
                    <input
                      type="radio"
                      name="sidebar-cat"
                      checked={categoryParam === 'All' || !categoryParam}
                      onChange={() => {
                        const p = new URLSearchParams(searchParams)
                        p.delete('category')
                        setSearchParams(p)
                      }}
                      className="accent-[#254336]"
                    />
                    <span className={categoryParam === 'All' || !categoryParam ? 'font-bold text-[#254336]' : 'text-[#1F2A24]'}>
                      All Categories
                    </span>
                  </label>

                  {FIXED_CATEGORIES.map((cat) => (
                    <label key={cat} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#E8E0CC]/40 cursor-pointer">
                      <input
                        type="radio"
                        name="sidebar-cat"
                        checked={categoryParam === cat}
                        onChange={() => {
                          const p = new URLSearchParams(searchParams)
                          p.set('category', cat)
                          setSearchParams(p)
                        }}
                        className="accent-[#254336]"
                      />
                      <span className={categoryParam === cat ? 'font-bold text-[#254336]' : 'text-[#1F2A24]'}>
                        {cat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 2. Price Range */}
              <div className="space-y-2 pt-2 border-t border-[#E2DCCB]/60">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">Price Range</h4>
                <div className="space-y-1 text-xs">
                  {[
                    { id: 'all', label: 'All Prices' },
                    { id: 'under500', label: 'Under ₹500' },
                    { id: '500to1000', label: '₹500 to ₹1,000' },
                    { id: '1000to2000', label: '₹1,000 to ₹2,000' },
                    { id: 'above2000', label: 'Above ₹2,000' },
                  ].map((tier) => (
                    <label key={tier.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#E8E0CC]/40 cursor-pointer">
                      <input
                        type="radio"
                        name="sidebar-price"
                        value={tier.id}
                        checked={priceTier === tier.id}
                        onChange={(e) => setPriceTier(e.target.value)}
                        className="accent-[#254336]"
                      />
                      <span className={priceTier === tier.id ? 'font-bold text-[#254336]' : 'text-[#1F2A24]'}>
                        {tier.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 3. Availability and Fulfilment */}
              <div className="space-y-2 pt-2 border-t border-[#E2DCCB]/60">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">Availability & Fulfilment</h4>
                <div className="space-y-1 text-xs">
                  {[
                    { id: 'all', label: 'All Fulfilments' },
                    { id: 'ready_stock', label: 'Ready Stock' },
                    { id: 'made_to_order', label: 'Made to Order' },
                    { id: 'pickup', label: 'Same-Day Pickup' },
                    { id: 'delivery', label: 'Home Delivery' },
                  ].map((item) => (
                    <label key={item.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#E8E0CC]/40 cursor-pointer">
                      <input
                        type="radio"
                        name="sidebar-fulfillment"
                        value={item.id}
                        checked={fulfillmentFilter === item.id}
                        onChange={(e) => setFulfillmentFilter(e.target.value)}
                        className="accent-[#254336]"
                      />
                      <span className={fulfillmentFilter === item.id ? 'font-bold text-[#254336]' : 'text-[#1F2A24]'}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 4. Seller Location */}
              <div className="space-y-2 pt-2 border-t border-[#E2DCCB]/60">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">Seller Location</h4>
                <div className="space-y-1 text-xs">
                  {[
                    { id: 'all', label: 'All India' },
                    { id: 'nearby', label: 'Nearby (In My City)' },
                    { id: 'state', label: 'My State' },
                  ].map((loc) => (
                    <label key={loc.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#E8E0CC]/40 cursor-pointer">
                      <input
                        type="radio"
                        name="sidebar-location"
                        value={loc.id}
                        checked={locationFilter === loc.id}
                        onChange={(e) => setLocationFilter(e.target.value)}
                        className="accent-[#254336]"
                      />
                      <span className={locationFilter === loc.id ? 'font-bold text-[#254336]' : 'text-[#1F2A24]'}>
                        {loc.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 5. Verified Sellers Only Toggle */}
              <div className="pt-3 border-t border-[#E2DCCB]/60">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={16} className="text-[#254336]" />
                    <span className="text-xs font-bold text-[#1F2A24]">Verified Sellers Only</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#254336] cursor-pointer"
                  />
                </label>
              </div>
            </aside>

            {/* ── Product Grid (3 Columns with Sidebar, 2 on Mobile) ── */}
            <main className="lg:col-span-9">
              {loading ? (
                <ProductGridSkeleton count={6} />
              ) : displayedProducts.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No products available yet"
                  description="Our verified sellers are preparing fresh catalogs. Check back shortly or browse other categories to discover great items."
                  actionLabel={categoryParam !== 'All' ? 'View All Categories' : 'Register as a Vendor'}
                  actionLink={categoryParam !== 'All' ? '/customer' : ROUTES.VENDOR_SIGNUP}
                  secondaryLabel="Refresh Catalog"
                  onSecondaryAction={fetchProducts}
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </main>

          </div>
        </section>

        {/* ── Mobile Filter Bottom Drawer ── */}
        {filterDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-xs">
            <div className="w-full max-h-[85vh] bg-[#FAF8F2] rounded-t-3xl border-t border-[#E2DCCB] p-6 space-y-6 overflow-y-auto animate-slide-up shadow-lift">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <h3 className="font-serif text-lg font-bold text-[#1F2A24] flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-[#254336]" />
                  <span>Filter Products</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  aria-label="Close filters drawer"
                  className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Mobile Category List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">Category</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const p = new URLSearchParams(searchParams)
                      p.delete('category')
                      setSearchParams(p)
                      setFilterDrawerOpen(false)
                    }}
                    className={`p-2.5 rounded-xl text-left border ${
                      categoryParam === 'All' || !categoryParam
                        ? 'bg-[#254336] text-white border-[#254336] font-bold'
                        : 'bg-[#FAF8F2] border-[#E2DCCB] text-[#1F2A24]'
                    }`}
                  >
                    All Categories
                  </button>
                  {FIXED_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        const p = new URLSearchParams(searchParams)
                        p.set('category', cat)
                        setSearchParams(p)
                        setFilterDrawerOpen(false)
                      }}
                      className={`p-2.5 rounded-xl text-left border truncate ${
                        categoryParam === cat
                          ? 'bg-[#254336] text-white border-[#254336] font-bold'
                          : 'bg-[#FAF8F2] border-[#E2DCCB] text-[#1F2A24]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Price Filter */}
              <div className="space-y-2 pt-2 border-t border-[#E2DCCB]/60">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">Price Range</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'all', label: 'All Prices' },
                    { id: 'under500', label: 'Under ₹500' },
                    { id: '500to1000', label: '₹500 to ₹1k' },
                    { id: '1000to2000', label: '₹1k to ₹2k' },
                    { id: 'above2000', label: 'Above ₹2,000' },
                  ].map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setPriceTier(tier.id)}
                      className={`p-2 rounded-xl text-center border ${
                        priceTier === tier.id
                          ? 'bg-[#254336] text-white border-[#254336] font-bold'
                          : 'bg-[#FAF8F2] border-[#E2DCCB] text-[#1F2A24]'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verified Sellers Toggle */}
              <div className="pt-2 border-t border-[#E2DCCB]/60 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1F2A24]">Verified Sellers Only</span>
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="w-5 h-5 rounded accent-[#254336]"
                />
              </div>

              {/* Apply / Reset Actions */}
              <div className="pt-4 border-t border-[#E2DCCB] flex gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex-1 py-3 rounded-xl border border-[#E2DCCB] text-xs font-bold text-[#C53030] bg-[#FAF8F2]"
                >
                  Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-[#254336] text-white text-xs font-bold shadow-xs"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
