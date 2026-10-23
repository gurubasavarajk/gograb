import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search, Filter, ChevronDown, Star, Heart, ShoppingBag,
  ArrowRight, Sparkles, MapPin, Award, Radio
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import {
  EDITORIAL_PRODUCTS,
  EDITORIAL_DEMAND_CUES,
  FEATURED_ATELIERS
} from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Home & Living', 'Fashion', 'Electronics', 'Beauty', 'Food', 'Books']
const SORT_OPTIONS = [
  { value: 'curated',   label: 'Curator’s Choice' },
  { value: 'newest',    label: 'Latest Additions' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc',label: 'Price: High to Low' },
]

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, isCustomer } = useAuth()
  const { addToCart }        = useCart()
  const { addToWishlist, isInWishlist } = useWishlist()

  const [products,     setProducts]     = useState([])
  const [loading,      setLoading]      = useState(true)
  const [search,       setSearch]       = useState(searchParams.get('q') ?? '')
  const [category,     setCategory]     = useState(searchParams.get('category') ?? 'All')
  const [sort,         setSort]         = useState('curated')
  const [filterOpen,   setFilterOpen]   = useState(false)
  const [priceRange,   setPriceRange]   = useState({ min: '', max: '' })
  const [activeCueIndex, setActiveCueIndex] = useState(0)

  useEffect(() => {
    const q   = searchParams.get('q') ?? ''
    const cat = searchParams.get('category') ?? 'All'
    setSearch(q)
    setCategory(cat)
  }, [searchParams])

  useEffect(() => {
    fetchProducts()
  }, [category, sort])

  // Cycle demand cues ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCueIndex((prev) => (prev + 1) % EDITORIAL_DEMAND_CUES.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('products')
        .select('*, vendor:vendors(vendor_id, business_name, owner_name, address)')
        .eq('is_active', true)

      if (category && category !== 'All') query = query.eq('category', category)
      if (priceRange.min) query = query.gte('price', Number(priceRange.min))
      if (priceRange.max) query = query.lte('price', Number(priceRange.max))

      if (sort === 'price_asc')  query = query.order('price', { ascending: true })
      if (sort === 'price_desc') query = query.order('price', { ascending: false })
      else                       query = query.order('created_at', { ascending: false })

      const { data, error } = await query

      // If Supabase has data, use it; otherwise fallback gracefully to our curated editorial catalog
      if (!error && data && data.length > 0) {
        setProducts(data)
      } else {
        let fallback = [...EDITORIAL_PRODUCTS]
        if (category && category !== 'All') {
          fallback = fallback.filter(p => p.category.toLowerCase() === category.toLowerCase())
        }
        if (priceRange.min) fallback = fallback.filter(p => p.price >= Number(priceRange.min))
        if (priceRange.max) fallback = fallback.filter(p => p.price <= Number(priceRange.max))
        if (sort === 'price_asc') fallback.sort((a, b) => a.price - b.price)
        if (sort === 'price_desc') fallback.sort((a, b) => b.price - a.price)
        setProducts(fallback)
      }
    } catch {
      // Fallback seamlessly on any network error
      setProducts(EDITORIAL_PRODUCTS)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const params = {}
    if (search.trim()) params.q = search.trim()
    if (category !== 'All') params.category = category
    setSearchParams(params)
  }

  const filteredProducts = products.filter((p) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.vendor?.business_name?.toLowerCase().includes(q)
    )
  })

  const handleAddToCart = async (e, product) => {
    e.preventDefault()
    if (!user || !isCustomer) {
      toast.error('Please sign in as a patron to add creations to your bag')
      return
    }
    const { error } = await addToCart(product.id)
    if (!error) toast.success(`"${product.name}" added to your atelier bag!`)
    else toast.error('Could not add to bag')
  }

  const handleWishlist = async (e, product) => {
    e.preventDefault()
    if (!user || !isCustomer) {
      toast.error('Please sign in to save pieces to your private lookboard')
      return
    }
    if (isInWishlist(product.id)) {
      toast('Already in your lookboard', { icon: '✨' })
      return
    }
    const { error } = await addToWishlist(product.id)
    if (!error) toast.success('Saved to your private lookboard!')
  }

  const activeCue = EDITORIAL_DEMAND_CUES[activeCueIndex]

  return (
    <div className="pt-24 min-h-screen">

      {/* ── Editorial Cover Hero Lookbook ────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/[0.08] py-16 lg:py-24">
        {/* Subtle background ambient warmth */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">

            {/* Issue Monograph Pill */}
            <div className="inline-flex items-center gap-2 editorial-badge editorial-badge-gold">
              <Sparkles size={11} /> CURATED MONOGRAPH · ISSUE Nº 04 · SPRING/SUMMER '26
            </div>

            {/* High-Fashion Editorial Headline */}
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-white leading-[1.08]">
              The Modern Art of <br />
              <span className="italic font-normal text-amber-300">Regional Craft</span> & Local Demand
            </h1>

            <p className="font-subserif italic text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Discover verified master artisans, ancestral guilds, and handcrafted goods across India. Where provenance meets modern demand intelligence.
            </p>

            {/* Editorial Search Bar */}
            <form onSubmit={handleSearch} className="max-w-xl mx-auto pt-4">
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-4.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  type="search"
                  placeholder="Search by artisan craft, guild, material or region..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#11131c] border border-white/15 focus:border-amber-400/70 rounded-full pl-12 pr-32 py-3.5 text-sm text-white placeholder-slate-500 shadow-2xl focus:outline-none transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-5 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-mono text-xs uppercase tracking-widest font-semibold rounded-full transition-all shadow-md"
                >
                  Explore
                </button>
              </div>
            </form>

            {/* Quick Filter Badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-mono text-slate-400">
              <span className="text-slate-500 uppercase text-[10px] tracking-wider">Curated:</span>
              {['Kanchipuram Silk', 'Bell Metal Davarah', 'Jaipur Terracotta', 'Chinar Walnut', 'Indigo Robe'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => { setSearch(tag); }}
                  className="hover:text-amber-300 transition-colors underline decoration-white/20 underline-offset-4"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Visible Portals: Customer Login & Vendor Login with Sign Up links */}
            {!user && (
              <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto text-left">
                {/* Customer Portal */}
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-amber-400/40 transition-all flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] uppercase text-amber-400 tracking-wider font-semibold">
                        Customer Portal
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">Patron Access</span>
                    </div>
                    <h3 className="font-editorial text-xl text-white font-normal mb-1">
                      Shopping for Creations
                    </h3>
                    <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
                      Explore multi-vendor pieces, track your orders in real-time, and save favorites.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-white/[0.06]">
                    <Link
                      to={ROUTES.CUSTOMER_LOGIN}
                      className="flex-1 text-center py-2 px-3 text-xs font-mono uppercase tracking-wider font-semibold bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                    >
                      Customer Login
                    </Link>
                    <Link
                      to={ROUTES.CUSTOMER_SIGNUP}
                      className="text-xs font-mono text-amber-400 hover:text-amber-300 underline underline-offset-4 px-2"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>

                {/* Vendor Portal */}
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-400/40 transition-all flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] uppercase text-emerald-400 tracking-wider font-semibold">
                        Vendor Portal
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">Unique Vendor ID</span>
                    </div>
                    <h3 className="font-editorial text-xl text-white font-normal mb-1">
                      Selling Your Products
                    </h3>
                    <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
                      Manage product catalog, process dispatch orders, and monitor your earnings.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-white/[0.06]">
                    <Link
                      to={ROUTES.VENDOR_LOGIN}
                      className="flex-1 text-center py-2 px-3 text-xs font-mono uppercase tracking-wider font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
                    >
                      Vendor Login
                    </Link>
                    <Link
                      to={ROUTES.VENDOR_SIGNUP}
                      className="text-xs font-mono text-emerald-400 hover:text-emerald-300 underline underline-offset-4 px-2"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Live Demand Radar (GoGrab Signature Feature) ─────────── */}
      <section id="demand-radar" className="border-b border-white/[0.08] bg-[#0c0e16] py-5 px-4 overflow-hidden">
        <div className="container">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-amber-400 font-semibold flex items-center gap-1.5">
                <Radio size={14} /> Local Demand Radar:
              </span>
            </div>

            <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/[0.02] border border-white/[0.06] rounded-lg px-4 py-2 font-mono text-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="text-white font-medium">{activeCue.query}</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-400 flex items-center gap-1">
                  <MapPin size={11} className="text-amber-400" /> {activeCue.location}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] flex-shrink-0">
                <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                  {activeCue.localStockStatus}
                </span>
                <span className="text-amber-300 font-semibold">{activeCue.searchCount} searches</span>
                <span className="text-slate-400 hidden lg:inline">Est. {activeCue.estimatedMarketSize}</span>
              </div>
            </div>

            <Link
              to={ROUTES.VENDOR_SIGNUP}
              className="text-xs font-mono uppercase tracking-wider text-amber-400 hover:text-amber-300 flex items-center gap-1 flex-shrink-0"
            >
              Fulfill Demand <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Main Catalog / Lookbook Grid ─────────────────────────── */}
      <section id="catalog" className="container py-16">

        {/* Header & Department Navigation */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-white/[0.08]">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-amber-400">
              Curated Spring Collection
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-white font-normal mt-1">
              The Artisan Catalog
            </h2>
            <p className="font-subserif italic text-base text-slate-400 mt-1">
              Select an atelier department or filter by provenance and price tier.
            </p>
          </div>

          {/* Sort & Filter Controls */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-[#11131c] border border-white/10 rounded-full px-4 py-2 pr-9 text-xs font-mono text-slate-300 appearance-none focus:outline-none focus:border-amber-400/50 cursor-pointer"
                aria-label="Sort lookbook"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>

            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="px-4 py-2 bg-white/[0.04] border border-white/10 hover:border-white/30 rounded-full text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-colors"
            >
              <Filter size={13} /> Price Tier
            </button>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none text-xs font-mono">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full uppercase tracking-wider transition-all flex-shrink-0 ${
                category === cat
                  ? 'bg-amber-400 text-black font-semibold shadow-lg shadow-amber-400/10'
                  : 'bg-white/[0.03] text-slate-400 border border-white/[0.08] hover:text-white hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Expandable Price Filter Panel */}
        {filterOpen && (
          <div className="p-5 mb-8 rounded-2xl bg-[#11131d] border border-white/10 flex flex-wrap items-end gap-4 animate-slide-down">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Min Price (₹)</label>
              <input
                type="number"
                placeholder="500"
                value={priceRange.min}
                onChange={(e) => setPriceRange(p => ({ ...p, min: e.target.value }))}
                className="w-32 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Max Price (₹)</label>
              <input
                type="number"
                placeholder="10000"
                value={priceRange.max}
                onChange={(e) => setPriceRange(p => ({ ...p, max: e.target.value }))}
                className="w-32 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </div>
            <button
              onClick={fetchProducts}
              className="px-4 py-2 bg-amber-400 text-black font-mono text-xs uppercase font-semibold rounded-lg"
            >
              Apply Filter
            </button>
            <button
              onClick={() => { setPriceRange({ min: '', max: '' }); fetchProducts() }}
              className="px-4 py-2 text-slate-400 hover:text-white font-mono text-xs uppercase"
            >
              Reset
            </button>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-6">
          <span>
            Displaying {filteredProducts.length} curated creation{filteredProducts.length !== 1 ? 's' : ''}
            {search ? ` matching "${search}"` : ''}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-amber-400/80">
            ✦ Direct from Atelier
          </span>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="skeleton aspect-product rounded-xl" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-6 w-1/3" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 space-y-4 rounded-2xl bg-white/[0.01] border border-white/5">
            <div className="text-5xl">🏺</div>
            <h3 className="font-editorial text-2xl text-white">No creations found in this edition</h3>
            <p className="font-subserif text-slate-400 max-w-md mx-auto">
              Our regional ateliers haven't listed pieces matching this criteria. Search for other materials or clear filters.
            </p>
            <button
              onClick={() => { setSearch(''); setCategory('All'); setSearchParams({}) }}
              className="btn btn-primary text-xs font-mono uppercase tracking-widest mt-2"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <EditorialProductCard
                key={product.id}
                product={product}
                isCustomer={isCustomer}
                inWishlist={isInWishlist(product.id)}
                onAddToCart={handleAddToCart}
                onWishlist={handleWishlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Featured Regional Guilds / Ateliers Spotlight ────────── */}
      <section id="ateliers" className="border-t border-white/[0.08] bg-[#07080c] py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="editorial-badge editorial-badge-gold">
              <Award size={11} /> Master Craftsmen Spotlight
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-white font-normal">
              Meet the Regional Guilds
            </h2>
            <p className="font-subserif italic text-base text-slate-400">
              Generational guardians of India’s artisanal heritage. Verified provenance and direct atelier support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURED_ATELIERS.map((atelier) => (
              <div
                key={atelier.id}
                className="rounded-2xl bg-[#0f111a] border border-white/10 p-6 flex flex-col justify-between group hover:border-amber-400/30 transition-all shadow-xl"
              >
                <div>
                  {/* Photo & Badge */}
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-5">
                    <img
                      src={atelier.photo}
                      alt={atelier.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded font-mono text-[10px] uppercase text-amber-300 border border-white/10">
                      {atelier.badge}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded font-mono text-[10px] text-slate-300">
                      Est. {atelier.since}
                    </span>
                  </div>

                  <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400">
                    {atelier.craft}
                  </span>
                  <h3 className="font-editorial text-2xl text-white mt-1">
                    {atelier.name}
                  </h3>
                  <p className="text-xs font-mono text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin size={12} className="text-slate-500" /> {atelier.location}
                  </p>

                  {/* Pull Quote */}
                  <blockquote className="font-subserif italic text-sm text-slate-300 my-4 border-l-2 border-amber-400/40 pl-3">
                    "{atelier.quote}"
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between font-mono text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] block">PATRONS</span>
                    <span className="text-white font-semibold">{atelier.stats.patrons.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">CREATIONS</span>
                    <span className="text-white font-semibold">{atelier.stats.creations} Pieces</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">RATING</span>
                    <span className="text-amber-400 font-semibold flex items-center gap-0.5">
                      <Star size={11} fill="currentColor" /> {atelier.stats.rating}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Manifesto / The GoGrab Core Loop ──────────────────────── */}
      <section className="container py-20 border-t border-white/[0.08]">
        <div className="rounded-3xl bg-gradient-to-b from-[#121420] to-[#0a0c14] border border-white/10 p-8 sm:p-14 text-center relative overflow-hidden">
          <div className="max-w-3xl mx-auto space-y-6">
            <span className="editorial-badge editorial-badge-brand">
              THE CORE ARCHITECTURE
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl text-white font-normal leading-tight">
              A Platform Engineered for <br />
              <span className="italic text-amber-300">Local Sovereignty</span>
            </h2>
            <p className="font-subserif text-lg text-slate-300 leading-relaxed">
              GoGrab solves the three fundamental bottlenecks of local commerce: decentralized discovery, transparent inventory control (Smart Stock vs Made-to-Order), and continuous demand intelligence.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 text-left">
              <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="font-mono text-xs text-amber-400 block mb-2">01 / DISCOVERY</span>
                <h4 className="font-editorial text-lg text-white mb-1">Verified Local Heritage</h4>
                <p className="text-xs text-slate-400">Buyers discover regional ateliers within their cultural and geographic radius.</p>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="font-mono text-xs text-amber-400 block mb-2">02 / INVENTORY MODE</span>
                <h4 className="font-editorial text-lg text-white mb-1">Smart Stock & Made-to-Order</h4>
                <p className="text-xs text-slate-400">Automatic stock deduction for fast goods; customizable crafting timelines for bespoke arts.</p>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="font-mono text-xs text-amber-400 block mb-2">03 / INTELLIGENCE</span>
                <h4 className="font-editorial text-lg text-white mb-1">Real-Time Demand Radar</h4>
                <p className="text-xs text-slate-400">Buyer searches that yield zero results alert local artisans to manufacture exactly what is desired.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

// ── Editorial Product Card Component (High-Fashion Lookbook Standard) ──
function EditorialProductCard({ product, isCustomer, inWishlist, onAddToCart, onWishlist }) {
  const imageUrl = product.images?.[0] || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=1200&auto=format&fit=crop'
  const isMadeToOrder = product.inventory_mode === 'made_to_order'
  const provenanceLocation = product.provenance?.region || product.vendor?.address?.split(',')[0] || 'India'

  return (
    <div className="group flex flex-col justify-between">
      <div>
        {/* Lookbook 3:4 Tall Image Frame */}
        <Link
          to={`/products/${product.id}`}
          className="relative aspect-product block rounded-2xl overflow-hidden bg-[#11131a] border border-white/[0.08] mb-4"
        >
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />

          {/* Region / Provenance Pill */}
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full font-mono text-[9px] uppercase tracking-wider text-slate-300 border border-white/10">
            {provenanceLocation}
          </span>

          {/* Inventory Mode Tag */}
          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 bg-black/75 backdrop-blur-md rounded font-mono text-[9px] uppercase tracking-widest text-amber-300 border border-amber-400/20">
            {isMadeToOrder ? `Made to Order (${product.crafting_days || 4}d)` : `Smart Stock: ${product.stock} left`}
          </span>

          {/* Wishlist Quick Save */}
          <button
            onClick={(e) => onWishlist(e, product)}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${
              inWishlist
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/30'
                : 'bg-black/50 text-slate-300 hover:text-white hover:bg-black/80'
            }`}
            aria-label="Save to Lookboard"
          >
            <Heart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
        </Link>

        {/* Textual Provenance & Title */}
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400/90 truncate">
            {product.vendor?.business_name || 'Artisan Collective'}
          </p>

          <Link to={`/products/${product.id}`}>
            <h3 className="font-editorial text-lg text-white font-normal group-hover:text-amber-300 transition-colors line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>

          {product.tagline && (
            <p className="font-subserif italic text-xs text-slate-400 line-clamp-1">
              {product.tagline}
            </p>
          )}
        </div>
      </div>

      {/* Pricing & Add to Bag */}
      <div className="pt-3 mt-3 border-t border-white/[0.06] flex items-center justify-between">
        <div>
          <span className="font-mono text-base font-semibold text-white">
            {formatPrice(product.price)}
          </span>
          {product.original_price && (
            <span className="font-mono text-xs text-slate-500 line-through ml-2">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>

        {isCustomer && (
          <button
            onClick={(e) => onAddToCart(e, product)}
            className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-amber-400 hover:text-black border border-white/10 hover:border-amber-400 transition-all font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5"
            aria-label="Add to Atelier Bag"
          >
            <ShoppingBag size={12} /> Bag
          </button>
        )}
      </div>
    </div>
  )
}
