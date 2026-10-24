import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Store, CheckCircle2, ArrowRight, Upload, Printer, Sparkles, MapPin, Phone, Truck } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'

export default function VendorOnboarding() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [vendorId, setVendorId] = useState(null)

  const [formData, setFormData] = useState({
    business_name: '',
    owner_name: '',
    category: 'Kirana & Grocery',
    city: 'Bengaluru',
    pincode: '',
    address: '',
    contact_whatsapp: '',
    slug: '',
    offers_pickup: true,
    offers_delivery: true,
    delivery_radius_km: 5,
    min_delivery_order: 100,
    delivery_fee: 30,
    delivery_time_est: '2-4 hours',
  })

  useEffect(() => {
    if (user) {
      loadExistingVendor()
    }
  }, [user])

  const loadExistingVendor = async () => {
    try {
      const { data } = await supabase
        .from('vendors')
        .select('*')
        .eq('profile_id', user.id)
        .single()

      if (data) {
        setVendorId(data.id)
        setFormData((prev) => ({
          ...prev,
          business_name: data.business_name || '',
          owner_name: data.owner_name || '',
          category: data.category || 'Kirana & Grocery',
          city: data.city || data.address?.city || 'Bengaluru',
          pincode: data.pincode || data.address?.pincode || '',
          address: typeof data.address === 'string' ? data.address : data.address?.street || '',
          contact_whatsapp: data.contact_whatsapp || '',
          slug: data.slug || '',
          offers_pickup: data.offers_pickup ?? true,
          offers_delivery: data.offers_delivery ?? true,
          delivery_radius_km: data.delivery_radius_km || 5,
        }))
      }
    } catch {
      // safe fallback
    }
  }

  const handleSlugify = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
  }

  const handleStep1Submit = (e) => {
    e.preventDefault()
    if (!formData.business_name.trim()) {
      toast.error('Please enter your business or store name.')
      return
    }
    if (!formData.slug) {
      setFormData((prev) => ({ ...prev, slug: handleSlugify(prev.business_name) }))
    }
    setStep(2)
  }

  const handleStep2Submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        profile_id: user.id,
        business_name: formData.business_name.trim(),
        owner_name: formData.owner_name.trim() || formData.business_name.trim(),
        category: formData.category,
        city: formData.city,
        pincode: formData.pincode,
        address: formData.address,
        contact_whatsapp: formData.contact_whatsapp,
        slug: formData.slug || handleSlugify(formData.business_name),
        offers_pickup: formData.offers_pickup,
        offers_delivery: formData.offers_delivery,
        delivery_radius_km: Number(formData.delivery_radius_km),
        delivery_fee: Number(formData.delivery_fee),
        delivery_time_est: formData.delivery_time_est,
        is_verified: true,
      }

      if (vendorId) {
        await supabase.from('vendors').update(payload).eq('id', vendorId)
      } else {
        const generatedCode = `VND-${Math.floor(100000 + Math.random() * 900000)}`
        payload.vendor_id = generatedCode
        await supabase.from('vendors').insert([payload])
      }

      toast.success('Store setup saved successfully!')
      setStep(3)
    } catch {
      toast.error('Could not save store details.')
    } finally {
      setLoading(false)
    }
  }

  const storefrontUrl = `${window.location.origin}/shop/${formData.slug || 'my-shop'}`

  return (
    <div className="min-h-screen bg-[#F5F6F2] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-10">
      {/* ── Top Bar ── */}
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between pb-4 border-b border-[#E2E5DF] dark:border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#254336] text-white font-serif font-black flex items-center justify-center">
            G
          </div>
          <span className="font-serif text-xl font-bold text-[#254336] dark:text-white">
            GoGrab Merchant Onboarding
          </span>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className={step >= 1 ? 'text-[#254336] font-bold' : ''}>1. Store Info</span>
          <span>→</span>
          <span className={step >= 2 ? 'text-[#254336] font-bold' : ''}>2. Fulfillment</span>
          <span>→</span>
          <span className={step >= 3 ? 'text-[#254336] font-bold' : ''}>3. Launch</span>
        </div>
      </header>

      {/* ── Content Container ── */}
      <main className="max-w-xl w-full mx-auto my-auto py-8">
        {step === 1 && (
          <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">Step 1 of 3</span>
              <h1 className="font-serif text-2xl font-bold text-[#254336] dark:text-white">
                Set up your store identity
              </h1>
              <p className="text-xs text-slate-500">
                Provide basic details about your shop so neighborhood customers can find you.
              </p>
            </div>

            <form onSubmit={handleStep1Submit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Business / Store Name *</label>
                <input
                  type="text"
                  required
                  value={formData.business_name}
                  onChange={(e) => {
                    const name = e.target.value
                    setFormData((prev) => ({
                      ...prev,
                      business_name: name,
                      slug: handleSlugify(name),
                    }))
                  }}
                  placeholder="e.g. Ramesh Kirana & Provisions"
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#254336]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Owner Name</label>
                  <input
                    type="text"
                    value={formData.owner_name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, owner_name: e.target.value }))}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full py-2.5 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Primary Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full py-2.5 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Kirana & Grocery">Kirana & Grocery</option>
                    <option value="Fashion & Handlooms">Fashion & Handlooms</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Handicrafts & Decor">Handicrafts & Decor</option>
                    <option value="Bakery & Sweets">Bakery & Sweets</option>
                    <option value="Organic & Spices">Organic & Spices</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="e.g. Mysuru"
                    className="w-full py-2.5 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) => setFormData((prev) => ({ ...prev, pincode: e.target.value.replace(/\D/g, '') }))}
                    placeholder="6-digit PIN (e.g. 570001)"
                    className="w-full py-2.5 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">WhatsApp / Contact Phone</label>
                <input
                  type="tel"
                  value={formData.contact_whatsapp}
                  onChange={(e) => setFormData((prev) => ({ ...prev, contact_whatsapp: e.target.value }))}
                  placeholder="e.g. 9876543210 (for customer order inquiries)"
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer pt-2"
              >
                <span>Continue to Fulfillment Setup</span>
                <ArrowRight size={15} />
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">Step 2 of 3</span>
              <h1 className="font-serif text-2xl font-bold text-[#254336] dark:text-white">
                Fulfillment & Public URL
              </h1>
              <p className="text-xs text-slate-500">
                Configure pickup and delivery options for your neighborhood customers.
              </p>
            </div>

            <form onSubmit={handleStep2Submit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Custom Public Storefront Slug</label>
                <div className="flex items-center rounded-xl border border-[#E2E5DF] dark:border-white/10 overflow-hidden bg-slate-50 dark:bg-white/5">
                  <span className="px-3 py-2.5 text-slate-400 bg-slate-100 dark:bg-white/10 border-r border-[#E2E5DF] dark:border-white/10">
                    gograb.in/shop/
                  </span>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: handleSlugify(e.target.value) }))}
                    placeholder="my-store-name"
                    className="flex-1 py-2.5 px-3 bg-transparent text-xs text-[#254336] dark:text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2">
                <label className="flex items-start gap-3 p-3 rounded-2xl border border-[#E2E5DF] bg-[#F5F6F2] dark:bg-white/5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.offers_pickup}
                    onChange={(e) => setFormData((prev) => ({ ...prev, offers_pickup: e.target.checked }))}
                    className="mt-0.5 accent-[#254336]"
                  />
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">In-Store Pickup</span>
                    <span className="text-slate-500 text-[11px]">Customers can reserve online and pick up at your shop for free.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-2xl border border-[#E2E5DF] bg-[#F5F6F2] dark:bg-white/5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.offers_delivery}
                    onChange={(e) => setFormData((prev) => ({ ...prev, offers_delivery: e.target.checked }))}
                    className="mt-0.5 accent-[#254336]"
                  />
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">Local Doorstep Delivery</span>
                    <span className="text-slate-500 text-[11px]">Deliver orders within your neighborhood radius.</span>
                  </div>
                </label>
              </div>

              {formData.offers_delivery && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="font-semibold block mb-1">Delivery Radius (km)</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={formData.delivery_radius_km}
                      onChange={(e) => setFormData((prev) => ({ ...prev, delivery_radius_km: e.target.value }))}
                      className="w-full py-2 px-3 rounded-xl border border-[#E2E5DF] bg-slate-50 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Delivery Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.delivery_fee}
                      onChange={(e) => setFormData((prev) => ({ ...prev, delivery_fee: e.target.value }))}
                      className="w-full py-2 px-3 rounded-xl border border-[#E2E5DF] bg-slate-50 text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-3 px-4 rounded-xl border border-[#E2E5DF] text-slate-600 font-bold text-xs"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-2/3 py-3 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Saving Store...' : 'Complete & Launch'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white dark:bg-[#141724] border border-[#E2E5DF] dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#254336] mx-auto flex items-center justify-center">
              <CheckCircle2 size={36} />
            </div>

            <div className="space-y-1">
              <h1 className="font-serif text-2xl font-bold text-[#254336] dark:text-white">
                Your Store is Ready on Go Grab!
              </h1>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Your storefront URL is live. Display your QR standee on your store counter to turn walk-ins into repeat buyers.
              </p>
            </div>

            {/* QR Code Standee Preview */}
            <div className="p-4 rounded-2xl border border-[#E2E5DF] bg-[#F5F6F2] max-w-xs mx-auto space-y-2">
              <div className="bg-white p-3 rounded-xl inline-block shadow-xs">
                <QRCodeSVG value={storefrontUrl} size={130} />
              </div>
              <p className="font-bold text-xs text-[#254336]">{formData.business_name}</p>
              <p className="text-[10px] text-slate-500 font-mono">{storefrontUrl}</p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                onClick={() => window.print()}
                className="w-full py-2.5 px-4 rounded-xl border border-[#E2E5DF] text-[#254336] font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-50 cursor-pointer"
              >
                <Printer size={15} />
                <span>Print Counter QR Standee</span>
              </button>

              <button
                onClick={() => navigate(ROUTES.VENDOR_DASHBOARD)}
                className="w-full py-3 px-4 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span>Go to Vendor Dashboard</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-3xl w-full mx-auto pt-4 border-t border-[#E2E5DF] dark:border-white/10 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Go Grab Merchant Portal • Empowering Local Enterprise
      </footer>
    </div>
  )
}
