import { useState } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import {
  ShoppingBag, Trash2, Heart, ArrowRight, ShieldCheck,
  Truck, ArrowLeft, Tag, Check, Sparkles, MapPin, Calendar, Clock, Lock
} from 'lucide-react'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import {
  StepperProgress, QuantityStepper, EmptyState, Button
} from '@/components/ui'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import { Skeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function Cart() {
  const { user, isCustomer, isVendor } = useAuth()

  if (isVendor) {
    return <Navigate to={ROUTES.ACCESS_DENIED} state={{ requiredRole: 'customer' }} replace />
  }
  const { items, itemCount, totalAmount, updateQuantity, removeFromCart, clearCart, loading } = useCart()
  const { addToWishlist } = useWishlist()
  const navigate = useNavigate()

  const [deliveryDate, setDeliveryDate] = useState('tomorrow')
  const [deliverySlot, setDeliverySlot] = useState('standard')
  const [sellerMessage, setSellerMessage] = useState('')
  const [promoCode, setPromoCode] = useState('')
  const [discount, setDiscount] = useState(0)

  const handleProceedCheckout = () => {
    if (!user || !isCustomer) {
      toast('Please sign in or create an account to proceed to checkout.', { icon: '🔐' })
      navigate(ROUTES.CUSTOMER_LOGIN, { state: { from: { pathname: ROUTES.CHECKOUT } } })
      return
    }
    navigate(ROUTES.CHECKOUT, {
      state: {
        deliveryDate,
        deliverySlot,
        sellerMessage,
        discount,
      },
    })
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
      toast.error('Invalid coupon code')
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
  const shippingFee = totalAmount >= FREE_SHIPPING_THRESHOLD || totalAmount === 0 ? 0 : 49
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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven’t added anything to your cart yet. Discover authentic creations, sweets, and crafts from local verified vendors."
          actionLabel="Continue Shopping"
          actionLink={ROUTES.CUSTOMER_HOME}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── 1. Stepper Progress (Cart, Delivery, Payment, Confirmation) ── */}
        <StepperProgress currentStep={0} />

        {/* ── Page Header ── */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Shopping Cart
            </h1>
            <p className="text-xs text-[#6B7A70] mt-0.5">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>

          <Link
            to={ROUTES.CUSTOMER_HOME}
            className="text-xs font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {/* ── Main Cart Grid: Left Items List, Right Delivery Details Panel ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Cart Items (Col 7) */}
          <div className="lg:col-span-7 space-y-4">
            {items.map((item) => {
              const product = item.product || item
              const rawImg = Array.isArray(product.images) && product.images.length > 0
                ? product.images[0]
                : product.image_url

              return (
                <div
                  key={item.id || product.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB] shadow-soft flex flex-col sm:flex-row gap-4 items-center sm:items-start justify-between"
                >
                  <div className="flex gap-4 items-center sm:items-start w-full sm:w-auto">
                    {/* Item Thumbnail */}
                    <Link
                      to={`/products/${product.id}`}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F4F1E8] border border-[#E2DCCB] shrink-0 block relative"
                    >
                      {rawImg ? (
                        <img
                          src={rawImg}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImagePlaceholder
                          theme="cream"
                          aspect="auto"
                          label={product.name}
                          className="w-full h-full border-0 rounded-none"
                        />
                      )}
                    </Link>

                    {/* Item Details */}
                    <div className="space-y-1 flex-1">
                      <Link
                        to={`/products/${product.id}`}
                        className="text-sm font-semibold font-serif text-[#1F2A24] hover:text-[#254336] transition-colors line-clamp-1"
                      >
                        {product.name}
                      </Link>

                      <p className="text-[11px] text-[#6B7A70]">
                        Sold by <span className="font-semibold text-[#254336]">{product.vendor?.business_name || 'Neighborhood Store'}</span>
                      </p>

                      <p className="font-serif font-bold text-base text-[#254336] pt-1">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Stepper & Delete Actions */}
                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2DCCB]/60">
                    <QuantityStepper
                      value={item.quantity || 1}
                      onChange={(val) => updateQuantity(product.id, val)}
                      min={1}
                      max={product.stock || 99}
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveForLater(product)}
                        className="p-1.5 text-xs text-[#6B7A70] hover:text-[#254336] transition-colors flex items-center gap-1 cursor-pointer"
                        title="Move to wishlist"
                      >
                        <Heart size={14} />
                        <span className="hidden sm:inline">Save</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="p-1.5 text-xs text-[#C53030] hover:text-[#9B2C2C] transition-colors flex items-center gap-1 cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-[#6B7A70] hover:text-[#C53030] transition-colors cursor-pointer"
              >
                Clear Entire Cart
              </button>
            </div>
          </div>

          {/* Right Column: "Delivery Details" Panel (Col 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5">
              <h3 className="font-serif text-lg font-bold text-[#1F2A24] pb-2 border-b border-[#E2DCCB]">
                Delivery Details
              </h3>

              {/* Deliver-To Address Card with Change Link */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#E2DCCB] space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#254336]">
                    <MapPin size={14} />
                    <span>Deliver to</span>
                  </div>
                  <Link
                    to={ROUTES.SAVED_ADDRESSES}
                    className="text-[11px] font-bold text-[#254336] hover:underline"
                  >
                    Change
                  </Link>
                </div>
                <p className="text-xs font-semibold text-[#1F2A24]">
                  {user?.user_metadata?.full_name || 'Customer Address'}
                </p>
                <p className="text-[11px] text-[#6B7A70] line-clamp-1">
                  Standard delivery destination configured in your profile
                </p>
              </div>

              {/* Delivery Date & Time Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6B7A70] block">
                  Delivery Schedule
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                    deliveryDate === 'today' ? 'bg-[#E8E0CC]/50 border-[#254336] font-bold text-[#254336]' : 'bg-white border-[#E2DCCB] text-[#1F2A24]'
                  }`}>
                    <input
                      type="radio"
                      name="deliveryDate"
                      value="today"
                      checked={deliveryDate === 'today'}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="accent-[#254336]"
                    />
                    <span>Today (Local)</span>
                  </label>

                  <label className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                    deliveryDate === 'tomorrow' ? 'bg-[#E8E0CC]/50 border-[#254336] font-bold text-[#254336]' : 'bg-white border-[#E2DCCB] text-[#1F2A24]'
                  }`}>
                    <input
                      type="radio"
                      name="deliveryDate"
                      value="tomorrow"
                      checked={deliveryDate === 'tomorrow'}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="accent-[#254336]"
                    />
                    <span>Tomorrow</span>
                  </label>
                </div>

                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-white border border-[#E2DCCB] text-xs font-medium text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                >
                  <option value="standard">Standard Slot (10:00 AM - 2:00 PM)</option>
                  <option value="evening">Evening Slot (4:00 PM - 8:00 PM)</option>
                  <option value="anytime">Anytime during day</option>
                </select>
              </div>

              {/* Optional Message to Seller */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6B7A70] block">
                  Message to Seller (Optional)
                </label>
                <textarea
                  rows={2}
                  value={sellerMessage}
                  onChange={(e) => setSellerMessage(e.target.value)}
                  placeholder="e.g. Please pack carefully, extra gift wrapping, ring bell twice..."
                  className="w-full p-2.5 rounded-xl bg-white border border-[#E2DCCB] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo Code (GOGRAB10)"
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E2DCCB] text-xs uppercase text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>

              {/* Order Summary */}
              <div className="pt-3 border-t border-[#E2DCCB] space-y-2 text-xs">
                <div className="flex justify-between text-[#6B7A70]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#1F2A24]">{formatPrice(totalAmount)}</span>
                </div>

                <div className="flex justify-between text-[#6B7A70]">
                  <span>Delivery Fee</span>
                  <span>{shippingFee === 0 ? <span className="text-[#254336] font-bold">FREE</span> : formatPrice(shippingFee)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-[#254336] font-semibold">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between items-baseline pt-2 border-t border-[#E2DCCB] text-sm sm:text-base font-bold text-[#1F2A24]">
                  <span>Total Amount</span>
                  <span className="font-serif text-lg sm:text-xl text-[#254336]">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {/* Full-Width Forest Green Checkout Button */}
              <button
                type="button"
                onClick={handleProceedCheckout}
                className="w-full py-3.5 px-6 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs sm:text-sm transition-all shadow-soft hover:shadow-lift flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} />
              </button>

              {/* Small "Secure and encrypted" Note */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B7A70]">
                <Lock size={12} className="text-[#6B8F71]" />
                <span>Secure and encrypted Cashfree checkout</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
