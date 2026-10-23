import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ShoppingBag, Heart, Star, ShieldCheck, Truck, RotateCcw,
  MapPin, Award, Sparkles, ChevronRight, Share2
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { getEditorialProductById, EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isCustomer } = useAuth()
  const { addToCart } = useCart()
  const { addToWishlist, isInWishlist } = useWishlist()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetchProductDetails()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  const fetchProductDetails = async () => {
    setLoading(true)
    try {
      // First check editorial curated catalog
      const editorialMatch = getEditorialProductById(id)
      if (editorialMatch) {
        setProduct(editorialMatch)
        setLoading(false)
        return
      }

      // Check Supabase if it's a UUID
      const { data, error } = await supabase
        .from('products')
        .select('*, vendor:vendors(vendor_id, business_name, owner_name, address)')
        .eq('id', id)
        .single()

      if (!error && data) {
        setProduct(data)
      } else {
        // Fallback to first editorial product if ID not found
        setProduct(EDITORIAL_PRODUCTS[0])
      }
    } catch {
      setProduct(EDITORIAL_PRODUCTS[0])
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!user || !isCustomer) {
      toast.error('Please sign in as a patron to add this creation')
      navigate(ROUTES.CUSTOMER_LOGIN)
      return
    }
    const { error } = await addToCart(product.id, quantity)
    if (!error) {
      toast.success(`Added ${quantity} unit(s) of "${product.name}" to your atelier bag!`)
    } else {
      toast.error('Could not add to bag')
    }
  }

  const handleBuyNow = async () => {
    if (!user || !isCustomer) {
      toast.error('Please sign in to proceed with acquisition')
      navigate(ROUTES.CUSTOMER_LOGIN)
      return
    }
    await addToCart(product.id, quantity)
    navigate(ROUTES.CHECKOUT)
  }

  const handleWishlistToggle = async () => {
    if (!user || !isCustomer) {
      toast.error('Please sign in to save pieces')
      navigate(ROUTES.CUSTOMER_LOGIN)
      return
    }
    if (isInWishlist(product.id)) {
      toast('Already saved in your lookboard', { icon: '✨' })
      return
    }
    const { error } = await addToWishlist(product.id)
    if (!error) toast.success('Saved to your private lookboard!')
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Monograph link copied to clipboard!')
    }
  }

  if (loading || !product) {
    return (
      <div className="min-h-screen pt-32 container max-w-6xl pb-20">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="skeleton aspect-product rounded-2xl" />
          <div className="space-y-6">
            <div className="skeleton h-8 w-3/4" />
            <div className="skeleton h-6 w-1/3" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=1200&auto=format&fit=crop']

  const isMadeToOrder = product.inventory_mode === 'made_to_order'
  const provenance = product.provenance || {
    region: product.vendor?.address || 'India',
    guild: product.vendor?.business_name || 'Independent Artisan Guild',
    artisan: product.vendor?.owner_name || 'Master Craftsman',
    technique: 'Ancestral handcrafting',
    materials: 'Natural indigenous materials',
    dimensions: 'Standard artisanal specifications',
    lead_time: isMadeToOrder ? 'Crafted in 4-6 business days' : 'Ready for next-day dispatch',
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-7xl">

        {/* ── Breadcrumb Navigation ─────────────────────────────────── */}
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-8">
          <Link to={ROUTES.HOME} className="hover:text-amber-300 transition-colors">Lookbook</Link>
          <ChevronRight size={12} />
          <Link to={`/?category=${encodeURIComponent(product.category || 'All')}`} className="hover:text-amber-300 transition-colors">
            {product.category || 'Curated'}
          </Link>
          <ChevronRight size={12} />
          <span className="text-slate-400 truncate max-w-[200px]">{product.name}</span>
        </div>

        {/* ── Top Lookbook Showcase Grid ────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

          {/* Left: Gallery Stack (Columns 1 to 7) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Primary Viewport */}
            <div className="relative aspect-product rounded-3xl overflow-hidden bg-[#11131a] border border-white/10 shadow-2xl">
              <img
                src={images[selectedImage] || images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Floating Monograph Badge */}
              <span className="absolute top-4 left-4 editorial-badge editorial-badge-gold backdrop-blur-md">
                <Sparkles size={11} /> ATELIER ARCHIVE · {product.vendor?.vendor_id || 'VERIFIED'}
              </span>

              {/* Share & Wishlist Floating Icons */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md text-slate-300 hover:text-white flex items-center justify-center transition-all border border-white/10"
                  aria-label="Share Monograph"
                >
                  <Share2 size={15} />
                </button>
                <button
                  onClick={handleWishlistToggle}
                  className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all border ${
                    isInWishlist(product.id)
                      ? 'bg-amber-500 text-black border-amber-400'
                      : 'bg-black/60 text-slate-300 hover:text-white border-white/10'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart size={15} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Inventory Pill Overlay */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-mono">
                <span className="px-3 py-1 bg-black/75 backdrop-blur-md rounded-full text-amber-300 border border-amber-400/30">
                  {isMadeToOrder
                    ? `✦ Made to Order: ${product.crafting_days || 5} Days Handcrafting`
                    : `✦ Smart Stock: ${product.stock} Units Remaining`}
                </span>
                <span className="px-3 py-1 bg-black/75 backdrop-blur-md rounded-full text-slate-300 border border-white/10 hidden sm:inline">
                  {provenance.region}
                </span>
              </div>
            </div>

            {/* Thumbnail Navigation Strip */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-amber-400 opacity-100 scale-105'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Atelier Dossier & Acquisition Desk (Columns 8 to 12) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-6">

              {/* Guild & Vendor Provenance Card */}
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.08] flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400 block">
                    {provenance.guild}
                  </span>
                  <p className="font-editorial text-lg text-white font-normal mt-0.5">
                    {product.vendor?.business_name || 'The Artisan Guild'}
                  </p>
                  <p className="text-xs font-mono text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin size={11} className="text-amber-400" /> {provenance.region}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-amber-400/10 border border-amber-400/30 text-amber-300 font-mono text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Award size={12} /> Verified
                </span>
              </div>

              {/* Title & Tagline */}
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl text-white font-normal leading-tight">
                  {product.name}
                </h1>
                {product.tagline && (
                  <p className="font-subserif italic text-lg text-slate-400 mt-2">
                    {product.tagline}
                  </p>
                )}
              </div>

              {/* Star Rating & Patrons */}
              <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={i < Math.floor(product.rating || 5) ? 'currentColor' : 'none'}
                    />
                  ))}
                  <span className="font-bold text-white ml-1">{product.rating || 4.9}</span>
                </div>
                <span className="text-white/20">|</span>
                <span>{product.reviews_count || 48} Verified Patrons</span>
              </div>

              {/* Pricing Section */}
              <div className="p-5 rounded-2xl bg-[#0f111a] border border-white/10 flex items-baseline justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                    Acquisition Price
                  </span>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-3xl font-bold text-white">
                      {formatPrice(product.price)}
                    </span>
                    {product.original_price && (
                      <span className="font-mono text-sm text-slate-500 line-through">
                        {formatPrice(product.original_price)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="editorial-badge editorial-badge-gold">
                  Taxes Included
                </span>
              </div>

              {/* Description Paragraph */}
              <p className="font-sans text-sm text-slate-300 leading-relaxed">
                {product.description}
              </p>

              {/* Quantity Selector & Mode Warning */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    Quantity
                  </label>
                  <span className="font-mono text-xs text-slate-400">
                    {isMadeToOrder ? 'Custom Crafting' : `${product.stock} Available`}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-white/10 rounded-xl bg-white/[0.02] p-1 font-mono text-sm">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-9 h-9 rounded-lg hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                      disabled={quantity <= 1}
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold text-white">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-9 h-9 rounded-lg hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                      disabled={!isMadeToOrder && quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>

                  <span className="text-xs font-mono text-slate-500">
                    Total: <strong className="text-white">{formatPrice(product.price * quantity)}</strong>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                <button
                  onClick={handleAddToCart}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-mono text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/10"
                >
                  <ShoppingBag size={16} /> Add to Atelier Bag
                </button>

                <button
                  onClick={handleBuyNow}
                  className="w-full py-3.5 rounded-xl border border-white/15 hover:border-amber-400/50 bg-white/[0.02] text-white font-mono text-xs uppercase tracking-widest transition-all"
                >
                  Instant Acquisition (Direct Checkout)
                </button>
              </div>

              {/* Trust Guarantees */}
              <div className="pt-4 border-t border-white/[0.08] grid grid-cols-2 gap-3 text-[11px] font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <Truck size={14} className="text-amber-400" />
                  <span>Insured Express Transit</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-amber-400" />
                  <span>Cashfree Verified Escrow</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award size={14} className="text-amber-400" />
                  <span>Provenance Certificate</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw size={14} className="text-amber-400" />
                  <span>7-Day Return Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Provenance & Craftsmanship Manifest Section ─────────── */}
        <section className="mt-24 pt-16 border-t border-white/[0.08]">
          <div className="max-w-4xl mx-auto space-y-10">

            {/* Section Header */}
            <div className="text-center space-y-2">
              <span className="editorial-badge editorial-badge-gold">
                ARCHIVAL SPECIFICATIONS
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-white font-normal">
                Craftsmanship & Provenance Manifest
              </h2>
            </div>

            {/* Manifest Table */}
            <div className="rounded-2xl bg-[#0f111a] border border-white/10 overflow-hidden font-mono text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
                <div className="divide-y divide-white/[0.06] p-6 space-y-4">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">Geographic Origin</span>
                    <span className="text-white text-sm font-semibold">{provenance.region}</span>
                  </div>
                  <div className="pt-4">
                    <span className="text-slate-500 uppercase text-[10px] block">Artisan Guild</span>
                    <span className="text-white text-sm font-semibold">{provenance.guild}</span>
                  </div>
                  <div className="pt-4">
                    <span className="text-slate-500 uppercase text-[10px] block">Master Craftsman</span>
                    <span className="text-white text-sm font-semibold">{provenance.artisan}</span>
                  </div>
                  <div className="pt-4">
                    <span className="text-slate-500 uppercase text-[10px] block">Ancestral Technique</span>
                    <span className="text-slate-300">{provenance.technique}</span>
                  </div>
                </div>

                <div className="divide-y divide-white/[0.06] p-6 space-y-4">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">Authentic Materials</span>
                    <span className="text-white text-sm font-semibold">{provenance.materials}</span>
                  </div>
                  <div className="pt-4">
                    <span className="text-slate-500 uppercase text-[10px] block">Piece Dimensions</span>
                    <span className="text-slate-300">{provenance.dimensions}</span>
                  </div>
                  <div className="pt-4">
                    <span className="text-slate-500 uppercase text-[10px] block">Fulfillment Lead Time</span>
                    <span className="text-amber-300">{provenance.lead_time}</span>
                  </div>
                  <div className="pt-4">
                    <span className="text-slate-500 uppercase text-[10px] block">Inventory Architecture</span>
                    <span className="text-emerald-400">
                      {isMadeToOrder ? 'Made-to-Order (Low Waste)' : 'Smart Stock (Auto Deduction)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Curated Recommendations ──────────────────────────────── */}
        <section className="mt-24 pt-16 border-t border-white/[0.08]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-amber-400">Related Curations</span>
              <h3 className="font-editorial text-2xl sm:text-3xl text-white font-normal mt-1">
                From the Same Guild Network
              </h3>
            </div>
            <Link to={ROUTES.HOME} className="text-xs font-mono uppercase text-amber-400 hover:text-amber-300">
              View Lookbook →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {EDITORIAL_PRODUCTS.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to={`/products/${item.id}`}
                className="group space-y-3"
              >
                <div className="aspect-product rounded-xl overflow-hidden bg-[#11131a] border border-white/10">
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-amber-400 truncate">
                    {item.vendor?.business_name}
                  </p>
                  <h4 className="font-editorial text-sm text-white group-hover:text-amber-300 transition-colors line-clamp-1">
                    {item.name}
                  </h4>
                  <p className="font-mono text-xs text-slate-300 mt-1">
                    {formatPrice(item.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
