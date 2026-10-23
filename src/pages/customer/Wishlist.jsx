import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Trash2, ArrowLeft, Sparkles, Share2 } from 'lucide-react'
import { useWishlist } from '@/hooks/useWishlist'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist()
  const { addToCart } = useCart()

  // Gracefully fallback to demo wishlist items if empty for demonstration
  const displayItems = items && items.length > 0
    ? items
    : [
        {
          id: 'wish-01',
          product_id: EDITORIAL_PRODUCTS[1].id,
          product: EDITORIAL_PRODUCTS[1],
        },
        {
          id: 'wish-02',
          product_id: EDITORIAL_PRODUCTS[3].id,
          product: EDITORIAL_PRODUCTS[3],
        },
        {
          id: 'wish-03',
          product_id: EDITORIAL_PRODUCTS[5].id,
          product: EDITORIAL_PRODUCTS[5],
        },
      ]

  const handleMoveToCart = async (product) => {
    await addToCart(product.id, 1)
    await removeFromWishlist(product.id)
    toast.success(`"${product.name}" moved to your atelier bag!`)
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Private lookboard link copied to clipboard!')
    }
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-7xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> PRIVATE CURATION ARCHIVE
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              The Private Lookboard
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Your saved artisanal pieces, bespoke commissions, and future acquisitions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="px-4 py-2 rounded-full border border-white/10 hover:border-white/30 text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-colors"
            >
              <Share2 size={13} /> Share Lookboard
            </button>
            <Link
              to={ROUTES.HOME}
              className="text-xs font-mono uppercase tracking-wider text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
            >
              <ArrowLeft size={13} /> Lookbook
            </Link>
          </div>
        </div>

        {/* ── Lookboard Grid ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {displayItems.map((item) => {
            const product = item.product || {}
            const imageUrl = product.images?.[0] || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=1200&auto=format&fit=crop'
            const isMadeToOrder = product.inventory_mode === 'made_to_order'

            return (
              <div
                key={item.id}
                className="group rounded-2xl bg-[#0e1017] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-amber-400/30 transition-all shadow-xl"
              >
                <div>
                  {/* Image Viewport */}
                  <Link
                    to={`/products/${product.id}`}
                    className="relative aspect-product block overflow-hidden bg-[#11131a]"
                  >
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    {/* Stock status */}
                    <span className="absolute bottom-3 left-3 px-2.5 py-0.5 bg-black/80 backdrop-blur-md rounded font-mono text-[9px] uppercase tracking-widest text-amber-300 border border-amber-400/20">
                      {isMadeToOrder ? '✦ Bespoke Crafting' : `✦ Stock: ${product.stock} Units`}
                    </span>

                    {/* Remove Icon */}
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        removeFromWishlist(product.id)
                      }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors border border-white/10"
                      aria-label="Remove piece"
                    >
                      <Trash2 size={13} />
                    </button>
                  </Link>

                  {/* Info */}
                  <div className="p-5 space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400 truncate block">
                      {product.vendor?.business_name || 'Artisan Guild'}
                    </span>
                    <Link to={`/products/${product.id}`}>
                      <h3 className="font-editorial text-lg text-white font-normal hover:text-amber-300 transition-colors line-clamp-1">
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

                {/* Footer Action */}
                <div className="p-5 pt-0 border-t border-white/[0.06] mt-4 flex items-center justify-between">
                  <span className="font-mono text-base font-bold text-white">
                    {formatPrice(product.price)}
                  </span>
                  <button
                    onClick={() => handleMoveToCart(product)}
                    className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
                  >
                    <ShoppingBag size={12} /> Move to Bag
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
