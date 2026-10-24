import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Store, Scale, Sparkles } from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useCompare } from '@/context/CompareContext'
import { useAuth } from '@/context/AuthContext'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import RatingStars from '@/components/ui/RatingStars'
import StatusBadge from '@/components/ui/StatusBadge'

export default function ProductCard({ product, className = '' }) {
  const { isVendor } = useAuth()
  const { addToCart } = useCart()
  const { addToWishlist, isInWishlist } = useWishlist()
  const { addToCompare, isInCompare } = useCompare()
  const [isAdding, setIsAdding] = useState(false)
  const [imageError, setImageError] = useState(false)

  if (!product) return null

  const isFavorited = isInWishlist(product.id)
  const isCompared = isInCompare(product.id)
  const stockQty = product.stock_quantity ?? product.stock ?? 0
  const isOutOfStock = (product.stock_quantity !== undefined || product.stock !== undefined) && stockQty <= 0 && product.inventory_mode === 'ready_stock'
  const isLowStock = stockQty > 0 && stockQty <= (product.low_stock_threshold || 5) && product.inventory_mode === 'ready_stock'
  const isMadeToOrder = product.inventory_mode === 'made_to_order' || product.is_made_to_order

  // Resolve primary image from product_images or fallback
  const rawImage = product.product_images?.find(img => img.is_primary)?.public_url
    || (Array.isArray(product.product_images) && product.product_images[0]?.public_url)
    || (Array.isArray(product.images) && product.images[0])
    || product.image_url
    || product.primary_image_url

  const hasRealImage = Boolean(rawImage) && !imageError

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock || isVendor) return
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
    if (isVendor) return
    addToWishlist(product)
  }

  const handleToggleCompare = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addToCompare(product)
  }

  const vendorSlug = product.vendor?.slug || product.vendor?.vendor_id || product.vendor_id || 'shop'
  const vendorName = product.vendor?.business_name || product.guild || product.vendor_name || 'Local Seller'

  return (
    <div
      className={`group relative bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition-all duration-200 flex flex-col h-full ${className}`}
    >
      {/* ── Top-Left Status Badge ── */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start">
        {isOutOfStock ? (
          <StatusBadge status="out-of-stock" size="sm" />
        ) : isLowStock ? (
          <StatusBadge status="low-stock" size="sm" />
        ) : isMadeToOrder ? (
          <StatusBadge status="made-to-order" size="sm" />
        ) : product.is_new ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8E0CC] text-[#254336] border border-[#D9CDB2] shadow-xs">
            <Sparkles size={11} className="text-[#6B8F71]" /> New
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F2]/90 backdrop-blur-xs text-[#254336] border border-[#E2DCCB] shadow-xs">
            <Store size={11} className="text-[#6B8F71]" /> Nearby
          </span>
        )}
      </div>

      {/* ── Top-Right Action Buttons (Wishlist & Compare) ── */}
      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        {!isVendor && (
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs ${
              isFavorited
                ? 'bg-[#F78B83] text-white shadow-sm'
                : 'bg-[#FAF8F2]/90 backdrop-blur-xs text-[#6B7A70] hover:text-[#F78B83] hover:bg-white'
            }`}
          >
            <Heart
              size={14}
              className={isFavorited ? 'fill-white stroke-white' : 'stroke-current'}
            />
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleCompare}
          aria-label="Compare product"
          title="Compare product"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs ${
            isCompared
              ? 'bg-[#254336] text-white'
              : 'bg-[#FAF8F2]/90 backdrop-blur-xs text-[#6B7A70] hover:text-[#254336] hover:bg-white'
          }`}
        >
          <Scale size={13} />
        </button>
      </div>

      {/* ── Product Image Container (1:1 Aspect Ratio) ── */}
      <Link
        to={`/products/${product.id}`}
        className="block relative w-full pt-[100%] bg-[#F4F1E8] overflow-hidden"
      >
        {hasRealImage ? (
          <img
            src={rawImage}
            alt={product.name || 'Product'}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
            <ImagePlaceholder
              theme="cream"
              aspect="auto"
              label={product.name || 'Handmade Item'}
              className="border-0 rounded-none w-full h-full"
            />
          </div>
        )}
      </Link>

      {/* ── Product Card Content ── */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1">
          {/* Seller Line */}
          <Link
            to={`/shop/${vendorSlug}`}
            className="text-[11px] font-semibold text-[#6B8F71] hover:text-[#254336] flex items-center gap-1 line-clamp-1 transition-colors"
          >
            <Store size={12} className="shrink-0" />
            <span>{vendorName}</span>
          </Link>

          {/* Product Title - clamped to 2 lines with fixed min-height so all cards align */}
          <Link to={`/products/${product.id}`} className="block">
            <h3 className="text-sm font-semibold font-sans text-[#1F2A24] line-clamp-2 min-h-[2.5rem] group-hover:text-[#254336] transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Star Rating (shows only when real reviews/ratings exist) */}
          <div className="pt-0.5 min-h-[1.25rem] flex items-center">
            <RatingStars
              rating={product.rating || product.average_rating || 0}
              count={product.reviews_count || product.review_count || 0}
              size={12}
            />
          </div>
        </div>

        {/* ── Price and Quick Add to Cart ── */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E2DCCB]/60 mt-auto">
          <div className="flex flex-col leading-none">
            <span className="text-base sm:text-lg font-bold font-serif text-[#1F2A24] tabular-nums">
              {formatPrice(product.selling_price ?? product.price)}
            </span>
            {(product.mrp ?? product.original_price) > (product.selling_price ?? product.price) && (
              <span className="text-[11px] text-[#6B7A70] line-through mt-0.5 tabular-nums">
                {formatPrice(product.mrp ?? product.original_price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={isVendor ? undefined : handleAddToCart}
            disabled={isOutOfStock || isAdding || isVendor}
            title={isVendor ? 'Switch to a customer account to buy.' : `Add ${product.name} to cart`}
            aria-label={isVendor ? 'Switch to a customer account to buy.' : `Add ${product.name} to cart`}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-xs ${
              isVendor
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed opacity-60'
                : isOutOfStock
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                : 'bg-[#254336] text-white hover:bg-[#1D362B] hover:scale-105 active:scale-95 cursor-pointer'
            }`}
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
