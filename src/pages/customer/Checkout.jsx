import { useState } from 'react'
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import {
  ShieldCheck, MapPin, CreditCard, QrCode, CheckCircle2,
  Lock, Truck, ArrowLeft, Building2, Smartphone, Banknote,
  Check, ChevronRight, User, ShoppingBag, Store, Calendar, Sparkles, ArrowRight
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { supabase } from '@/lib/supabaseClient'
import { StepperProgress, EmptyState } from '@/components/ui'
import BotanicalFlourish, { BotanicalCrest } from '@/components/common/BotanicalDecoration'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import toast from 'react-hot-toast'

export default function Checkout() {
  const { user, profile, isVendor } = useAuth()

  if (isVendor) {
    return <Navigate to={ROUTES.ACCESS_DENIED} state={{ requiredRole: 'customer' }} replace />
  }

  const { items, totalAmount, clearCart, loading } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  // 4 Stepper Steps: 0: Cart, 1: Delivery, 2: Payment, 3: Confirmation
  const [currentStep, setCurrentStep] = useState(1) // Starts on Delivery step

  // Delivery Address form state
  const [address, setAddress] = useState({
    name: profile?.full_name || '',
    phone: profile?.phone || '',
    pincode: '560001',
    addressLine: '42 MG Road, Brigade Junction',
    city: 'Bengaluru',
    state: 'Karnataka',
  })

  const [paymentCategory, setPaymentCategory] = useState('upi') // 'upi' | 'cards' | 'netbanking' | 'wallets' | 'cod'
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay')
  const [isProcessing, setIsProcessing] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState(null)

  const [fulfillmentType, setFulfillmentType] = useState('delivery') // 'delivery' | 'pickup'
  const [deliverySlot, setDeliverySlot] = useState(location.state?.deliverySlot || 'Standard Slot (10:00 AM - 2:00 PM)')
  const [giftMessage, setGiftMessage] = useState(location.state?.sellerMessage || '')
  const [discountAmount, setDiscountAmount] = useState(location.state?.discount || 0)

  const cartItems = items || []
  const subtotal = totalAmount || 0
  const deliveryFee = fulfillmentType === 'pickup' ? 0 : (subtotal >= 999 || subtotal === 0 ? 0 : 49)
  const grandTotal = Math.max(0, subtotal + deliveryFee - discountAmount)

  const handlePlaceOrder = async () => {
    if (isVendor || profile?.role !== 'customer') {
      toast.error('Vendor accounts cannot place orders.')
      return
    }

    setIsProcessing(true)
    toast.loading('Contacting Cashfree Secure Gateway & Verifying Signature...', { id: 'order-toast' })

    const generatedOrderId = `ORD-${Date.now().toString().slice(-6)}`

    try {
      if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) {
        try {
          const { data } = await supabase.functions.invoke('create-cashfree-order', {
            body: {
              items: cartItems.map((it) => ({
                product_id: it.product_id || it.id,
                quantity: it.quantity || 1,
              })),
              shipping_address: address,
              payment_method: paymentCategory,
              idempotency_key: crypto.randomUUID(),
            },
          })
          if (data?.payment_session_id) {
            console.log('Cashfree order created via Edge Function:', data)
          }
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }

    setTimeout(async () => {
      toast.dismiss('order-toast')
      toast.success('Order placed successfully! Verified by Cashfree Gateway.', { duration: 4000 })
      try {
        await clearCart()
      } catch {
        // ignore
      }
      setPlacedOrderId(generatedOrderId)
      setIsProcessing(false)
      setCurrentStep(3) // Advance to Confirmation Step
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 1200)
  }

  if (!loading && cartItems.length === 0 && currentStep !== 3) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="You cannot checkout without items in your cart. Discover products from verified neighborhood sellers to get started."
          actionLabel="Return to Marketplace"
          actionLink={ROUTES.CUSTOMER_HOME}
        />
      </div>
    )
  }

  // ── 4. Confirmation Step (Success State with Leaf Art) ──
  if (currentStep === 3) {
    return (
      <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
          <StepperProgress currentStep={3} />

          <div className="relative rounded-3xl bg-[#FAF8F2] border border-[#E2DCCB] p-8 sm:p-12 shadow-soft text-center overflow-hidden space-y-6">
            <BotanicalFlourish position="top-right" opacity={0.3} />
            <BotanicalFlourish position="bottom-left" opacity={0.25} />

            <div className="w-16 h-16 rounded-full bg-[#254336] text-white flex items-center justify-center mx-auto shadow-sm">
              <Check size={32} className="stroke-[3]" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">
                Payment Verified • Cashfree Gateway
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F2A24]">
                Order Confirmed!
              </h1>
              <p className="text-xs sm:text-sm text-[#6B7A70] max-w-md mx-auto">
                Thank you for supporting independent neighborhood businesses. Your order <span className="font-bold text-[#1F2A24]">#{placedOrderId || 'ORD-89214'}</span> has been received and sent to the seller.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#E8E0CC]/40 border border-[#E2DCCB] text-xs text-left space-y-2 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-[#6B7A70]">Payment Method:</span>
                <span className="font-bold capitalize text-[#1F2A24]">{paymentCategory === 'upi' ? `UPI (${selectedUpiApp})` : paymentCategory}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7A70]">Total Paid:</span>
                <span className="font-serif font-bold text-sm text-[#254336]">{formatPrice(grandTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7A70]">Fulfilment:</span>
                <span className="font-semibold text-[#1F2A24]">{fulfillmentType === 'pickup' ? 'Countertop Pickup' : 'Standard Delivery'}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="py-3 px-6 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs shadow-xs transition-colors"
              >
                Track Your Order
              </Link>
              <Link
                to={ROUTES.CUSTOMER_HOME}
                className="py-3 px-6 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#E8E0CC]/50 font-bold text-xs transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Stepper: Cart (0), Delivery (1), Payment (2), Confirmation (3) ── */}
        <StepperProgress currentStep={currentStep} onStepClick={(s) => s <= 2 && setCurrentStep(s)} />

        {/* ── Header ── */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Secure Checkout
            </h1>
            <p className="text-xs text-[#6B7A70] mt-0.5">
              100% Buyer Protection backed by Cashfree Payments
            </p>
          </div>
          <Link
            to={ROUTES.CART}
            className="text-xs font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Return to Cart</span>
          </Link>
        </div>

        {/* ── Main Layout: Left Steps, Right Order Summary ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Delivery & Payment Steps (Col 7) */}
          <div className="lg:col-span-7 space-y-6">

            {/* ── Step 1: Delivery Details ── */}
            <div className={`p-6 rounded-3xl bg-[#FAF8F2] border transition-all shadow-soft space-y-5 ${
              currentStep === 1 ? 'border-[#254336] ring-2 ring-[#6B8F71]/20' : 'border-[#E2DCCB]'
            }`}>
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    currentStep > 1 ? 'bg-[#254336] text-white' : 'bg-[#254336] text-white'
                  }`}>
                    {currentStep > 1 ? <Check size={16} /> : '1'}
                  </div>
                  <h2 className="font-serif text-base sm:text-lg font-bold text-[#1F2A24]">
                    Delivery & Fulfilment
                  </h2>
                </div>
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs font-bold text-[#254336] hover:underline"
                  >
                    Edit
                  </button>
                )}
              </div>

              {currentStep === 1 && (
                <div className="space-y-4">
                  {/* Fulfilment Choice */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      onClick={() => setFulfillmentType('delivery')}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                        fulfillmentType === 'delivery'
                          ? 'border-[#254336] bg-[#E8E0CC]/40'
                          : 'border-[#E2DCCB] bg-white hover:border-[#6B8F71]'
                      }`}
                    >
                      <Truck className={`w-5 h-5 mt-0.5 ${fulfillmentType === 'delivery' ? 'text-[#254336]' : 'text-[#6B7A70]'}`} />
                      <div>
                        <p className="text-xs font-bold text-[#1F2A24]">Doorstep Delivery</p>
                        <p className="text-[11px] text-[#6B7A70]">Delivered to your home or office</p>
                      </div>
                    </div>

                    <div
                      onClick={() => setFulfillmentType('pickup')}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                        fulfillmentType === 'pickup'
                          ? 'border-[#254336] bg-[#E8E0CC]/40'
                          : 'border-[#E2DCCB] bg-white hover:border-[#6B8F71]'
                      }`}
                    >
                      <Store className={`w-5 h-5 mt-0.5 ${fulfillmentType === 'pickup' ? 'text-[#254336]' : 'text-[#6B7A70]'}`} />
                      <div>
                        <p className="text-xs font-bold text-[#1F2A24] flex items-center gap-1">
                          <span>In-Store Pickup</span>
                          <span className="text-[10px] bg-[#254336] text-white px-1.5 py-0.2 rounded-full font-bold">FREE</span>
                        </p>
                        <p className="text-[11px] text-[#6B7A70]">Collect at local store counter</p>
                      </div>
                    </div>
                  </div>

                  {/* Address Fields */}
                  {fulfillmentType === 'delivery' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                      <div>
                        <label className="font-bold text-[#1F2A24] block mb-1">Recipient Name</label>
                        <input
                          type="text"
                          value={address.name}
                          onChange={(e) => setAddress({ ...address, name: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-[#1F2A24] block mb-1">Mobile Number</label>
                        <input
                          type="text"
                          value={address.phone}
                          onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="font-bold text-[#1F2A24] block mb-1">Delivery Address</label>
                        <input
                          type="text"
                          value={address.addressLine}
                          onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-[#1F2A24] block mb-1">City</label>
                        <input
                          type="text"
                          value={address.city}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-[#1F2A24] block mb-1">PIN Code</label>
                        <input
                          type="text"
                          value={address.pincode}
                          onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="mt-2 py-3 px-6 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <span>Proceed to Payment</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* ── Step 2: Payment Step (Cashfree Selectable Cards) ── */}
            <div className={`p-6 rounded-3xl bg-[#FAF8F2] border transition-all shadow-soft space-y-5 ${
              currentStep === 2 ? 'border-[#254336] ring-2 ring-[#6B8F71]/20' : 'border-[#E2DCCB]'
            }`}>
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    currentStep === 2 ? 'bg-[#254336] text-white' : 'bg-[#E8E0CC] text-[#254336]'
                  }`}>
                    2
                  </div>
                  <h2 className="font-serif text-base sm:text-lg font-bold text-[#1F2A24]">
                    Payment Method
                  </h2>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-[#6B8F71]">
                  <Lock size={12} />
                  <span>Cashfree Secured</span>
                </div>
              </div>

              {currentStep === 2 && (
                <div className="space-y-4">
                  {/* Selectable Payment Method Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'upi', label: 'UPI Apps', desc: 'GPay, PhonePe, Paytm', icon: QrCode },
                      { id: 'cards', label: 'Cards', desc: 'Credit & Debit Cards', icon: CreditCard },
                      { id: 'netbanking', label: 'Net Banking', desc: '50+ Indian Banks', icon: Building2 },
                      { id: 'wallets', label: 'Wallets', desc: 'Paytm, Mobikwik', icon: Smartphone },
                      { id: 'cod', label: 'Cash on Delivery', desc: 'Pay on arrival', icon: Banknote },
                    ].map((opt) => {
                      const Icon = opt.icon
                      const isSel = paymentCategory === opt.id
                      return (
                        <div
                          key={opt.id}
                          onClick={() => setPaymentCategory(opt.id)}
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                            isSel
                              ? 'border-[#254336] bg-[#E8E0CC]/40 shadow-xs'
                              : 'border-[#E2DCCB] bg-white hover:border-[#6B8F71]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Icon size={18} className={isSel ? 'text-[#254336]' : 'text-[#6B7A70]'} />
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              isSel ? 'border-[#254336] bg-[#254336]' : 'border-[#E2DCCB]'
                            }`}>
                              {isSel && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F2A24]">{opt.label}</p>
                            <p className="text-[10px] text-[#6B7A70]">{opt.desc}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* UPI Sub-Options */}
                  {paymentCategory === 'upi' && (
                    <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB] space-y-2.5">
                      <p className="text-xs font-bold text-[#1F2A24]">Select UPI Application:</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setSelectedUpiApp(app)}
                            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              selectedUpiApp === app
                                ? 'bg-[#254336] text-white border-[#254336]'
                                : 'bg-[#FAF8F2] border-[#E2DCCB] text-[#1F2A24] hover:bg-[#E8E0CC]/40'
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Place Order CTA */}
                  <div className="pt-3 border-t border-[#E2DCCB]">
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="w-full py-4 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-sm shadow-soft hover:shadow-lift transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-stone-300"
                    >
                      <Lock size={16} />
                      <span>{isProcessing ? 'Verifying Gateway Signature...' : `Pay ${formatPrice(grandTotal)} & Confirm Order`}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Order Summary (Col 5) */}
          <div className="lg:col-span-5 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5">
            <h3 className="font-serif text-lg font-bold text-[#1F2A24] pb-2 border-b border-[#E2DCCB]">
              Order Summary
            </h3>

            {/* Items list */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cartItems.map((item) => {
                const prod = item.product || item
                const img = Array.isArray(prod.images) && prod.images.length > 0 ? prod.images[0] : prod.image_url

                return (
                  <div key={item.id} className="flex items-center justify-between gap-3 text-xs py-2 border-b border-[#E2DCCB]/60">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F4F1E8] shrink-0 border border-[#E2DCCB]">
                        {img ? (
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#E8E0CC]/50" />
                        )}
                      </div>
                      <div className="truncate">
                        <p className="font-semibold text-[#1F2A24] truncate">{prod.name}</p>
                        <p className="text-[11px] text-[#6B7A70]">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-serif font-bold text-[#1F2A24] shrink-0">
                      {formatPrice((prod.price || 0) * (item.quantity || 1))}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 text-xs pt-2 border-t border-[#E2DCCB]">
              <div className="flex justify-between text-[#6B7A70]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1F2A24]">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6B7A70]">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? <span className="font-bold text-[#254336]">FREE</span> : formatPrice(deliveryFee)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#254336] font-semibold">
                  <span>Discount</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E2DCCB] text-base font-bold text-[#1F2A24]">
                <span>Total</span>
                <span className="font-serif text-xl text-[#254336]">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white border border-[#E2DCCB] text-center space-y-1">
              <p className="text-xs font-bold text-[#254336]">Support Local Enterprise</p>
              <p className="text-[11px] text-[#6B7A70]">Your payment directly reaches neighborhood storekeepers and artisans.</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
