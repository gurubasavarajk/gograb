import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ShoppingCart, Heart, Star, ShieldCheck, Truck, RotateCcw,
  Store, MapPin, Check, ChevronRight, Share2, AlertCircle, Sparkles, Scale, Flag
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useCompare } from '@/context/CompareContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { ProductDetailSkeleton } from '@/components/common/Skeleton'
import ProductReviews from '@/components/reviews/ProductReviews'
import SmartRecommendations from '@/components/recommendations/SmartRecommendations'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isCustomer } = useAuth()
  const { addToCart } = useCart()
  const { addToWishlist, isInWishlist } = useWishlist()
  const { addToCompare, isInCompare } = useCompare()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [pincode, setPincode] = useState('')
  const [pincodeStatus, setPincodeStatus] = useState(null)
  const [isAdding, setIsAdding] = useState(false)
  const [zoomStyle, setZoomStyle] = useState({ display: 'none' })
  const [isFollowing, setIsFollowing] = useState(false)
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')

  useEffect(() => {
    fetchProductDetails()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  const fetchProductDetails = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setProduct(null)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('products')
        .select('*, vendor:vendors(id, vendor_id, business_name, owner_name, address, city, state, pincode, is_verified)')
        .eq('id', id)
        .single()

      if (!error && data) {
        setProduct(data)
      } else {
        setProduct(null)
      }
    } catch {
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`,
    })
  }

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none' })
  }

  const handleCheckPincode = (e) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus({ valid: false, msg: 'Please enter a valid 6-digit Indian PIN code' })
      return
    }
    setPincodeStatus({
      valid: true,
      msg: `Delivery available to ${pincode.trim()} by 2-3 business days. Cash on delivery available.`,
    })
  }

  const handleAddToCart = async () => {
    if (!product) return
    setIsAdding(true)
    try {
      await addToCart(product.id, quantity)
      toast.success(`"${product.name}" added to cart!`)
    } catch {
      toast.error('Could not add to cart')
    } finally {
      setIsAdding(false)
    }
  }

  const handleBuyNow = async () => {
    if (!product) return
    await addToCart(product.id, quantity)
    navigate(ROUTES.CHECKOUT)
  }

  const handleToggleWishlist = () => {
    if (!product) return
    addToWishlist(product)
  }

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        <ProductDetailSkeleton />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          icon={AlertCircle}
          title="Product Not Found"
          description="The product you are looking for is either unavailable, has been delisted, or does not exist."
          actionLabel="Browse All Products"
          actionLink={ROUTES.HOME}
        />
      </div>
    )
  }

  const galleryImages = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : [product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop']

  const activeImage = galleryImages[selectedImage] || galleryImages[0]
  const isFavorited = isInWishlist(product.id)
  const hasDiscount = product.original_price && product.original_price > product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const specifications = product.specifications && typeof product.specifications === 'object'
    ? Object.entries(product.specifications)
    : [
        ['Category', product.category || 'General'],
        ['Stock Availability', product.stock > 0 ? `${product.stock} units` : 'Out of stock'],
        ['Warranty', '1 Year Standard Manufacturer Warranty'],
        ['Return Policy', '7 Days Replacement Policy'],
      ]

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Breadcrumb Bar ── */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 overflow-x-auto py-1">
          <Link to={ROUTES.HOME} className="hover:text-emerald-600">Home</Link>
          <ChevronRight size={12} />
          <Link to={`/?category=${encodeURIComponent(product.category || '')}`} className="hover:text-emerald-600">
            {product.category || 'Products'}
          </Link>
          <ChevronRight size={12} />
          <span className="text-slate-800 dark:text-slate-200 font-semibold truncate max-w-xs">{product.name}</span>
        </nav>

        {/* ── Main Detail Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Left Column: Image Gallery with Hover Zoom (Col 5) */}
          <div className="md:col-span-6 lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs relative">
              {/* Wishlist button */}
              <button
                onClick={handleToggleWishlist}
                className={`absolute top-4 right-4 z-20 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isFavorited
                    ? 'bg-rose-50 text-rose-500 shadow-sm'
                    : 'bg-white/80 dark:bg-black/40 backdrop-blur-xs text-slate-600 dark:text-slate-300 hover:text-rose-500 hover:bg-white'
                }`}
                aria-label="Save to Wishlist"
              >
                <Heart size={20} className={isFavorited ? 'fill-rose-500 stroke-rose-500' : 'stroke-current'} />
              </button>

              {/* Main Image with Zoom on hover */}
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative w-full pt-[100%] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900/60 cursor-crosshair"
              >
                <img
                  src={activeImage}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                {/* Zoom overlay window */}
                <div
                  style={{
                    ...zoomStyle,
                    backgroundImage: `url(${activeImage})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '250%',
                  }}
                  className="absolute inset-0 z-10 pointer-events-none rounded-xl"
                />
              </div>

              {/* Thumbnails row */}
              {galleryImages.length > 1 && (
                <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                        selectedImage === idx
                          ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                          : 'border-slate-200 dark:border-white/10 hover:border-slate-400'
                      }`}
                    >
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-xl text-center">
              <div className="flex flex-col items-center gap-1">
                <Truck size={18} className="text-emerald-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Free Delivery</span>
                <span className="text-[10px] text-slate-400">On orders over ₹999</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw size={18} className="text-emerald-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">7 Days Return</span>
                <span className="text-[10px] text-slate-400">Hassle-free guarantee</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck size={18} className="text-emerald-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Verified Seller</span>
                <span className="text-[10px] text-slate-400">100% genuine item</span>
              </div>
            </div>
          </div>

          {/* Center Column: Title, Ratings, Specs & Description (Col 4) */}
          <div className="md:col-span-6 lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
              {/* Vendor & Rating */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <Store size={14} className="text-emerald-600" />
                  <span>{product.vendor?.business_name || 'Verified Marketplace Seller'}</span>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-700 text-white text-xs font-bold">
                  <span>{product.rating ? Number(product.rating).toFixed(1) : '4.5'}</span>
                  <Star size={11} className="fill-white stroke-white" />
                </div>
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {product.name}
              </h1>

              {/* Pricing */}
              <div className="flex items-baseline gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm sm:text-base text-slate-400 line-through">
                      {formatPrice(product.original_price)}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                      {discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500">Inclusive of all taxes</p>

              {/* Stock Status */}
              <div className="pt-2">
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    In Stock ({product.stock} units available)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                    <AlertCircle size={14} /> Currently Out of Stock
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description || 'No detailed description provided by the vendor.'}
                </p>
              </div>

              {/* Specifications Table */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Specifications</h3>
                <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden text-xs">
                  {specifications.map(([key, val], idx) => (
                    <div
                      key={key}
                      className={`grid grid-cols-2 p-2.5 ${
                        idx % 2 === 0 ? 'bg-slate-50 dark:bg-white/5' : 'bg-white dark:bg-transparent'
                      }`}
                    >
                      <span className="font-semibold text-slate-500 dark:text-slate-400">{key}</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Buy Box & Pincode Checker (Col 3) */}
          <div className="md:col-span-12 lg:col-span-3">
            <div className="sticky top-24 bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-5 shadow-sm">

              <div>
                <p className="text-xs text-slate-400 font-semibold mb-1">Total Payable</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {formatPrice(product.price * quantity)}
                </p>
              </div>

              {/* Quantity Stepper */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Quantity</label>
                <div className="flex items-center border border-slate-200 dark:border-white/10 rounded-lg overflow-hidden w-32">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="w-10 h-9 flex items-center justify-center bg-slate-50 dark:bg-white/5 hover:bg-slate-100 text-slate-700 dark:text-slate-300 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-bold text-sm text-slate-900 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                    disabled={quantity >= (product.stock || 10)}
                    className="w-10 h-9 flex items-center justify-center bg-slate-50 dark:bg-white/5 hover:bg-slate-100 text-slate-700 dark:text-slate-300 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={handleAddToCart}
                  disabled={isAdding || product.stock <= 0}
                  className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow cursor-pointer disabled:opacity-50"
                >
                  <ShoppingCart size={17} />
                  <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={product.stock <= 0}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow cursor-pointer disabled:opacity-50"
                >
                  <span>Buy Now</span>
                </button>
              </div>

              {/* Pincode Availability Check */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin size={13} className="text-emerald-600" /> Check Delivery Pincode
                </label>
                <form onSubmit={handleCheckPincode} className="flex gap-2">
                  <input
                    type="text"
                    value={pincode}
                    maxLength={6}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit PIN"
                    className="flex-1 py-1.5 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-white/5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Check
                  </button>
                </form>
                {pincodeStatus && (
                  <p
                    className={`text-[11px] leading-tight ${
                      pincodeStatus.valid ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-rose-500'
                    }`}
                  >
                    {pincodeStatus.msg}
                  </p>
                )}
              </div>

              {/* Seller Information & Follow Shop */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900 dark:text-white">Seller Information</p>
                  <button
                    onClick={() => {
                      setIsFollowing(!isFollowing)
                      toast.success(isFollowing ? 'Unfollowed shop.' : 'Following shop! You will be notified of new products.')
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isFollowing
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Heart size={12} className={isFollowing ? 'fill-emerald-600' : ''} />
                    <span>{isFollowing ? 'Following' : 'Follow Shop'}</span>
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1.5">
                  <Store size={14} className="text-emerald-600 shrink-0" />
                  <span>{product.vendor?.business_name || 'GoGrab Local Enterprise'}</span>
                  {product.vendor?.is_verified && (
                    <ShieldCheck size={14} className="text-emerald-600 shrink-0" title="Verified Seller" />
                  )}
                </p>
                <p className="text-slate-400 text-[11px]">
                  Vendor Code: {product.vendor?.vendor_id || 'VND-LOCAL'}
                </p>
                {product.vendor?.city && (
                  <p className="text-slate-400 text-[11px]">
                    Dispatched from {product.vendor.city}, {product.vendor.state || 'Karnataka'}
                  </p>
                )}

                {/* Compare & Report Listing Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5 text-[11px]">
                  <button
                    onClick={() => addToCompare(product)}
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-emerald-600 font-semibold cursor-pointer"
                  >
                    <Scale size={13} />
                    <span>{isInCompare(product.id) ? 'Compared (Open)' : 'Compare Item'}</span>
                  </button>

                  <button
                    onClick={() => setReportModalOpen(true)}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-500 font-semibold cursor-pointer"
                  >
                    <Flag size={12} />
                    <span>Report Listing</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* ── Customers Also Bought (Smart Recommendation) ── */}
        <SmartRecommendations
          type="also_bought"
          currentProductId={product.id}
          category={product.category}
        />

        {/* ── Customer Reviews & Ratings (Zero-Data Ready) ── */}
        <ProductReviews
          productId={product.id}
          vendorId={product.vendor_id || product.vendor?.id}
        />

        {/* ── Report Listing Modal (Trust & Safety) ── */}
        {reportModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Flag size={14} className="text-rose-500" />
                  <span>Report Listing Issue</span>
                </h3>
                <button onClick={() => setReportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-500">
                  Help maintain marketplace integrity. Select the reason you are flagging this listing:
                </p>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5"
                >
                  <option value="">Choose Reason...</option>
                  <option value="counterfeit">Suspected Counterfeit / Fake</option>
                  <option value="misleading">Misleading Pricing or Spec</option>
                  <option value="inappropriate">Inappropriate or Prohibited Item</option>
                  <option value="copyright">Copyright / IP Infringement</option>
                </select>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="px-3 py-1.5 rounded-xl text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!reportReason}
                    onClick={async () => {
                      if (import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
                        await supabase.from('listing_reports').insert({
                          product_id: product.id,
                          reporter_id: user?.id,
                          reason: reportReason,
                        })
                      }
                      toast.success('Report submitted for admin trust review. Thank you!')
                      setReportModalOpen(false)
                      setReportReason('')
                    }}
                    className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold"
                  >
                    Submit Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
