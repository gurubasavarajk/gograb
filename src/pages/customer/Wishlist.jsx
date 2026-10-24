import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Trash2, ArrowLeft, ArrowRight, User, Package, MapPin } from 'lucide-react'
import { useWishlist } from '@/hooks/useWishlist'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import toast from 'react-hot-toast'

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist()
  const { addToCart } = useCart()

  const handleMoveToCart = async (product) => {
    if (!product) return
    await addToCart(product.id, 1)
    await removeFromWishlist(product.id)
    toast.success(`"${product.name}" moved to cart!`)
  }

  const wishlistItems = items || []

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              My Wishlist ({wishlistItems.length})
            </h1>
            <p className="text-xs text-slate-500">Your shortlisted products saved for later</p>
          </div>
          <Link
            to={ROUTES.CUSTOMER_HOME}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Continue Shopping
          </Link>
        </div>

        {/* ── Grid with Account Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Account Sidebar (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-1 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Account Navigation</p>
              <Link
                to={ROUTES.CUSTOMER_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <User size={15} />
                <span>My Profile</span>
              </Link>
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Package size={15} />
                <span>My Orders</span>
              </Link>
              <Link
                to={ROUTES.WISHLIST}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                <Heart size={15} className="fill-emerald-600 text-emerald-600" />
                <span>My Wishlist ({wishlistItems.length})</span>
              </Link>
            </div>
          </aside>

          {/* Main Wishlist Content (Col 9) */}
          <main className="lg:col-span-9">
            {wishlistItems.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Save items you love by tapping the heart icon on any product card while browsing."
                actionLabel="Explore Products"
                actionLink={ROUTES.CUSTOMER_HOME}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {wishlistItems.map((item) => {
                  const product = item.product || item
                  const image = Array.isArray(product.images) && product.images.length > 0
                    ? product.images[0]
                    : product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800'

                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative pt-[100%] bg-slate-100 dark:bg-slate-900">
                          <img src={image} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
                          <button
                            onClick={() => removeFromWishlist(product.id)}
                            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 dark:bg-black/40 text-rose-500 hover:bg-white flex items-center justify-center transition-all"
                            title="Remove from wishlist"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="p-4 space-y-1">
                          <p className="text-xs text-slate-400">
                            {product.vendor?.business_name || 'Verified Marketplace Vendor'}
                          </p>
                          <Link
                            to={`/products/${product.id}`}
                            className="text-sm font-semibold text-slate-900 dark:text-white hover:text-emerald-600 line-clamp-2"
                          >
                            {product.name}
                          </Link>
                          <p className="text-base font-bold text-slate-900 dark:text-white pt-1">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 pt-0">
                        <button
                          onClick={() => handleMoveToCart(product)}
                          className="w-full py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <ShoppingBag size={14} />
                          <span>Move to Cart</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </main>

        </div>

      </div>
    </div>
  )
}
