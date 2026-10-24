import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Store, CheckCircle2, ArrowRight, Printer, Sparkles, MapPin, Phone, Truck } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { FIXED_CATEGORIES } from '@/constants/categories'
import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'
import { Button, Input, Select, Toggle, StepperProgress } from '@/components/ui'

export default function VendorOnboarding() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(0) // 0: Identity, 1: Fulfillment, 2: Standee
  const [loading, setLoading] = useState(false)
  const [vendorId, setVendorId] = useState(null)

  const [formData, setFormData] = useState({
    business_name: '',
    owner_name: '',
    category: FIXED_CATEGORIES[0],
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
          category: data.category || FIXED_CATEGORIES[0],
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
    setStep(1)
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
        delivery_radius_km: Number(formData.delivery_radius_km) || 5,
        min_delivery_order: Number(formData.min_delivery_order) || 0,
        delivery_fee: Number(formData.delivery_fee) || 0,
        delivery_time_est: formData.delivery_time_est,
      }

      if (vendorId) {
        await supabase.from('vendors').update(payload).eq('id', vendorId)
      } else {
        const { data: newVnd } = await supabase.from('vendors').insert(payload).select('id').single()
        if (newVnd) setVendorId(newVnd.id)
      }

      toast.success('Store details saved!')
      setStep(2)
    } catch (err) {
      toast.error('Failed to save store profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const storefrontUrl = `${window.location.origin}/shop/${formData.slug || 'my-store'}`

  const handlePrint = () => {
    window.print()
  }

  const onboardingSteps = ['Store Identity', 'Fulfillment & Slug', 'QR Standee Launch']

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#1F2A24] p-4 sm:p-6 lg:p-12 relative overflow-hidden font-sans">
      <BotanicalFlourish position="top-right" opacity={0.3} />
      <BotanicalFlourish position="bottom-left" opacity={0.2} />

      <div className="max-w-3xl mx-auto space-y-8 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2DCCB]">
          <Logo variant="horizontal" size="md" alt="Go Grab" />
          <Link
            to={ROUTES.VENDOR_DASHBOARD}
            className="text-xs font-semibold text-[#6B7A70] hover:text-[#254336] transition-colors"
          >
            Skip to Dashboard →
          </Link>
        </div>

        {/* Stepper Progress */}
        <StepperProgress
          steps={onboardingSteps}
          currentStep={step}
          onStepClick={(idx) => {
            if (idx < step) setStep(idx)
          }}
        />

        {/* ── Step 0: Store Identity ── */}
        {step === 0 && (
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-10 shadow-soft space-y-6 animate-fade-in">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">Step 1 of 3</span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                Your Store Identity
              </h1>
              <p className="text-xs sm:text-sm text-[#6B7A70]">
                Tell neighborhood customers about your store, category, and where you are located.
              </p>
            </div>

            <form onSubmit={handleStep1Submit} className="space-y-4">
              <Input
                label="Store / Business Name"
                required
                value={formData.business_name}
                onChange={(e) => {
                  const val = e.target.value
                  setFormData((prev) => ({
                    ...prev,
                    business_name: val,
                    slug: prev.slug || handleSlugify(val),
                  }))
                }}
                placeholder="e.g. Kaveri Silks & Regional Crafts"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Owner / Contact Person"
                  value={formData.owner_name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, owner_name: e.target.value }))}
                  placeholder="e.g. Ramesh Kumar"
                />

                <Select
                  label="Primary Category"
                  value={formData.category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                  options={FIXED_CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="City / Town"
                  value={formData.city}
                  onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                  placeholder="e.g. Hubli, Dharwad, Mysuru"
                />

                <Input
                  label="Pincode *"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) => setFormData((prev) => ({ ...prev, pincode: e.target.value.replace(/\D/g, '') }))}
                  placeholder="6-digit PIN (e.g. 580020)"
                />
              </div>

              <Input
                label="Street Address / Landmark"
                value={formData.address}
                onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Shop No. 12, Market Square Road"
              />

              <Input
                label="WhatsApp / Inquiry Number"
                type="tel"
                value={formData.contact_whatsapp}
                onChange={(e) => setFormData((prev) => ({ ...prev, contact_whatsapp: e.target.value }))}
                placeholder="10-digit mobile number for customer direct orders"
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full h-11 text-sm font-bold mt-2"
              >
                <span>Continue to Fulfillment Setup</span>
                <ArrowRight size={16} />
              </Button>
            </form>
          </div>
        )}

        {/* ── Step 1: Fulfillment & URL ── */}
        {step === 1 && (
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-10 shadow-soft space-y-6 animate-fade-in">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">Step 2 of 3</span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                Fulfillment & Public URL
              </h1>
              <p className="text-xs sm:text-sm text-[#6B7A70]">
                Configure how you serve local shoppers and customize your public store URL.
              </p>
            </div>

            <form onSubmit={handleStep2Submit} className="space-y-5">
              <Input
                label="Custom Storefront URL Slug"
                value={formData.slug}
                onChange={(e) => setFormData((prev) => ({ ...prev, slug: handleSlugify(e.target.value) }))}
                helperText={`Your public link: ${storefrontUrl}`}
              />

              <div className="p-4 rounded-xl bg-[#E8E0CC]/40 border border-[#E2DCCB] space-y-3">
                <Toggle
                  label="In-Store Countertop Pickup"
                  description="Shoppers can reserve items on Go Grab and pick them up at your store."
                  checked={formData.offers_pickup}
                  onChange={(e) => setFormData((prev) => ({ ...prev, offers_pickup: e.target.checked }))}
                />
                <div className="border-t border-[#E2DCCB]/60 pt-3">
                  <Toggle
                    label="Local Doorstep Delivery"
                    description="Deliver to nearby customer addresses within your custom radius."
                    checked={formData.offers_delivery}
                    onChange={(e) => setFormData((prev) => ({ ...prev, offers_delivery: e.target.checked }))}
                  />
                </div>
              </div>

              {formData.offers_delivery && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <Input
                    label="Delivery Radius (km)"
                    type="number"
                    min={1}
                    max={50}
                    value={formData.delivery_radius_km}
                    onChange={(e) => setFormData((prev) => ({ ...prev, delivery_radius_km: e.target.value }))}
                  />
                  <Input
                    label="Delivery Fee (₹)"
                    type="number"
                    min={0}
                    value={formData.delivery_fee}
                    onChange={(e) => setFormData((prev) => ({ ...prev, delivery_fee: e.target.value }))}
                  />
                  <Input
                    label="Estimated Time"
                    value={formData.delivery_time_est}
                    onChange={(e) => setFormData((prev) => ({ ...prev, delivery_time_est: e.target.value }))}
                    placeholder="e.g. 2-4 hours"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setStep(0)}
                  className="w-1/3"
                >
                  ← Back
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  className="w-2/3"
                >
                  <span>Save & Generate QR Standee</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* ── Step 2: QR Standee & Launchpad ── */}
        {step === 2 && (
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-10 shadow-soft space-y-8 animate-fade-in text-center">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B8F71]">Step 3 of 3 • Launchpad</span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                Your Store is Live on Go Grab!
              </h1>
              <p className="text-xs sm:text-sm text-[#6B7A70] max-w-lg mx-auto">
                Print your personalized countertop QR standee. Walk-in customers can scan it to browse your live catalog, order out-of-stock items, or pay digitally.
              </p>
            </div>

            {/* Printable Countertop Standee Preview */}
            <div
              id="qr-standee"
              className="max-w-xs mx-auto bg-white border-2 border-[#254336] rounded-2xl p-6 shadow-lift space-y-4 text-center print:border-none print:shadow-none"
            >
              <div className="flex items-center justify-center gap-1.5 pb-2 border-b border-[#E2DCCB]">
                <Logo variant="horizontal" size="sm" alt="Go Grab" />
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B8F71] block">
                  Scan to Shop Online
                </span>
                <h3 className="font-serif font-bold text-lg text-[#1F2A24] mt-0.5 line-clamp-1">
                  {formData.business_name || 'My Local Store'}
                </h3>
              </div>

              {/* QR Code */}
              <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#E2DCCB] inline-block shadow-inner">
                <QRCodeSVG
                  value={storefrontUrl}
                  size={160}
                  level="H"
                  includeMargin={false}
                  fgColor="#254336"
                />
              </div>

              <div className="text-[11px] text-[#6B7A70] leading-tight space-y-1">
                <p className="font-semibold text-[#1F2A24]">{storefrontUrl}</p>
                <p>Support your neighborhood seller on Go Grab</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={handlePrint}
                className="w-full sm:w-auto"
              >
                <Printer size={16} />
                <span>Print Countertop Standee</span>
              </Button>

              <Button
                variant="primary"
                onClick={() => navigate(ROUTES.VENDOR_DASHBOARD)}
                className="w-full sm:w-auto"
              >
                <span>Go to Vendor Dashboard</span>
                <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
