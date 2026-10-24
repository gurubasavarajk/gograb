import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShoppingCart, Trash2, Heart, ArrowRight, ShieldCheck,
  Truck, ArrowLeft, Tag, Check, Sparkles
} from 'lucide-react'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function Cart() {
  const { user, isCustomer } = useAuth()
  const { items, itemCount, totalAmount, updateQuantity, removeFromCart, clearCart, loading } = useCart()
  const { addToWishlist } = useWishlist()
  const navigate = useNavigate()

  const [promoCode, setPromoCode] = useState('')
  const [discount, setDiscount] = useState(0)

  const handleProceedCheckout = () => {
    if (!user || !isCustomer) {
      toast('Please sign in or create an account to proceed to checkout.', { icon: '🔐' })
      navigate(ROUTES.CUSTOMER_LOGIN, { state: { from: { pathname: ROUTES.CHECKOUT } } })
      return
    }
    navigate(ROUTES.CHECKOUT)
  }

  const handleApplyPromo = (e) => {
    e.preventDefault()
    const code = promoCode.trim().toUpperCase()
    if (code === 'GOGRAB10') {
      const disc = Math.round(totalAmount * 0.1)
      setDiscount(disc)
      toast.success(`Coupon GOGRAB10 applied! You saved ${formatPrice(disc)}`)
    } else if (code === 'WELCOME50') {
      const disc = 50
      setDiscount(disc)
      toast.success(`Welcome discount of ${formatPrice(disc)} applied!`)
    } else {
      toast.error('Invalid promo coupon code')
    }
  }

  const handleSaveForLater = (product) => {
    if (product) {
      addToWishlist(product)
      removeFromCart(product.id)
      toast.success(`"${product.name}" moved to wishlist!`)
    }
  }

  const FREE_SHIPPING_THRESHOLD = 999
  const shippingFee = totalAmount >= FREE_SHIPPING_THRESHOLD || totalAmount === 0 ? 0 : 79
  const finalTotal = Math.max(0, totalAmount + shippingFee - discount)

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-8 w-48 rounded-lg" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!items || items.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Looks like you haven’t added anything to your cart yet. Explore our wide range of products from verified vendors."
          actionLabel="Continue Shopping"
          actionLink={ROUTES.CUSTOMER_HOME}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </h1>
            <p className="text-xs text-slate-500">Review items before proceeding to checkout</p>
          </div>
          <Link
            to={ROUTES.CUSTOMER_HOME}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Continue Shopping
          </Link>
        </div>

        {/* ── Two-Column Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Left Column: Cart Items List (Col 8) */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const product = item.product || {}
              const image = Array.isArray(product.images) && product.images.length > 0
                ? product.images[0]
                : product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800'

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 shadow-xs"
                >
                  {/* Product Image */}
                  <Link
                    to={`/products/${product.id}`}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900/60 shrink-0 self-center sm:self-start border border-slate-100 dark:border-white/5"
                  >
                    <img src={image} alt={product.name} className="w-full h-full object-cover" />
                  </Link>

                  {/* Info & Controls */}
                  <div className="flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${product.id}`}
                          className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-emerald-600 line-clamp-2"
                        >
                          {product.name}
                        </Link>
                        <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white shrink-0">
                          {formatPrice((product.price || 0) * item.quantity)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Seller: {product.vendor?.business_name || 'Verified Marketplace Vendor'}
                      </p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                        {formatPrice(product.price)} each
                      </p>
                    </div>

                    {/* Stepper + Remove + Save for later */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                      <div className="flex items-center border border-slate-200 dark:border-white/10 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(product.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center bg-slate-50 dark:bg-white/5 hover:bg-slate-100 text-slate-700 dark:text-slate-300 font-bold disabled:opacity-40 cursor-pointer text-sm"
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-bold text-xs text-slate-900 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center bg-slate-50 dark:bg-white/5 hover:bg-slate-100 text-slate-700 dark:text-slate-300 font-bold cursor-pointer text-sm"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-medium">
                        <button
                          onClick={() => handleSaveForLater(product)}
                          className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 flex items-center gap-1 cursor-pointer"
                        >
                          <Heart size={14} />
                          <span>Save for Later</span>
                        </button>

                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right Column: Sticky Price Summary (Col 4) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100 dark:border-white/5">
                Price Details
              </h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Price ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{formatPrice(totalAmount)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Discount</span>
                    <span>- {formatPrice(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Delivery Charges</span>
                  <span>
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600 font-bold uppercase">Free</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex justify-between text-base font-bold text-slate-900 dark:text-white">
                  <span>Total Amount</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>

                {discount > 0 && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg text-center">
                    You will save {formatPrice(discount)} on this order!
                  </p>
                )}
              </div>

              {/* Promo Coupon Form */}
              <form onSubmit={handleApplyPromo} className="pt-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter Coupon (e.g. GOGRAB10)"
                    className="flex-1 py-1.5 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-white/5 uppercase placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </form>

              {/* Checkout CTA */}
              <button
                onClick={handleProceedCheckout}
                className="w-full py-3.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] active:bg-[#15251e] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>Safe and Secure Payments via Cashfree</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
