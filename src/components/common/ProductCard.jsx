import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, Store, Scale, ShieldCheck, AlertCircle } from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useCompare } from '@/context/CompareContext'

export default function ProductCard({ product, className = '' }) {
  const { addToCart } = useCart()
  const { addToWishlist, isInWishlist } = useWishlist()
  const { addToCompare, isInCompare } = useCompare()
  const [imageLoaded, setImageLoaded] = useState(false)
  const [isAdding, setIsAdding] = useState(false)

  if (!product) return null

  const isFavorited = isInWishlist(product.id)
  const isCompared = isInCompare(product.id)
  const isOutOfStock = product.stock !== undefined && product.stock <= 0
  const isLowStock = product.stock !== undefined && product.stock > 0 && product.stock <= (product.low_stock_threshold || 5)

  const primaryImage = Array.isArray(product.images) && product.images.length > 0
    ? product.images[0]
    : product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop'

  const hasDiscount = product.original_price && product.original_price > product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) return
    setIsAdding(true)
    try {
      await addToCart(product.id, 1)
    } finally {
      setIsAdding(false)
    }
  }

  const handleToggleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addToWishlist(product)
  }

  const handleToggleCompare = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addToCompare(product)
  }

  const vendorSlug = product.vendor?.slug || product.vendor?.vendor_id || product.vendor_id || 'shop'
  const vendorName = product.vendor?.business_name || product.guild || product.vendor_name || 'Local Seller'
  const isVerifiedVendor = product.vendor?.is_verified ?? true

  return (
    <div
      className={`group relative bg-white border border-[#E2E5DF] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col h-full ${className}`}
    >
      {/* ── Top Floating Action Badges ── */}
      <div className="absolute top-2.5 left-2.5 z-10">
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[#254336] border border-[#E2E5DF] shadow-xs">
          <Store className="w-2.5 h-2.5 text-[#254336]" /> Local
        </span>
      </div>

      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        <button
          onClick={handleToggleWishlist}
          aria-label="Add to wishlist"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isFavorited
              ? 'bg-rose-50 text-rose-500 shadow-xs'
              : 'bg-white/85 backdrop-blur-xs text-[#5E6E65] hover:text-rose-500 hover:bg-white shadow-xs'
          }`}
        >
          <Heart size={14} className={isFavorited ? 'fill-rose-500 stroke-rose-500' : 'stroke-current'} />
        </button>

        <button
          onClick={handleToggleCompare}
          aria-label="Compare product"
          title="Compare product"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isCompared
              ? 'bg-[#254336] text-white shadow-xs'
              : 'bg-white/85 backdrop-blur-xs text-[#5E6E65] hover:text-[#254336] hover:bg-white shadow-xs'
          }`}
        >
          <Scale size={13} />
        </button>
      </div>

      {/* ── Product Image (Square 1:1 Aspect Ratio to prevent CLS) ── */}
      <Link to={`/products/${product.id}`} className="block relative w-full pt-[100%] bg-[#F5F6F2] overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          } ${isOutOfStock ? 'grayscale opacity-75' : ''}`}
        />
        {!imageLoaded && (
          <div className="absolute inset-0 bg-[#E8ECE7] animate-pulse" />
        )}

        {hasDiscount && !isOutOfStock && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight bg-[#254336] text-white shadow-xs">
            {discountPercent}% OFF
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute inset-x-0 bottom-0 py-1 bg-black/80 text-white text-center text-[10px] font-black uppercase tracking-wider">
            Out of Stock
          </span>
        )}
      </Link>

      {/* ── Content Body (equal alignment) ── */}
      <div className="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          {/* Vendor Tag with link to public storefront */}
          <Link
            to={`/shop/${vendorSlug}`}
            className="flex items-center gap-1 text-[11px] font-medium text-[#5E6E65] hover:text-[#254336] mb-1 truncate transition-colors"
          >
            <span className="truncate">{vendorName}</span>
            {isVerifiedVendor && (
              <ShieldCheck size={12} className="text-[#254336] shrink-0" title="Verified Seller" />
            )}
          </Link>

          {/* Product Title */}
          <Link
            to={`/products/${product.id}`}
            title={product.name}
            className="block text-sm font-semibold text-[#18241E] hover:text-[#254336] transition-colors line-clamp-2 min-h-[2.5rem] leading-snug mb-1.5"
          >
            {product.name}
          </Link>

          {/* Rating Badge & Low Stock Warning */}
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-[#E5A852] flex items-center gap-0.5">
                <Star size={11} className="fill-current" />
                {product.rating ? Number(product.rating).toFixed(1) : '4.8'}
              </span>
              <span className="text-[11px] text-[#5E6E65]">({product.review_count || product.reviews_count || 12})</span>
            </div>

            {isLowStock && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700">
                <AlertCircle size={10} /> {product.stock} left
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Quick Add to Cart Button (matches customer-design.png) */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E2E5DF]">
          <div>
            <div className="text-base font-bold font-serif text-[#18241E]">
              {formatPrice(product.price)}
            </div>
            {hasDiscount && (
              <span className="text-[11px] text-[#5E6E65] line-through block -mt-1">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAdding || isOutOfStock}
            title={isOutOfStock ? 'Sold Out' : 'Add to Cart'}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              isOutOfStock
                ? 'bg-[#E2E5DF] text-[#5E6E65] cursor-not-allowed'
                : 'bg-[#254336] text-white hover:bg-[#1B3127] active:scale-95 shadow-xs'
            }`}
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

