import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Heart, Star, ShieldCheck, Truck, RotateCcw,
  Store, MapPin, Check, ChevronRight, Share2, AlertCircle, Sparkles,
  Scale, MessageCircle, MessageSquare, Copy, ExternalLink, X, Clock, ShoppingBag
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useCompare } from '@/context/CompareContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import {
  Button, IconButton, QuantityStepper, RatingStars,
  ProductCard, EmptyState, Avatar
} from '@/components/ui'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import { ProductDetailSkeleton } from '@/components/common/Skeleton'
import ProductReviews from '@/components/reviews/ProductReviews'
import { getProductDetails } from '@/api/productsApi'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isVendor } = useAuth()
  const { addToCart } = useCart()
  const { addToWishlist, isInWishlist } = useWishlist()
  const { addToCompare, isInCompare } = useCompare()

  const [product, setProduct] = useState(null)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [zoomStyle, setZoomStyle] = useState({ display: 'none' })
  const [similarProducts, setSimilarProducts] = useState([])
  const [imageError, setImageError] = useState(false)

  // Modals
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false)
  const [inquiryName, setInquiryName] = useState('')
  const [inquiryPhone, setInquiryPhone] = useState('')
  const [inquiryMessage, setInquiryMessage] = useState('')
  const [submittingInquiry, setSubmittingInquiry] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  useEffect(() => {
    fetchProductDetails()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  const fetchProductDetails = async () => {
    setLoading(true)
    try {
      const { product: data, error } = await getProductDetails(id)

      if (!error && data) {
        setProduct(data)
        if (Array.isArray(data.product_variants) && data.product_variants.length > 0) {
          setSelectedVariant(data.product_variants[0])
        }
        fetchSimilarProducts(data)
      } else {
        setProduct(null)
      }
    } catch {
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  const fetchSimilarProducts = async (currentProd) => {
    if (!currentProd) return
    try {
      let query = supabase
        .from('products')
        .select('*, vendor:vendors(vendor_id, business_name, slug, city, is_verified)')
        .neq('id', currentProd.id)
        .eq('is_active', true)
        .limit(4)

      if (currentProd.category) {
        query = query.eq('category', currentProd.category)
      }

      const { data, error } = await query
      if (!error && Array.isArray(data)) {
        setSimilarProducts(data)
      } else {
        setSimilarProducts([])
      }
    } catch {
      setSimilarProducts([])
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

  const handleToggleWishlist = () => {
    if (!product) return
    addToWishlist(product)
  }

  const handleToggleCompare = () => {
    if (!product) return
    addToCompare(product)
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
        toast.success('Your enquiry was sent directly to the vendor!')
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
        `Hi! I saw your product "${product?.name}" (₹${product?.price}) on Go Grab: ${window.location.href}`
      )}`
    : `https://wa.me/?text=${encodeURIComponent(
        `Check out "${product?.name}" from ${product?.vendor?.business_name || 'local shop'} on Go Grab: ${window.location.href}`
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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Product Not Found"
          description="The product you are looking for is either unavailable, has been delisted, or does not exist."
          actionLabel="Browse Available Items"
          actionLink={ROUTES.CUSTOMER_HOME}
        />
      </div>
    )
  }

  const rawImages = (Array.isArray(product.product_images) && product.product_images.length > 0)
    ? product.product_images.map(img => img.public_url)
    : (Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : product.image_url ? [product.image_url] : [])

  const hasImages = rawImages.length > 0 && !imageError
  const activeImageUrl = hasImages ? rawImages[selectedImage] || rawImages[0] : null

  const activePrice = selectedVariant?.selling_price != null ? selectedVariant.selling_price : (product.selling_price ?? product.price)
  const activeMrp = selectedVariant?.mrp != null ? selectedVariant.mrp : (product.mrp ?? product.original_price)
  const activeStock = selectedVariant?.stock_quantity != null ? selectedVariant.stock_quantity : (product.stock_quantity ?? product.stock ?? 0)
  const isOutOfStock = activeStock <= 0 && product.inventory_mode === 'ready_stock'
  const isMadeToOrder = product.inventory_mode === 'made_to_order' || product.is_made_to_order
  const isLimitedCapacity = product.inventory_mode === 'limited_capacity'
  const discountPercent = activeMrp && activeMrp > activePrice
    ? Math.round(((activeMrp - activePrice) / activeMrp) * 100)
    : 0

  const isFavorited = isInWishlist(product.id)
  const isCompared = isInCompare(product.id)
  const vendorSlug = product.vendor?.slug || product.vendor?.vendor_id || product.vendor?.id || 'shop'
  const vendorName = product.vendor?.business_name || product.vendor_name || 'Local Seller'

  // Rating & review count: strictly only when real data exists!
  const hasRealReviews = (product.review_count && product.review_count > 0) || (product.reviews_count && product.reviews_count > 0)
  const reviewCount = product.review_count || product.reviews_count || 0
  const ratingValue = product.rating || product.average_rating || 0

  return (
    <div className="min-h-screen pb-24 md:pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-8">

        {/* ── 1. Breadcrumbs ── */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B7A70] overflow-x-auto whitespace-nowrap py-1">
          <Link to={ROUTES.CUSTOMER_HOME} className="hover:text-[#254336] transition-colors">Home</Link>
          <ChevronRight size={12} className="text-[#6B7A70]/60 shrink-0" />
          {product.category && (
            <>
              <Link to={`/customer?category=${encodeURIComponent(product.category)}`} className="hover:text-[#254336] transition-colors">
                {product.category}
              </Link>
              <ChevronRight size={12} className="text-[#6B7A70]/60 shrink-0" />
            </>
          )}
          <Link to={`/shop/${vendorSlug}`} className="hover:text-[#254336] transition-colors">
            {vendorName}
          </Link>
          <ChevronRight size={12} className="text-[#6B7A70]/60 shrink-0" />
          <span className="text-[#1F2A24] font-bold truncate max-w-xs">{product.name}</span>
        </nav>

        {/* ── 2. Main Product Layout (Vertical Thumbnails + Large Image + Details) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left: Vertical thumbnail strip + large image with zoom (Col 7) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 items-start">

            {/* Vertical Thumbnail Strip (Desktop/Tablet) */}
            {hasImages && rawImages.length > 1 && (
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto max-h-[500px] w-full sm:w-20 shrink-0 pb-2 sm:pb-0">
                {rawImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-[#FAF8F2] shrink-0 p-1 ${
                      selectedImage === idx
                        ? 'border-[#254336] shadow-sm scale-102'
                        : 'border-[#E2DCCB] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover rounded-xl" />
                  </button>
                ))}
              </div>
            )}

            {/* Large Image Container with Magnifier Zoom */}
            <div
              className="relative w-full aspect-square rounded-3xl bg-[#FAF8F2] border border-[#E2DCCB] overflow-hidden cursor-crosshair shadow-soft"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {hasImages ? (
                <img
                  src={activeImageUrl}
                  alt={product.name}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-contain p-6"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImagePlaceholder
                    theme="cream"
                    aspect="auto"
                    label={product.name}
                    className="w-full h-full border-0 rounded-none"
                  />
                </div>
              )}

              {/* Magnifier Hover Layer */}
              {hasImages && (
                <div
                  className="absolute inset-0 pointer-events-none hidden md:block"
                  style={{
                    ...zoomStyle,
                    backgroundImage: `url(${activeImageUrl})`,
                    backgroundSize: '220%',
                  }}
                />
              )}

              {/* Status Badge */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                {isOutOfStock ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C53030] text-white shadow-xs">
                    Out of Stock
                  </span>
                ) : isMadeToOrder ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#6B8F71] text-white shadow-xs">
                    Made to Order
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#254336] text-white shadow-xs">
                    Local Verified
                  </span>
                )}
              </div>

              {/* Quick Actions (Wishlist & Share) */}
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                    isFavorited
                      ? 'bg-[#F78B83] text-white'
                      : 'bg-[#FAF8F2]/90 backdrop-blur-xs text-[#6B7A70] hover:text-[#F78B83] hover:bg-white'
                  }`}
                >
                  <Heart size={18} className={isFavorited ? 'fill-white stroke-white' : 'stroke-current'} />
                </button>

                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  aria-label="Share product"
                  className="w-10 h-10 rounded-full bg-[#FAF8F2]/90 backdrop-blur-xs text-[#6B7A70] hover:text-[#254336] hover:bg-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>

          </div>

          {/* Right: Title, Seller Chip, Rating, Price, Info Rows, CTA (Col 5) */}
          <div className="lg:col-span-5 space-y-6">

            <div className="space-y-3">
              {/* Seller Chip with Avatar & "Local Seller" Tag */}
              <Link
                to={`/shop/${vendorSlug}`}
                className="inline-flex items-center gap-2.5 p-1.5 pr-4 rounded-full bg-[#FAF8F2] border border-[#E2DCCB] hover:border-[#6B8F71] transition-all shadow-xs group"
              >
                <Avatar name={vendorName} size="sm" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1F2A24] group-hover:text-[#254336] line-clamp-1">
                    {vendorName}
                  </span>
                  <span className="text-[10px] font-semibold text-[#6B8F71]">
                    Local Seller {product.vendor?.city ? `• ${product.vendor.city}` : ''}
                  </span>
                </div>
                {product.vendor?.is_verified && (
                  <ShieldCheck size={14} className="text-[#254336] ml-auto shrink-0" />
                )}
              </Link>

              {/* Product Headline in Playfair Display */}
              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#1F2A24] leading-tight tracking-tight">
                {product.name}
              </h1>

              {/* Star Rating (Rendered strictly when real reviews exist) */}
              {hasRealReviews ? (
                <div className="flex items-center gap-2 pt-1">
                  <RatingStars rating={ratingValue} size={15} />
                  <span className="text-xs font-bold text-[#1F2A24]">{Number(ratingValue).toFixed(1)}</span>
                  <span className="text-xs text-[#6B7A70]">({reviewCount} verified reviews)</span>
                </div>
              ) : (
                <p className="text-xs text-[#6B7A70] italic pt-1">Fresh from neighborhood artisan • Be the first to review</p>
              )}

              {/* Price with Live Discount */}
              <div className="pt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-serif text-3xl sm:text-4xl font-bold text-[#254336]">
                  {formatPrice(activePrice)}
                </span>
                {activeMrp && activeMrp > activePrice && (
                  <span className="text-sm sm:text-base text-[#6B7A70] line-through font-serif">
                    {formatPrice(activeMrp)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EBF3ED] text-[#2E6F40] border border-[#BBD8C3] text-xs font-bold">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Product Variants (if available) */}
            {Array.isArray(product.product_variants) && product.product_variants.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E2DCCB]">
                <label className="text-xs font-bold text-[#1F2A24] block">Available Options & Sizes:</label>
                <div className="flex flex-wrap gap-2">
                  {product.product_variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                        selectedVariant?.id === v.id
                          ? 'border-[#254336] bg-[#254336] text-white shadow-xs'
                          : 'border-[#E2DCCB] bg-[#FAF8F2] text-[#1F2A24] hover:border-[#6B8F71]'
                      }`}
                    >
                      <span>{v.name}</span>
                      <span className="opacity-80 ml-1.5">• {formatPrice(v.selling_price || activePrice)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Short Description */}
            <div className="pt-2 border-t border-[#E2DCCB]">
              <p className="text-xs sm:text-sm text-[#1F2A24]/80 leading-relaxed whitespace-pre-line">
                {product.description || 'Authentic quality product crafted and fulfilled directly by neighborhood enterprise.'}
              </p>
            </div>

            {/* Technical Specifications (if present) */}
            {Array.isArray(product.product_attributes) && product.product_attributes.length > 0 && (
              <div className="pt-3 border-t border-[#E2DCCB] space-y-2">
                <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1F2A24]">
                  Product Specifications
                </h3>
                <div className="divide-y divide-[#E2DCCB]/60 text-xs bg-[#FAF8F2] rounded-2xl border border-[#E2DCCB] overflow-hidden">
                  {product.product_attributes.map((attr, idx) => (
                    <div key={idx} className="flex px-3.5 py-2">
                      <span className="w-1/3 text-[#6B7A70] font-semibold">{attr.key}</span>
                      <span className="w-2/3 text-[#1F2A24] font-medium">{attr.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── 4 Icon Info Rows Driven by Real Data ── */}
            <div className="space-y-3 pt-3 border-t border-[#E2DCCB]">

              {/* Row 1: Fulfilment type & preparation time */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB]">
                <div className="w-10 h-10 rounded-xl bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F2A24]">
                    {isMadeToOrder ? 'Made to Order' : isLimitedCapacity ? 'Limited Capacity Production' : 'Ready Stock in Store'}
                  </p>
                  <p className="text-[11px] text-[#6B7A70]">
                    {product.prep_time || (isMadeToOrder ? 'Custom hand-crafted (2-3 days preparation)' : 'Dispatches within 24 hours')}
                  </p>
                </div>
              </div>

              {/* Row 2: Delivery area or distance */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB]">
                <div className="w-10 h-10 rounded-xl bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0">
                  <Truck size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F2A24]">Delivery Coverage</p>
                  <p className="text-[11px] text-[#6B7A70]">
                    {product.vendor?.city
                      ? `Fast delivery across ${product.vendor.city} and courier pan-India`
                      : 'Doorstep courier delivery across India via Cashfree checkout'}
                  </p>
                </div>
              </div>

              {/* Row 3: Same-day pickup if offered */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB]">
                <div className="w-10 h-10 rounded-xl bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0">
                  <Store size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F2A24]">In-Store Countertop Pickup</p>
                  <p className="text-[11px] text-[#6B7A70]">
                    {product.offers_pickup || product.pickup_available || product.vendor?.offers_pickup
                      ? 'Available same day! Pick up directly at merchant store counter.'
                      : 'Home delivery only for this product line.'}
                  </p>
                </div>
              </div>

              {/* Row 4: Returns & Guarantee */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB]">
                <div className="w-10 h-10 rounded-xl bg-[#6B8F71]/15 text-[#254336] flex items-center justify-center shrink-0">
                  <RotateCcw size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F2A24]">
                    {product.is_returnable
                      ? `${product.return_window_days || 7} Days Return Policy`
                      : 'Artisan Direct Sale (Final Sale)'}
                  </p>
                  <p className="text-[11px] text-[#6B7A70]">
                    {product.warranty_info || '100% Genuine product guaranteed by local Go Grab merchant.'}
                  </p>
                </div>
              </div>

            </div>

            {/* ── Quantity Stepper & Add to Cart Controls ── */}
            <div className="pt-4 border-t border-[#E2DCCB] space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-[#1F2A24]">Quantity:</span>
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  min={1}
                  max={activeStock || 99}
                  disabled={isOutOfStock}
                />
                <span className="text-xs text-[#6B7A70]">
                  {activeStock ? `${activeStock} available` : (isMadeToOrder ? 'Custom order' : 'In stock')}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {isVendor && (
                  <p className="text-xs text-[#C53030] font-semibold bg-[#F78B83]/15 border border-[#F78B83]/30 px-3.5 py-2 rounded-xl">
                    ⚠️ Switch to a customer account to purchase products or add items to cart.
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={isVendor ? undefined : handleAddToCart}
                    disabled={isOutOfStock || isAdding || isVendor}
                    title={isVendor ? 'Switch to a customer account to buy.' : undefined}
                    className="flex-1 py-3.5 px-6 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-sm transition-all shadow-soft hover:shadow-lift flex items-center justify-center gap-2 cursor-pointer disabled:bg-stone-300 disabled:cursor-not-allowed"
                  >
                    <ShoppingBag size={18} />
                    <span>
                      {isVendor
                        ? 'Switch to a customer account to buy'
                        : isAdding
                        ? 'Adding...'
                        : isOutOfStock
                        ? 'Out of Stock'
                        : 'Add to Cart'}
                    </span>
                  </button>

                  {!isVendor && (
                    <button
                      type="button"
                      onClick={handleToggleWishlist}
                      aria-label="Add to wishlist"
                      className={`w-12 h-12 rounded-xl border border-[#E2DCCB] flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                        isFavorited
                          ? 'bg-[#F78B83] text-white border-[#F78B83]'
                          : 'bg-[#FAF8F2] text-[#6B7A70] hover:text-[#F78B83]'
                      }`}
                    >
                      <Heart size={20} className={isFavorited ? 'fill-white stroke-white' : 'stroke-current'} />
                    </button>
                  )}

                  <button
                    type="button"
                  onClick={handleToggleCompare}
                  aria-label="Compare product"
                  className={`w-12 h-12 rounded-xl border border-[#E2DCCB] flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                    isCompared
                      ? 'bg-[#254336] text-white border-[#254336]'
                      : 'bg-[#FAF8F2] text-[#6B7A70] hover:text-[#254336]'
                  }`}
                >
                  <Scale size={18} />
                </button>
              </div>
            </div>

              {/* Direct WhatsApp / Message Seller Bar */}
              <div className="flex gap-2.5 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl border border-[#6B8F71] bg-[#FAF8F2] text-[#254336] hover:bg-[#E8E0CC]/50 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageCircle size={15} className="text-[#6B8F71]" />
                  <span>WhatsApp Seller</span>
                </a>

                <button
                  type="button"
                  onClick={() => setInquiryModalOpen(true)}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] text-[#1F2A24] hover:bg-[#E8E0CC]/50 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare size={15} className="text-[#6B7A70]" />
                  <span>Ask a Question</span>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* ── 3. Product Reviews Section ── */}
        <section id="reviews" aria-labelledby="reviews-heading" className="pt-8 border-t border-[#E2DCCB]">
          <ProductReviews
            productId={product.id}
            productName={product.name}
            vendorId={product.vendor?.id || product.vendor_id}
          />
        </section>

        {/* ── 4. "You May Also Like" (Row of Four Cards Below) ── */}
        <section aria-labelledby="similar-heading" className="pt-8 border-t border-[#E2DCCB] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 id="similar-heading" className="font-serif text-2xl font-bold text-[#1F2A24]">
                You May Also Like
              </h2>
              <p className="text-xs text-[#6B7A70]">Related artisanal products from neighborhood stores</p>
            </div>
            <Link to={ROUTES.CUSTOMER_HOME} className="text-xs font-bold text-[#254336] hover:underline">
              View All Products →
            </Link>
          </div>

          {similarProducts.length === 0 ? (
            <div className="p-8 text-center bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl">
              <p className="text-xs text-[#6B7A70]">No other items found in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {similarProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

      </div>

      {/* ── Mobile Sticky Bottom Bar (Price + Add to Cart) ── */}
      <div className="md:hidden fixed bottom-16 left-0 right-0 z-30 bg-[#FAF8F2]/95 backdrop-blur-md border-t border-[#E2DCCB] p-3 px-4 shadow-lift flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#6B7A70] block leading-none">Price</span>
          <span className="font-serif text-xl font-bold text-[#254336]">
            {formatPrice(activePrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className="flex-1 max-w-[200px] py-3 rounded-xl bg-[#254336] text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-stone-300"
        >
          <ShoppingBag size={15} />
          <span>{isAdding ? 'Adding...' : 'Add to Cart'}</span>
        </button>
      </div>

      {/* ── Ask a Question / Inquiry Modal ── */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 space-y-4 shadow-lift animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#E2DCCB] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                Ask {vendorName}
              </h3>
              <button
                type="button"
                onClick={() => setInquiryModalOpen(false)}
                className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSendInquiry} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#1F2A24] block mb-1">Your Name</label>
                <input
                  type="text"
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1F2A24] block mb-1">Phone / WhatsApp (Optional)</label>
                <input
                  type="tel"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1F2A24] block mb-1">Your Question / Inquiry</label>
                <textarea
                  rows={3}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Ask about ingredients, bulk orders, custom sizes, or delivery dates..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInquiryModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2DCCB] text-xs font-bold text-[#6B7A70]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingInquiry}
                  className="flex-1 py-2.5 rounded-xl bg-[#254336] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {submittingInquiry ? 'Sending...' : 'Send to Seller'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Share Modal ── */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 space-y-4 shadow-lift animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#E2DCCB] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                Share This Item
              </h3>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-[#6B7A70]">Support this local seller by sharing their craft with friends and family.</p>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-[#E2DCCB]">
              <input
                type="text"
                readOnly
                value={window.location.href}
                className="w-full text-xs bg-transparent border-0 focus:outline-none text-[#1F2A24] truncate"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  setCopiedLink(true)
                  setTimeout(() => setCopiedLink(false), 2000)
                }}
                className="px-3 py-1.5 rounded-lg bg-[#254336] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                {copiedLink ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
