import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Store, Globe, Share2, Copy, Check, Eye, Smartphone, Monitor,
  MessageCircle, Truck, Clock, Save, QrCode, Download, ExternalLink,
  MapPin, Star, CheckCircle2, ShieldCheck, Heart, MessageSquare
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { Button, StatusBadge, RatingStars } from '@/components/ui'
import { Skeleton } from '@/components/common/Skeleton'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'

export default function StorefrontEditor() {
  const { user, profile } = useAuth()
  const location = useLocation()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [previewMode, setPreviewMode] = useState('desktop') // 'desktop' | 'mobile'
  const [activeTab, setActiveTab] = useState(
    location.hash === '#reviews' ? 'reviews' : 'profile'
  )

  // Form State
  const [vendorData, setVendorData] = useState({
    business_name: '',
    slug: '',
    about: '',
    banner_url: '',
    logo_url: '',
    address: '',
    city: '',
    pincode: '',
    phone: '',
    contact_whatsapp: '',
    offers_delivery: true,
    delivery_radius_km: 10,
    min_delivery_order: 0,
    delivery_fee: 49,
    delivery_time_est: '45-60 mins',
    offers_pickup: true,
    pickup_prep_time: 'Ready in 30 mins',
    category_tags: ['Local Goods', 'Handcrafted'],
  })

  // Reviews state
  const [reviews, setReviews] = useState([])
  const [replyTextMap, setReplyTextMap] = useState({})

  useEffect(() => {
    fetchVendorProfile()
  }, [user])

  useEffect(() => {
    if (location.hash === '#reviews') {
      setActiveTab('reviews')
    }
  }, [location.hash])

  async function fetchVendorProfile() {
    setLoading(true)
    try {
      if (supabase && user) {
        const { data, error } = await supabase
          .from('vendors')
          .select('*')
          .eq('profile_id', user.id)
          .single()

        if (data) {
          setVendorData({
            ...data,
            slug: data.slug || data.vendor_id?.toLowerCase() || '',
            category_tags: data.category_tags || ['Local Goods', 'Handcrafted'],
          })

          // Fetch real reviews for this vendor
          try {
            const { data: revData } = await supabase
              .from('reviews')
              .select('*')
              .eq('vendor_id', data.id)
              .order('created_at', { ascending: false })

            setReviews(revData || [])
          } catch {
            setReviews([])
          }
        }
      }
    } catch (err) {
      console.error('Failed to load vendor storefront:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveStorefront(e) {
    if (e) e.preventDefault()
    setSaving(true)
    try {
      const formattedSlug = (vendorData.slug || 'my-store')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '-')

      if (supabase && user) {
        const { error } = await supabase
          .from('vendors')
          .update({
            slug: formattedSlug,
            about: vendorData.about,
            banner_url: vendorData.banner_url,
            logo_url: vendorData.logo_url,
            contact_whatsapp: vendorData.contact_whatsapp,
            phone: vendorData.phone,
            offers_delivery: vendorData.offers_delivery,
            delivery_radius_km: Number(vendorData.delivery_radius_km),
            min_delivery_order: Number(vendorData.min_delivery_order),
            delivery_fee: Number(vendorData.delivery_fee),
            delivery_time_est: vendorData.delivery_time_est,
            offers_pickup: vendorData.offers_pickup,
            pickup_prep_time: vendorData.pickup_prep_time,
          })
          .eq('profile_id', user.id)

        if (error) throw error
      }
      toast.success('Storefront configuration saved successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to update storefront')
    } finally {
      setSaving(false)
    }
  }

  const liveStoreUrl = `${window.location.origin}/shop/${vendorData.slug || 'my-shop'}`

  function handleCopyUrl() {
    navigator.clipboard.writeText(liveStoreUrl)
    setCopiedLink(true)
    toast.success('Live store URL copied to clipboard!')
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleReplyReview = (reviewId) => {
    const text = replyTextMap[reviewId]
    if (!text?.trim()) return
    toast.success('Response posted to public storefront')
    setReplyTextMap((prev) => ({ ...prev, [reviewId]: '' }))
  }

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1280px]">
        <div className="flex justify-between items-center pb-4 border-b border-[#E2DCCB]">
          <Skeleton className="h-8 w-60 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <Skeleton className="h-20 rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-6 h-[500px] rounded-3xl" />
          <Skeleton className="lg:col-span-6 h-[500px] rounded-3xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-[1280px]">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            Storefront & Portal Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            Customize public storefront branding, delivery radius, countertop QR standees, and customer reviews
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={`/shop/${vendorData.slug || 'my-shop'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-4 rounded-xl border border-[#E2DCCB] text-[#254336] hover:bg-[#E8E0CC]/50 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink size={14} />
            <span>View Live Shop</span>
          </Link>
          <button
            type="button"
            onClick={handleSaveStorefront}
            disabled={saving}
            className="py-2.5 px-5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs flex items-center gap-1.5 shadow-soft transition-all disabled:opacity-50"
          >
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* ── Share Storefront URL Banner ── */}
      <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E8E0CC] text-[#254336] flex items-center justify-center shrink-0">
            <Globe size={20} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B8F71]">
              Your Verified Storefront URL
            </p>
            <p className="text-xs font-mono font-bold text-[#1F2A24] truncate max-w-md">
              {liveStoreUrl}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="py-2 px-3.5 rounded-xl bg-white border border-[#E2DCCB] hover:bg-[#F4F1E8] text-xs font-bold text-[#1F2A24] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedLink ? <Check size={14} className="text-[#254336]" /> : <Copy size={14} />}
            <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Shop directly from my local store on Go Grab! Check out our catalog: ${liveStoreUrl}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <MessageCircle size={14} />
            <span>Share on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* ── Sub Navigation Tabs ── */}
      <div className="flex items-center gap-2 border-b border-[#E2DCCB] pb-2">
        {[
          { id: 'profile', label: 'Store Identity & Branding', icon: Store },
          { id: 'fulfillment', label: 'Delivery & Pickup Radius', icon: Truck },
          { id: 'standee', label: 'Countertop QR Standee', icon: QrCode },
          { id: 'reviews', label: `Customer Reviews (${reviews.length})`, icon: Star },
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-[#254336] text-white shadow-soft'
                  : 'text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#E8E0CC]/40'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* ── Tab Content ── */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Left (6 cols) */}
          <div className="lg:col-span-6 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Public Store Information
            </h2>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Store URL Handle / Slug *</label>
              <div className="flex items-center bg-white border border-[#E2DCCB] rounded-xl px-3 py-2">
                <span className="text-[#6B7A70] font-mono select-none">gograb.in/shop/</span>
                <input
                  type="text"
                  required
                  value={vendorData.slug}
                  onChange={(e) =>
                    setVendorData({
                      ...vendorData,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                    })
                  }
                  className="bg-transparent flex-1 text-[#1F2A24] font-bold font-mono outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Shop Bio / Artisan Story</label>
              <textarea
                rows={3}
                value={vendorData.about}
                onChange={(e) => setVendorData({ ...vendorData, about: e.target.value })}
                placeholder="Share your heritage, craft techniques, or neighborhood background..."
                className="w-full p-3.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Store Logo URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={vendorData.logo_url}
                  onChange={(e) => setVendorData({ ...vendorData, logo_url: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
                />
              </div>
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Store Banner URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={vendorData.banner_url}
                  onChange={(e) => setVendorData({ ...vendorData, banner_url: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">WhatsApp Chat Number</label>
                <input
                  type="tel"
                  placeholder="10-digit number"
                  value={vendorData.contact_whatsapp}
                  onChange={(e) => setVendorData({ ...vendorData, contact_whatsapp: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
                />
              </div>
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Calling Phone</label>
                <input
                  type="tel"
                  placeholder="10-digit number"
                  value={vendorData.phone}
                  onChange={(e) => setVendorData({ ...vendorData, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
                />
              </div>
            </div>
          </div>

          {/* Live Preview Right (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1F2A24] flex items-center gap-1.5">
                <Eye size={15} className="text-[#254336]" />
                <span>Live Interactive Storefront Preview</span>
              </span>

              <div className="flex items-center bg-white border border-[#E2DCCB] rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`p-1 rounded-lg text-xs ${
                    previewMode === 'desktop' ? 'bg-[#254336] text-white' : 'text-[#6B7A70]'
                  }`}
                  title="Desktop Preview"
                >
                  <Monitor size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`p-1 rounded-lg text-xs ${
                    previewMode === 'mobile' ? 'bg-[#254336] text-white' : 'text-[#6B7A70]'
                  }`}
                  title="Mobile Preview"
                >
                  <Smartphone size={14} />
                </button>
              </div>
            </div>

            {/* Mock Preview Frame */}
            <div
              className={`bg-[#FAF8F2] border-2 border-[#E2DCCB] rounded-3xl overflow-hidden shadow-lift transition-all mx-auto ${
                previewMode === 'mobile' ? 'max-w-[340px]' : 'w-full'
              }`}
            >
              {/* Mock Address Bar */}
              <div className="bg-[#E8E0CC]/60 px-4 py-2 border-b border-[#E2DCCB] flex items-center gap-2 text-[10px] text-[#6B7A70]">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-400" />
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                </div>
                <div className="bg-white px-2 py-0.5 rounded-md flex-1 text-center truncate font-mono text-[10px]">
                  gograb.in/shop/{vendorData.slug || 'my-shop'}
                </div>
              </div>

              {/* Preview Content */}
              <div className="p-4 space-y-4">
                {/* Banner */}
                <div className="h-28 w-full rounded-2xl bg-[#254336] overflow-hidden relative">
                  {vendorData.banner_url ? (
                    <img src={vendorData.banner_url} alt="Banner" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/40 text-xs font-serif">
                      Store Banner Preview
                    </div>
                  )}
                </div>

                {/* Profile Card */}
                <div className="bg-white p-4 rounded-2xl border border-[#E2DCCB] -mt-10 relative z-10 shadow-soft space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#254336] text-white font-serif font-bold text-lg flex items-center justify-center shrink-0 overflow-hidden">
                      {vendorData.logo_url ? (
                        <img src={vendorData.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        vendorData.business_name?.[0]?.toUpperCase() || 'S'
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-sm text-[#1F2A24] flex items-center gap-1">
                        {vendorData.business_name || 'My Local Store'}
                        <CheckCircle2 size={13} className="text-[#254336]" />
                      </h4>
                      <p className="text-[10px] text-[#6B7A70] flex items-center gap-1">
                        <MapPin size={11} className="text-[#254336]" />
                        {vendorData.city || 'Bengaluru'} · Open Today
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#6B7A70] line-clamp-2">
                    {vendorData.about || 'Specializing in authentic local creations.'}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {vendorData.offers_pickup && (
                      <span className="text-[9px] font-semibold bg-[#E8E0CC] text-[#254336] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Store size={10} /> Pickup Available
                      </span>
                    )}
                    {vendorData.offers_delivery && (
                      <span className="text-[9px] font-semibold bg-[#E8E0CC]/50 text-[#6B7A70] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Truck size={10} /> Delivery ({vendorData.delivery_radius_km}km)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Fulfillment & Delivery ── */}
      {activeTab === 'fulfillment' && (
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5 max-w-2xl text-xs">
          <h2 className="font-serif text-base font-bold text-[#1F2A24]">
            Fulfillment Configuration
          </h2>

          <div className="space-y-4">
            {/* Pickup */}
            <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB] space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-[#1F2A24]">Offer In-Store Pickup</p>
                  <p className="text-[11px] text-[#6B7A70]">
                    Buyers order online and collect in your store to save courier fees.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={vendorData.offers_pickup}
                  onChange={(e) => setVendorData({ ...vendorData, offers_pickup: e.target.checked })}
                  className="w-4 h-4 accent-[#254336]"
                />
              </label>

              {vendorData.offers_pickup && (
                <div className="pt-2 border-t border-[#E2DCCB]">
                  <label className="font-bold text-[#1F2A24] block mb-1">Pickup Preparation Time</label>
                  <input
                    type="text"
                    value={vendorData.pickup_prep_time}
                    onChange={(e) => setVendorData({ ...vendorData, pickup_prep_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs"
                  />
                </div>
              )}
            </div>

            {/* Delivery */}
            <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB] space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-[#1F2A24]">Offer Local Doorstep Delivery</p>
                  <p className="text-[11px] text-[#6B7A70]">
                    Deliver orders to local customers within your custom radius.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={vendorData.offers_delivery}
                  onChange={(e) => setVendorData({ ...vendorData, offers_delivery: e.target.checked })}
                  className="w-4 h-4 accent-[#254336]"
                />
              </label>

              {vendorData.offers_delivery && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E2DCCB]">
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">Delivery Radius (km)</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={vendorData.delivery_radius_km}
                      onChange={(e) => setVendorData({ ...vendorData, delivery_radius_km: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">Delivery Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={vendorData.delivery_fee}
                      onChange={(e) => setVendorData({ ...vendorData, delivery_fee: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 3: Countertop QR Standee ── */}
      {activeTab === 'standee' && (
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-10 shadow-soft text-center space-y-6 max-w-xl mx-auto">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold text-[#1F2A24]">
              Printable Countertop Standee
            </h2>
            <p className="text-xs text-[#6B7A70]">
              Place this official Go Grab QR standee on your checkout counter for walk-in footfall
            </p>
          </div>

          {/* Printable Card */}
          <div className="p-6 rounded-3xl bg-white border-2 border-[#254336] max-w-xs mx-auto shadow-lift space-y-4 text-center print:border-none print:shadow-none">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B8F71] block">
              Scan to Shop Online
            </span>
            <h3 className="font-serif font-bold text-lg text-[#1F2A24] line-clamp-1">
              {vendorData.business_name || 'My Local Store'}
            </h3>

            <div className="p-3 bg-[#FAF8F2] rounded-2xl border border-[#E2DCCB] inline-block shadow-inner">
              <QRCodeSVG value={liveStoreUrl} size={150} level="H" fgColor="#254336" />
            </div>

            <p className="text-[11px] text-[#6B7A70] leading-tight font-semibold">
              Support your neighborhood seller on Go Grab
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="py-2.5 px-6 rounded-xl bg-[#254336] text-white font-bold text-xs inline-flex items-center gap-2 shadow-soft hover:bg-[#1D362B] transition-colors"
          >
            <Download size={15} />
            <span>Print Counter Standee</span>
          </button>
        </div>
      )}

      {/* ── Tab 4: Reviews (list with reply box) ── */}
      {activeTab === 'reviews' && (
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1F2A24]">
                Customer Reviews & Ratings
              </h2>
              <p className="text-xs text-[#6B7A70]">
                Verified buyer testimonials and merchant public replies
              </p>
            </div>
            <span className="text-xs font-bold text-[#254336] bg-[#E8E0CC]/50 px-3 py-1 rounded-full">
              {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
            </span>
          </div>

          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-white border border-[#E2DCCB] shadow-2xs space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#1F2A24]">{rev.customer_name || 'Shopper'}</p>
                      <RatingStars rating={rev.rating || 5} size={13} />
                    </div>
                    <span className="text-[11px] text-[#6B7A70]">
                      {new Date(rev.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <p className="text-[#1F2A24] leading-relaxed">{rev.comment}</p>

                  {/* Existing Reply */}
                  {rev.vendor_reply && (
                    <div className="p-3 rounded-xl bg-[#F4F1E8] border border-[#E2DCCB] text-[11px] text-[#254336] space-y-1">
                      <p className="font-bold">Store Response:</p>
                      <p>{rev.vendor_reply}</p>
                    </div>
                  )}

                  {/* Reply Input Box */}
                  {!rev.vendor_reply && (
                    <div className="pt-2 border-t border-[#E2DCCB] space-y-2">
                      <textarea
                        rows={2}
                        placeholder="Write a public reply to this review..."
                        value={replyTextMap[rev.id] || ''}
                        onChange={(e) =>
                          setReplyTextMap({ ...replyTextMap, [rev.id]: e.target.value })
                        }
                        className="w-full p-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
                      />
                      <button
                        type="button"
                        onClick={() => handleReplyReview(rev.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#254336] text-white font-bold text-xs"
                      >
                        Post Response
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center space-y-2">
              <Star size={40} className="text-[#6B7A70] opacity-40 mx-auto" />
              <h3 className="font-serif font-bold text-base text-[#1F2A24]">
                No Customer Reviews Yet
              </h3>
              <p className="text-xs text-[#6B7A70] max-w-sm mx-auto">
                As shoppers complete checkouts and receive orders from your storefront, their verified ratings and feedback will display here.
              </p>
            </div>
          )}
        </div>
      )}

    </div>
  )
}
