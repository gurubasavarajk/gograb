import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ShoppingCart, Heart, Star, ShieldCheck, Truck, RotateCcw,
  Store, MapPin, Check, ChevronRight, Share2, AlertCircle, Sparkles,
  Scale, Flag, MessageCircle, MessageSquare, Copy, ExternalLink, X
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

  // Hyperlocal and social communication state
  const [nearbyShops, setNearbyShops] = useState([])
  const [loadingNearby, setLoadingNearby] = useState(false)
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false)
  const [inquiryName, setInquiryName] = useState('')
  const [inquiryPhone, setInquiryPhone] = useState('')
  const [inquiryMessage, setInquiryMessage] = useState('')
  const [submittingInquiry, setSubmittingInquiry] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)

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
        .select('*, vendor:vendors(*)')
        .eq('id', id)
        .single()

      if (!error && data) {
        setProduct(data)
        fetchNearbyAlternatives(data)
      } else {
        setProduct(null)
      }
    } catch {
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  // Fetch same/similar products at other nearby vendors
  const fetchNearbyAlternatives = async (currentProd) => {
    if (!currentProd) return
    setLoadingNearby(true)
    try {
      let query = supabase
        .from('products')
        .select('*, vendor:vendors(*)')
        .neq('vendor_id', currentProd.vendor_id)
        .eq('is_active', true)
        .limit(3)

      if (currentProd.category) {
        query = query.eq('category', currentProd.category)
      }

      const { data, error } = await query
      if (!error && Array.isArray(data)) {
        setNearbyShops(data)
      } else {
        setNearbyShops([])
      }
    } catch {
      setNearbyShops([])
    } finally {
      setLoadingNearby(false)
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
    const vendorPin = product?.vendor?.pincode || product?.vendor?.address?.pincode
    const isNearby = vendorPin && vendorPin.toString().slice(0, 3) === pincode.trim().slice(0, 3)
    setPincodeStatus({
      valid: true,
      msg: isNearby
        ? `Hyperlocal zone! Same-day local pickup or 2-4 hr delivery available to ${pincode.trim()}.`
        : `Standard delivery available to ${pincode.trim()} in 2-3 business days.`,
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

  const handleSendInquiry = async (e) => {
    e.preventDefault()
    if (!inquiryMessage.trim()) {
      toast.error('Please enter a message or question for the shop.')
      return
    }
    setSubmittingInquiry(true)
    try {
      const vendorId = product.vendor?.id || product.vendor_id
      const { error } = await supabase.from('inquiries').insert([
        {
          vendor_id: vendorId,
          product_id: product.id,
          customer_name: inquiryName.trim() || user?.user_metadata?.full_name || 'Interested Customer',
          customer_phone: inquiryPhone.trim() || 'Not provided',
          message: inquiryMessage.trim(),
        },
      ])

      if (error) {
        toast.error('Could not send enquiry. Please try WhatsApp.')
      } else {
        toast.success('Your enquiry was sent directly to the vendor dashboard!')
        setInquiryModalOpen(false)
        setInquiryMessage('')
        setInquiryPhone('')
      }
    } catch {
      toast.error('Could not send enquiry.')
    } finally {
      setSubmittingInquiry(false)
    }
  }

  // Construct WhatsApp click-to-chat URL
  const vendorWhatsapp = product?.vendor?.contact_whatsapp || product?.vendor?.phone
  const cleanPhone = vendorWhatsapp ? vendorWhatsapp.replace(/\D/g, '') : ''
  const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone
  const whatsappUrl = formattedPhone
    ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
        `Hi! I saw your product "${product?.name}" (₹${product?.price}) on GoGrab and have a question: `
      )}`
    : `https://wa.me/?text=${encodeURIComponent(
        `Check out "${product?.name}" from ${product?.vendor?.business_name || 'local shop'} on GoGrab: ${window.location.href}`
      )}`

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
          actionLink={ROUTES.CUSTOMER_HOME}
        />
      </div>
    )
  }

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : ['/images/placeholder-product.svg']

  const discountPercent = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const vendorSlug = product.vendor?.slug || product.vendor?.vendor_id || product.vendor?.id

  return (
    <div className="min-h-screen pb-16 bg-[#F5F6F2] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-8">

        {/* ── Breadcrumbs ── */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 overflow-x-auto whitespace-nowrap py-1">
          <Link to={ROUTES.CUSTOMER_HOME} className="hover:text-[#254336] transition-colors">Home</Link>
          <ChevronRight size={12} />
          {product.category && (
            <>
              <Link to={`/customer?category=${encodeURIComponent(product.category)}`} className="hover:text-[#254336] transition-colors">
                {product.category}
              </Link>
              <ChevronRight size={12} />
            </>
          )}
          {product.vendor && (
            <>
              <Link to={`/shop/${vendorSlug}`} className="hover:text-[#254336] transition-colors">
                {product.vendor.business_name}
              </Link>
              <ChevronRight size={12} />
            </>
          )}
          <span className="text-slate-800 dark:text-white font-medium line-clamp-1">{product.name}</span>
        </nav>

        {/* ── Main Product Grid (3 Columns) ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

          {/* Left Column: Image Gallery & Magnifier (Col 5) */}
          <div className="md:col-span-6 lg:col-span-5 space-y-4">
            <div
              className="relative w-full aspect-square rounded-2xl bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 overflow-hidden cursor-crosshair shadow-sm"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-contain p-4"
              />

              {/* Zoom overlay on hover */}
              <div
                className="absolute inset-0 pointer-events-none hidden md:block"
                style={{
                  ...zoomStyle,
                  backgroundImage: `url(${images[selectedImage]})`,
                  backgroundSize: '200%',
                }}
              />

              {/* Local Badge */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#254336] text-white shadow-xs">
                  Local Shop
                </span>
                {discountPercent > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white shadow-xs">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              {/* Wishlist Floating Button */}
              <button
                onClick={handleToggleWishlist}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur-xs flex items-center justify-center text-slate-700 dark:text-white hover:text-rose-500 shadow-xs transition-colors cursor-pointer"
                title="Save to Wishlist"
              >
                <Heart size={18} className={isInWishlist(product.id) ? 'fill-rose-500 text-rose-500' : ''} />
              </button>
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-white dark:bg-[#141724] shrink-0 transition-all cursor-pointer ${
                      selectedImage === idx ? 'border-[#254336] scale-105' : 'border-[#E2E5DF] dark:border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Center Column: Product Details & Specs (Col 4) */}
          <div className="md:col-span-6 lg:col-span-4 space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DDE5DE] text-[#254336]">
                  {product.category || 'Local Essentials'}
                </span>
                {product.vendor?.offers_pickup && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                    Pickup available today
                  </span>
                )}
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#254336] dark:text-white leading-tight">
                {product.name}
              </h1>

              {/* Vendor Link */}
              <div className="mt-2 flex items-center gap-2 text-xs">
                <span className="text-slate-500">Sold by</span>
                <Link
                  to={`/shop/${vendorSlug}`}
                  className="font-bold text-[#254336] hover:underline flex items-center gap-1"
                >
                  <Store size={14} className="text-[#6B8F71]" />
                  <span>{product.vendor?.business_name || 'Neighborhood Store'}</span>
                </Link>
                {product.vendor?.is_verified && (
                  <ShieldCheck size={14} className="text-[#254336]" title="Verified Local Merchant" />
                )}
              </div>
            </div>

            {/* Rating & Reviews */}
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">
                <Star size={13} className="fill-amber-400 stroke-amber-400" />
                <span>{product.rating || '4.8'}</span>
              </div>
              <span className="text-slate-400">•</span>
              <a href="#reviews" className="text-slate-500 hover:text-[#254336] underline">
                {product.review_count || 12} customer reviews
              </a>
            </div>

            {/* Pricing Section */}
            <div className="pt-2 border-t border-[#E2E5DF] dark:border-white/10">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#254336] dark:text-white">
                  {formatPrice(product.price)}
                </span>
                {product.original_price && product.original_price > product.price && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(product.original_price)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Inclusive of all local GST taxes</p>
            </div>

            {/* Product Variants (if configured) */}
            {Array.isArray(product.variants) && product.variants.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#E2E5DF] dark:border-white/10">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Available Options</label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg border border-[#E2E5DF] bg-white text-xs font-medium text-[#254336]"
                    >
                      {v.name}: {v.option} {v.price_diff ? `(+${formatPrice(v.price_diff)})` : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2 pt-2 border-t border-[#E2E5DF] dark:border-white/10">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">About This Item</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {product.description || 'Authentic quality product sourced directly from verified neighborhood businesses.'}
              </p>
            </div>

            {/* Hyperlocal Trust Signals */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E5DF] dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10">
                <Truck size={16} className="text-[#254336] shrink-0" />
                <div>
                  <p className="font-bold text-[11px]">Local Fulfilment</p>
                  <p className="text-[10px] text-slate-400">
                    {product.vendor?.delivery_time_est || '2-4 hr delivery or pickup'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10">
                <RotateCcw size={16} className="text-[#254336] shrink-0" />
                <div>
                  <p className="font-bold text-[11px]">Direct Support</p>
                  <p className="text-[10px] text-slate-400">Supports neighborhood livelihoods</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Buy Box & Seller Contact (Col 3) */}
          <div className="md:col-span-12 lg:col-span-3">
            <div className="sticky top-24 bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-2xl p-5 space-y-4 shadow-sm">

              <div>
                <p className="text-xs text-slate-400 font-semibold mb-1">Total Payable</p>
                <p className="text-2xl font-bold text-[#254336] dark:text-white">
                  {formatPrice(product.price * quantity)}
                </p>
              </div>

              {/* Quantity Stepper */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Quantity</label>
                <div className="flex items-center border border-[#E2E5DF] dark:border-white/10 rounded-lg overflow-hidden w-32">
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
              <div className="space-y-2 pt-1">
                <button
                  onClick={handleAddToCart}
                  disabled={isAdding || product.stock <= 0}
                  className="w-full py-2.5 px-4 rounded-xl border-2 border-[#254336] text-[#254336] hover:bg-[#F5F6F2] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <ShoppingCart size={15} />
                  <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={product.stock <= 0}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <span>Buy Now (Instant Checkout)</span>
                </button>
              </div>

              {/* Direct Seller Communication: WhatsApp & Enquiry */}
              <div className="pt-3 border-t border-[#E2E5DF] dark:border-white/10 space-y-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle size={15} />
                  <span>Chat on WhatsApp</span>
                </a>

                <button
                  onClick={() => setInquiryModalOpen(true)}
                  className="w-full py-2 px-3 rounded-xl border border-[#E2E5DF] hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageSquare size={14} />
                  <span>Ask Seller a Question</span>
                </button>

                <button
                  onClick={() => setShareModalOpen(true)}
                  className="w-full py-1.5 px-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 size={13} />
                  <span>Share Product</span>
                </button>
              </div>

              {/* Pincode Availability Check */}
              <div className="pt-3 border-t border-[#E2E5DF] dark:border-white/10 space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <MapPin size={12} className="text-[#254336]" /> Check Delivery Pincode
                </label>
                <form onSubmit={handleCheckPincode} className="flex gap-1.5">
                  <input
                    type="text"
                    value={pincode}
                    maxLength={6}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit PIN"
                    className="flex-1 py-1.5 px-2.5 rounded-lg border border-[#E2E5DF] dark:border-white/10 text-xs bg-slate-50 dark:bg-white/5 focus:outline-none focus:ring-1 focus:ring-[#254336]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#254336] text-white text-xs font-semibold cursor-pointer"
                  >
                    Check
                  </button>
                </form>
                {pincodeStatus && (
                  <p
                    className={`text-[11px] leading-tight ${
                      pincodeStatus.valid ? 'text-[#254336] font-medium' : 'text-rose-500'
                    }`}
                  >
                    {pincodeStatus.msg}
                  </p>
                )}
              </div>

              {/* Seller Information & Storefront Link */}
              <div className="pt-3 border-t border-[#E2E5DF] dark:border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900 dark:text-white">Store Profile</p>
                  <button
                    onClick={() => {
                      setIsFollowing(!isFollowing)
                      toast.success(isFollowing ? 'Unfollowed shop.' : 'Following shop! You will be notified of new products.')
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isFollowing
                        ? 'bg-[#DDE5DE] text-[#254336]'
                        : 'border border-[#E2E5DF] hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Heart size={11} className={isFollowing ? 'fill-[#254336] text-[#254336]' : ''} />
                    <span>{isFollowing ? 'Following' : 'Follow'}</span>
                  </button>
                </div>

                <Link
                  to={`/shop/${vendorSlug}`}
                  className="block p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-[#E2E5DF] dark:border-white/10 hover:border-[#254336] transition-colors"
                >
                  <p className="font-bold text-[#254336] dark:text-white flex items-center justify-between">
                    <span>{product.vendor?.business_name || 'GoGrab Local Enterprise'}</span>
                    <ExternalLink size={12} className="text-slate-400" />
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {product.vendor?.city || 'Local Store'} • Verified Seller
                  </p>
                  <p className="text-[11px] text-[#6B8F71] font-semibold mt-1">
                    Visit Public Storefront →
                  </p>
                </Link>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <button
                    onClick={() => addToCompare(product)}
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-[#254336] font-semibold cursor-pointer"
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

        {/* ── Compare Options: "Same Product at Nearby Shops" ── */}
        <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E5DF] dark:border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#DDE5DE] text-[#254336]">
                  <Scale size={16} />
                </span>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#254336] dark:text-white">
                  Compare: Same or Similar Products at Nearby Shops
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Check pricing, distance, and pickup availability across alternative neighborhood stores
              </p>
            </div>
            <Link to={ROUTES.SHOPS} className="text-xs font-semibold text-[#254336] hover:underline">
              Browse All Shops →
            </Link>
          </div>

          {loadingNearby ? (
            <p className="text-xs text-slate-400 py-4">Checking neighborhood shops...</p>
          ) : nearbyShops.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 space-y-1">
              <Store size={28} className="mx-auto text-slate-300 mb-1" />
              <p className="font-semibold text-slate-600 dark:text-slate-300">
                Exclusive item from {product.vendor?.business_name || 'this shop'}!
              </p>
              <p className="text-slate-400">No other registered shop is currently offering this exact item in your area.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E5DF] dark:border-white/10 text-slate-400">
                    <th className="py-2.5">Shop Name</th>
                    <th className="py-2.5">Distance</th>
                    <th className="py-2.5">Price</th>
                    <th className="py-2.5">Fulfillment</th>
                    <th className="py-2.5">Rating</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5DF] dark:border-white/5">
                  {/* Current shop row */}
                  <tr className="bg-[#DDE5DE]/30 font-semibold">
                    <td className="py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#254336]">{product.vendor?.business_name}</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#254336] text-white">Current</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-600">Local Area</td>
                    <td className="py-3 font-bold text-[#254336]">{formatPrice(product.price)}</td>
                    <td className="py-3 text-slate-600">
                      {product.vendor?.offers_pickup ? 'Pickup Today & Delivery' : 'Standard Delivery'}
                    </td>
                    <td className="py-3 font-bold text-amber-500">★ {product.rating || '4.8'}</td>
                    <td className="py-3 text-right">
                      <span className="text-[11px] text-[#254336] font-bold">Selected</span>
                    </td>
                  </tr>

                  {/* Alternative shops */}
                  {nearbyShops.map((alt) => (
                    <tr key={alt.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                      <td className="py-3 font-semibold text-slate-900 dark:text-white">
                        <Link
                          to={`/shop/${alt.vendor?.slug || alt.vendor?.vendor_id || alt.vendor?.id}`}
                          className="hover:underline flex items-center gap-1"
                        >
                          <span>{alt.vendor?.business_name || 'Nearby Shop'}</span>
                          <ExternalLink size={11} className="text-slate-400" />
                        </Link>
                      </td>
                      <td className="py-3 text-slate-500">
                        {alt.vendor?.city || 'Within City'}
                      </td>
                      <td className="py-3 font-bold text-slate-900 dark:text-white">
                        {formatPrice(alt.price)}
                      </td>
                      <td className="py-3 text-slate-600">
                        {alt.vendor?.offers_pickup ? (
                          <span className="text-emerald-700 font-semibold">Pickup available today</span>
                        ) : (
                          'Delivery available'
                        )}
                      </td>
                      <td className="py-3 font-bold text-amber-500">
                        ★ {alt.rating || '4.6'}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          to={`/products/${alt.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#254336] text-white font-bold text-[11px] hover:bg-[#1e362c] transition-colors"
                        >
                          <span>View Product</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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

        {/* ── In-App Inquiry Modal (Direct to Vendor Dashboard) ── */}
        {inquiryModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E5DF] dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#DDE5DE] text-[#254336]">
                    <MessageSquare size={16} />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#254336] dark:text-white">
                      Ask {product.vendor?.business_name || 'Seller'} a Question
                    </h3>
                    <p className="text-[11px] text-slate-400">Direct enquiry sent to vendor portal</p>
                  </div>
                </div>
                <button onClick={() => setInquiryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSendInquiry} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Your Name</label>
                  <input
                    type="text"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full py-2 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Phone or WhatsApp (optional)</label>
                  <input
                    type="tel"
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="For vendor callback"
                    className="w-full py-2 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Question / Enquiry</label>
                  <textarea
                    rows={3}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Is this available in bulk? Can I pick it up within 1 hour?"
                    className="w-full py-2 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 resize-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setInquiryModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingInquiry}
                    className="px-5 py-2 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold"
                  >
                    {submittingInquiry ? 'Sending...' : 'Send to Vendor'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── Share Modal (WhatsApp, Instagram, Facebook, Link) ── */}
        {shareModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E5DF] dark:border-white/10">
                <h3 className="font-serif text-base font-bold text-[#254336] dark:text-white flex items-center gap-2">
                  <Share2 size={16} />
                  <span>Share Product</span>
                </h3>
                <button onClick={() => setShareModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                {/* WhatsApp */}
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Check out "${product.name}" from ${product.vendor?.business_name || 'local shop'} on GoGrab: ${window.location.href}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-3 rounded-xl bg-[#25D366]/10 text-[#128C7E] font-bold flex items-center gap-3 hover:bg-[#25D366]/20 transition-colors"
                >
                  <MessageCircle size={18} />
                  <span>Share on WhatsApp</span>
                </a>

                {/* Copy Instagram Link */}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    toast.success('Product link copied! Paste in your Instagram story or bio.')
                  }}
                  className="w-full p-3 rounded-xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-amber-500/10 text-purple-700 dark:text-purple-300 font-bold flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <Copy size={18} />
                  <span>Copy Instagram Story Link</span>
                </button>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-3 rounded-xl bg-blue-500/10 text-blue-600 font-bold flex items-center gap-3 hover:bg-blue-500/20 transition-colors"
                >
                  <Share2 size={18} />
                  <span>Share on Facebook</span>
                </a>

                {/* Direct Link */}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    toast.success('Product URL copied to clipboard!')
                  }}
                  className="w-full p-3 rounded-xl border border-[#E2E5DF] hover:bg-slate-50 dark:hover:bg-white/5 font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <Copy size={18} />
                  <span>Copy Direct Product Link</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Report Listing Modal (Trust & Safety) ── */}
        {reportModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E5DF] dark:border-white/10">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Flag size={14} className="text-rose-500" />
                  <span>Report Listing Issue</span>
                </h3>
                <button onClick={() => setReportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-500">
                  Help maintain marketplace integrity. Select the reason you are flagging this listing:
                </p>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5"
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
