import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShoppingBag, Trash2, ArrowRight, ShieldCheck, Truck, Sparkles,
  Gift, Tag, ChevronRight, ArrowLeft
} from 'lucide-react'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function Cart() {
  const { items, itemCount, totalAmount, updateQuantity, removeFromCart, clearCart, loading } = useCart()
  const navigate = useNavigate()

  const [promoCode, setPromoCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [giftWrap, setGiftWrap] = useState(false)

  // Fallback demo cart items if user has 0 items in Supabase cart so the page is previewable
  const displayItems = items && items.length > 0
    ? items
    : [
        {
          id: 'demo-cart-01',
          product_id: EDITORIAL_PRODUCTS[0].id,
          quantity: 1,
          product: EDITORIAL_PRODUCTS[0],
        },
        {
          id: 'demo-cart-02',
          product_id: EDITORIAL_PRODUCTS[2].id,
          quantity: 2,
          product: EDITORIAL_PRODUCTS[2],
        },
      ]

  const calculatedSubtotal = items && items.length > 0
    ? totalAmount
    : displayItems.reduce((acc, it) => acc + (it.product?.price || 0) * it.quantity, 0)

  const FREE_SHIPPING_THRESHOLD = 3000
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - calculatedSubtotal)
  const shippingProgress = Math.min(100, Math.round((calculatedSubtotal / FREE_SHIPPING_THRESHOLD) * 100))

  const packagingFee = giftWrap ? 150 : 0
  const shippingFee = calculatedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 190
  const finalTotal = Math.max(0, calculatedSubtotal + packagingFee + shippingFee - discount)

  const handleApplyPromo = (e) => {
    e.preventDefault()
    if (promoCode.trim().toUpperCase() === 'ATELIER10') {
      const disc = Math.round(calculatedSubtotal * 0.1)
      setDiscount(disc)
      toast.success(`Code ATELIER10 applied! Saved ${formatPrice(disc)}`)
    } else if (promoCode.trim().toUpperCase() === 'FIRSTGRAB') {
      const disc = 300
      setDiscount(disc)
      toast.success(`Welcome credit of ${formatPrice(disc)} applied!`)
    } else {
      toast.error('Invalid voucher code. Try "ATELIER10" or "FIRSTGRAB"')
    }
  }

  const handleProceedToCheckout = () => {
    navigate(ROUTES.CHECKOUT)
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-7xl">

        {/* ── Top Monograph Header ──────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> ATELIER ORDER DESK
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Your Atelier Bag
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Review your curated artisanal acquisitions before final dispatch.
            </p>
          </div>

          <Link
            to={ROUTES.HOME}
            className="text-xs font-mono uppercase tracking-wider text-amber-400 hover:text-amber-300 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowLeft size={13} /> Continue Exploring Lookbook
          </Link>
        </div>

        {/* ── Main Cart Grid ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Left Column: Bag Line Items (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">

            {/* Free Shipping Progress Indicator */}
            <div className="p-4 rounded-2xl bg-[#0f111a] border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="flex items-center gap-2 text-slate-300">
                  <Truck size={14} className="text-amber-400" />
                  {freeShippingRemaining === 0 ? (
                    <strong className="text-emerald-400">Complimentary White-Glove Shipping Unlocked!</strong>
                  ) : (
                    <>Add <strong className="text-amber-300">{formatPrice(freeShippingRemaining)}</strong> more for free insured shipping</>
                  )}
                </span>
                <span className="text-slate-500">{shippingProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            {/* Items List */}
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {displayItems.map((item) => {
                const product = item.product || {}
                const imageUrl = product.images?.[0] || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=1200&auto=format&fit=crop'
                const isMadeToOrder = product.inventory_mode === 'made_to_order'

                return (
                  <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between group">

                    {/* Image & Title Details */}
                    <div className="flex gap-4 items-center flex-1">
                      <Link
                        to={`/products/${product.id}`}
                        className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden bg-[#11131a] border border-white/10 flex-shrink-0"
                      >
                        <img
                          src={imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </Link>

                      <div className="space-y-1">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                          {product.vendor?.business_name || 'Verified Atelier'}
                        </span>
                        <Link to={`/products/${product.id}`}>
                          <h3 className="font-editorial text-lg text-white font-normal hover:text-amber-300 transition-colors line-clamp-1">
                            {product.name}
                          </h3>
                        </Link>
                        <span className="inline-block px-2 py-0.5 rounded bg-white/[0.04] text-[10px] font-mono text-slate-400 border border-white/5">
                          {isMadeToOrder ? '✦ Made-to-Order' : '✦ Smart Stock'}
                        </span>
                        <p className="font-mono text-xs text-slate-400 sm:hidden pt-1">
                          {formatPrice(product.price)} each
                        </p>
                      </div>
                    </div>

                    {/* Quantity Stepper & Price Calculation */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0">
                      {/* Quantity Controller */}
                      <div className="flex items-center border border-white/10 rounded-lg bg-white/[0.02] p-1 font-mono text-xs">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 rounded hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-bold text-white">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      {/* Line Total */}
                      <div className="text-right min-w-[90px]">
                        <span className="font-mono text-sm font-semibold text-white block">
                          {formatPrice((product.price || 0) * item.quantity)}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 hidden sm:block">
                          {formatPrice(product.price || 0)} ea
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Clear Cart Button */}
            <div className="flex justify-between items-center text-xs font-mono pt-2">
              <button
                onClick={clearCart}
                className="text-slate-500 hover:text-rose-400 transition-colors"
              >
                Clear Entire Bag
              </button>
              <span className="text-slate-500">
                {displayItems.length} Unique Creation{displayItems.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Right Column: Order Manifest & Checkout Summary (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl bg-[#0e1017] border border-white/10 p-6 space-y-6 shadow-xl sticky top-28">

              <h2 className="font-editorial text-2xl text-white font-normal pb-4 border-b border-white/[0.08]">
                Acquisition Summary
              </h2>

              {/* Eco-Luxe Gift Wrap Toggle */}
              <div
                onClick={() => setGiftWrap(!giftWrap)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  giftWrap
                    ? 'bg-amber-400/10 border-amber-400/40'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Gift size={16} className={giftWrap ? 'text-amber-400' : 'text-slate-400'} />
                  <div>
                    <span className="font-mono text-xs text-white block font-medium">Eco-Luxe Muslin Box</span>
                    <span className="font-subserif italic text-[11px] text-slate-400">Wax seal & hand-inscribed parchment</span>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-amber-300">
                  +₹150
                </span>
              </div>

              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="space-y-2">
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                  Promotional Monograph Voucher
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. ATELIER10"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:border-amber-400/50 uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-mono text-xs text-white transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {discount > 0 && (
                  <p className="text-[11px] font-mono text-emerald-400">
                    ✦ Discount of {formatPrice(discount)} applied to manifest
                  </p>
                )}
              </form>

              {/* Breakdown Rows */}
              <div className="space-y-3 font-mono text-xs border-t border-white/[0.08] pt-4">
                <div className="flex justify-between text-slate-400">
                  <span>Bag Subtotal</span>
                  <span className="text-white">{formatPrice(calculatedSubtotal)}</span>
                </div>

                {giftWrap && (
                  <div className="flex justify-between text-slate-400">
                    <span>Eco-Luxe Gift Wrap</span>
                    <span className="text-amber-300">+{formatPrice(packagingFee)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-400">
                  <span>Insured Express Shipping</span>
                  <span>{shippingFee === 0 ? <strong className="text-emerald-400">FREE</strong> : formatPrice(shippingFee)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Voucher Deduction</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}

                <div className="border-t border-white/10 pt-4 flex justify-between items-baseline">
                  <div>
                    <span className="font-editorial text-lg text-white block">Total Manifest</span>
                    <span className="text-[10px] text-slate-500">Includes all regional GST & levies</span>
                  </div>
                  <span className="font-mono text-2xl font-bold text-white">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-mono text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/10"
              >
                Proceed to Acquisition <ArrowRight size={14} />
              </button>

              {/* Security Seal */}
              <div className="text-center pt-2">
                <p className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1.5">
                  <ShieldCheck size={13} className="text-amber-400" />
                  Encrypted Cashfree Checkout · Row Level Security
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
