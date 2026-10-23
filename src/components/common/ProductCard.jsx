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

  const vendorName = product.vendor?.business_name || product.guild || product.vendor_name || 'Verified Vendor'
  const isVerifiedVendor = product.vendor?.is_verified ?? true

  return (
    <div
      className={`group relative bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col h-full ${className}`}
    >
      {/* ── Top Floating Action Badges ── */}
      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        <button
          onClick={handleToggleWishlist}
          aria-label="Add to wishlist"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isFavorited
              ? 'bg-rose-50 text-rose-500 shadow-xs'
              : 'bg-white/80 dark:bg-black/40 backdrop-blur-xs text-slate-500 dark:text-slate-300 hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart size={15} className={isFavorited ? 'fill-rose-500 stroke-rose-500' : 'stroke-current'} />
        </button>

        <button
          onClick={handleToggleCompare}
          aria-label="Compare product"
          title="Compare product"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isCompared
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white/80 dark:bg-black/40 backdrop-blur-xs text-slate-500 dark:text-slate-300 hover:text-emerald-600 hover:bg-white'
          }`}
        >
          <Scale size={14} />
        </button>
      </div>

      {/* ── Product Image (Square 1:1 Aspect Ratio to prevent CLS) ── */}
      <Link to={`/products/${product.id}`} className="block relative w-full pt-[100%] bg-slate-100 dark:bg-slate-900/60 overflow-hidden">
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
          <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse" />
        )}

        {hasDiscount && !isOutOfStock && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[11px] font-bold tracking-tight bg-emerald-600 text-white shadow-xs">
            {discountPercent}% OFF
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute inset-x-0 bottom-0 py-1 bg-slate-900/90 text-white text-center text-[10px] font-black uppercase tracking-wider">
            Out of Stock
          </span>
        )}
      </Link>

      {/* ── Content Body (equal alignment) ── */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          {/* Vendor Tag */}
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
            <Store size={12} className="text-emerald-600 shrink-0" />
            <span className="truncate">{vendorName}</span>
            {isVerifiedVendor && (
              <ShieldCheck size={12} className="text-emerald-500 shrink-0" title="Verified Seller" />
            )}
          </div>

          {/* Product Title (2 lines clamp) */}
          <Link
            to={`/products/${product.id}`}
            title={product.name}
            className="block text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug mb-1.5"
          >
            {product.name}
          </Link>

          {/* Rating Badge & Low Stock Warning */}
          <div className="flex items-center justify-between gap-1.5 mb-2.5">
            <div className="flex items-center gap-1.5">
              <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-xs font-bold leading-none">
                <span>{product.rating ? Number(product.rating).toFixed(1) : '4.5'}</span>
                <Star size={10} className="fill-white stroke-white" />
              </div>
              <span className="text-xs text-slate-400">({product.review_count || product.reviews_count || 12})</span>
            </div>

            {isLowStock && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                <AlertCircle size={10} /> {product.stock} left
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Add to Cart */}
        <div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAdding || isOutOfStock}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-white text-sm font-semibold transition-all shadow-xs cursor-pointer ${
              isOutOfStock
                ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-orange-600 hover:bg-orange-700 active:bg-orange-800 hover:shadow'
            }`}
          >
            <ShoppingCart size={15} />
            <span>
              {isOutOfStock ? 'Sold Out' : isAdding ? 'Adding...' : 'Add to Cart'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

