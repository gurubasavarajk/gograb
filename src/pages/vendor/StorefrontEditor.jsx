import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Store,
  Globe,
  Share2,
  Copy,
  Check,
  Eye,
  Smartphone,
  Monitor,
  MessageCircle,
  Truck,
  Clock,
  Save,
  QrCode,
  Download,
  ExternalLink,
  MapPin,
  Star,
  CheckCircle2,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import VendorSidebar from '@/components/layout/VendorSidebar'

export default function StorefrontEditor() {
  const { user, profile } = useAuth()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [previewMode, setPreviewMode] = useState('desktop') // 'desktop' | 'mobile'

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

  useEffect(() => {
    fetchVendorProfile()
  }, [user])

  async function fetchVendorProfile() {
    setLoading(true)
    try {
      if (supabase && user && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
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
        }
      } else {
        // Safe default state
        setVendorData({
          business_name: profile?.full_name || 'My Local Store',
          slug: 'my-local-store',
          about: 'Handcrafted items and regional goods delivered straight from our neighborhood shop.',
          banner_url: '',
          logo_url: '',
          address: 'Main Bazaar',
          city: 'Bengaluru',
          pincode: '560001',
          phone: '9876543210',
          contact_whatsapp: '9876543210',
          offers_delivery: true,
          delivery_radius_km: 10,
          min_delivery_order: 299,
          delivery_fee: 40,
          delivery_time_est: '30-45 mins',
          offers_pickup: true,
          pickup_prep_time: 'Ready in 20 mins',
          category_tags: ['Artisanal', 'Local'],
        })
      }
    } catch (err) {
      console.error('Failed to load vendor storefront:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveStorefront(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const formattedSlug = vendorData.slug.toLowerCase().replace(/[^a-z0-9_-]/g, '-')
      if (supabase && user && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        const { error } = await supabase
          .from('vendors')
          .update({
            slug: formattedSlug,
            about: vendorData.about,
            banner_url: vendorData.banner_url,
            logo_url: vendorData.logo_url,
            contact_whatsapp: vendorData.contact_whatsapp,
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
      toast.success('Storefront updated successfully!')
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
    toast.success('Live store URL copied!')
    setTimeout(() => setCopiedLink(false), 2000)
  }

  return (
    <div className="min-h-screen bg-[#F5F6F2] flex">
      <VendorSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#18241E]">
              Storefront Customizer
            </h1>
            <p className="text-xs text-[#5E6E65]">
              Customize your public online presence, delivery options, and store counter standee.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/shop/${vendorData.slug || 'my-shop'}`}
              target="_blank"
              className="btn-secondary py-2 px-4 text-xs rounded-full flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#254336]" />
              View Public Page
            </Link>
            <button
              onClick={handleSaveStorefront}
              disabled={saving}
              className="btn-primary py-2 px-6 text-xs rounded-full flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Share Banner */}
        <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8ECE7] text-[#254336] flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#5E6E65] font-medium">Your Public Storefront Link:</p>
              <p className="text-xs font-mono font-bold text-[#18241E] truncate max-w-md">
                {liveStoreUrl}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyUrl}
              className="btn-secondary py-1.5 px-3 text-xs rounded-lg flex items-center gap-1"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedLink ? 'Copied' : 'Copy'}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Visit my online store on GoGrab! ${liveStoreUrl}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary py-1.5 px-3 text-xs rounded-lg flex items-center gap-1 bg-[#25D366] text-white hover:bg-[#20ba59]"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Share on WhatsApp
            </a>
          </div>
        </div>

        {/* Two-Column Editor Layout: Form Left, Preview Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* ── Form Controls (7 cols) ── */}
          <div className="lg:col-span-6 space-y-6">
            <form onSubmit={handleSaveStorefront} className="space-y-6">
              {/* Basic Brand Identity */}
              <div className="bg-white border border-[#E2E5DF] rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-base font-bold font-serif text-[#18241E] flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#254336]" />
                  Online Identity & Custom Slug
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-[#18241E] mb-1">
                    Store URL Slug
                  </label>
                  <div className="flex items-center bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs">
                    <span className="text-[#5E6E65] select-none font-mono">gograb.in/shop/</span>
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
                      className="bg-transparent flex-1 text-[#18241E] font-bold font-mono outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18241E] mb-1">
                    About Your Shop / Story
                  </label>
                  <textarea
                    rows={3}
                    value={vendorData.about}
                    onChange={(e) => setVendorData({ ...vendorData, about: e.target.value })}
                    placeholder="Tell local customers about your heritage, craftsmanship, or specialty..."
                    className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl p-3 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#18241E] mb-1">
                      Store Logo / Avatar URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={vendorData.logo_url}
                      onChange={(e) => setVendorData({ ...vendorData, logo_url: e.target.value })}
                      className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#18241E] mb-1">
                      Hero Banner Image URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={vendorData.banner_url}
                      onChange={(e) => setVendorData({ ...vendorData, banner_url: e.target.value })}
                      className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery & In-Store Pickup Settings */}
              <div className="bg-white border border-[#E2E5DF] rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-base font-bold font-serif text-[#18241E] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#254336]" />
                  Delivery & In-Store Pickup Options
                </h2>

                <div className="space-y-3">
                  {/* Pickup toggle */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F6F2]">
                    <div>
                      <p className="text-xs font-semibold text-[#18241E]">Offer In-Store Pickup</p>
                      <p className="text-[11px] text-[#5E6E65]">
                        Allows buyers to order online and collect in your physical store today.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={vendorData.offers_pickup}
                      onChange={(e) =>
                        setVendorData({ ...vendorData, offers_pickup: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#254336]"
                    />
                  </div>

                  {vendorData.offers_pickup && (
                    <div>
                      <label className="block text-xs font-semibold text-[#18241E] mb-1">
                        Pickup Preparation Time
                      </label>
                      <input
                        type="text"
                        value={vendorData.pickup_prep_time}
                        onChange={(e) =>
                          setVendorData({ ...vendorData, pickup_prep_time: e.target.value })
                        }
                        placeholder="e.g. Ready in 30 mins"
                        className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                      />
                    </div>
                  )}

                  {/* Delivery toggle */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F6F2]">
                    <div>
                      <p className="text-xs font-semibold text-[#18241E]">Offer Local Delivery</p>
                      <p className="text-[11px] text-[#5E6E65]">
                        Deliver to customers within your local radius.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={vendorData.offers_delivery}
                      onChange={(e) =>
                        setVendorData({ ...vendorData, offers_delivery: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#254336]"
                    />
                  </div>

                  {vendorData.offers_delivery && (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#18241E] mb-1">
                          Delivery Radius (km)
                        </label>
                        <input
                          type="number"
                          value={vendorData.delivery_radius_km}
                          onChange={(e) =>
                            setVendorData({ ...vendorData, delivery_radius_km: e.target.value })
                          }
                          className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#18241E] mb-1">
                          Delivery Fee (₹)
                        </label>
                        <input
                          type="number"
                          value={vendorData.delivery_fee}
                          onChange={(e) =>
                            setVendorData({ ...vendorData, delivery_fee: e.target.value })
                          }
                          className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact & WhatsApp */}
              <div className="bg-white border border-[#E2E5DF] rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-base font-bold font-serif text-[#18241E] flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#254336]" />
                  Direct Customer Contact
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#18241E] mb-1">
                      WhatsApp Chat Number
                    </label>
                    <input
                      type="tel"
                      value={vendorData.contact_whatsapp}
                      onChange={(e) =>
                        setVendorData({ ...vendorData, contact_whatsapp: e.target.value })
                      }
                      placeholder="e.g. 9876543210"
                      className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#18241E] mb-1">
                      Store Phone Call Number
                    </label>
                    <input
                      type="tel"
                      value={vendorData.phone}
                      onChange={(e) => setVendorData({ ...vendorData, phone: e.target.value })}
                      placeholder="e.g. 9876543210"
                      className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3 py-2 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full btn-primary py-3 text-sm rounded-full flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Updating Storefront...' : 'Save & Publish Storefront'}
              </button>
            </form>

            {/* Store Counter QR Standee Download */}
            <div className="bg-white border border-[#E2E5DF] rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-bold font-serif text-[#18241E] flex items-center gap-2 mb-2">
                <QrCode className="w-4 h-4 text-[#254336]" />
                Store Counter QR Standee
              </h2>
              <p className="text-xs text-[#5E6E65] mb-4">
                Print this QR code to place on your shop's checkout counter. Walking footfall can scan and bookmark your digital catalog instantly.
              </p>

              <div className="p-4 bg-[#F5F6F2] rounded-xl flex items-center gap-4">
                <div className="bg-white p-2.5 rounded-lg border border-[#E2E5DF]">
                  <QRCodeSVG value={liveStoreUrl} size={90} level="M" />
                </div>
                <div className="text-xs space-y-1.5">
                  <p className="font-bold text-[#18241E]">{vendorData.business_name}</p>
                  <p className="text-[#5E6E65]">Scan to shop catalog & order for same-day pickup.</p>
                  <button
                    onClick={() => window.print()}
                    className="btn-secondary py-1 px-3 text-xs rounded-lg inline-flex items-center gap-1 mt-1"
                  >
                    <Download className="w-3 h-3" /> Print Standee
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ── Live Interactive Preview (6 cols) ── */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#18241E] flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-[#254336]" />
                  Live Preview
                </span>
                <span className="text-[11px] text-[#5E6E65] bg-[#E8ECE7] px-2 py-0.5 rounded-full">
                  Updates in real time
                </span>
              </div>

              <div className="flex items-center bg-white border border-[#E2E5DF] rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`p-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    previewMode === 'desktop'
                      ? 'bg-[#254336] text-white'
                      : 'text-[#5E6E65] hover:text-[#18241E]'
                  }`}
                  title="Desktop Preview"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`p-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    previewMode === 'mobile'
                      ? 'bg-[#254336] text-white'
                      : 'text-[#5E6E65] hover:text-[#18241E]'
                  }`}
                  title="Mobile Preview"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Container */}
            <div
              className={`bg-white border-2 border-[#E2E5DF] rounded-3xl overflow-hidden shadow-lg transition-all mx-auto ${
                previewMode === 'mobile' ? 'max-w-[340px]' : 'w-full'
              }`}
            >
              {/* Mock Browser Header */}
              <div className="bg-[#E8ECE7] px-4 py-2 border-b border-[#E2E5DF] flex items-center gap-2 text-[10px] text-[#5E6E65]">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-400" />
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                </div>
                <div className="bg-white px-2 py-0.5 rounded-md flex-1 text-center truncate font-mono">
                  gograb.in/shop/{vendorData.slug || 'my-shop'}
                </div>
              </div>

              {/* Preview Body */}
              <div className="p-4 space-y-4 bg-[#F5F6F2]">
                {/* Banner */}
                <div className="h-28 w-full rounded-2xl bg-[#254336] overflow-hidden relative">
                  {vendorData.banner_url ? (
                    <img
                      src={vendorData.banner_url}
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/30 text-xs font-serif">
                      Store Banner Preview
                    </div>
                  )}
                </div>

                {/* Profile Card */}
                <div className="bg-white p-4 rounded-2xl border border-[#E2E5DF] -mt-10 relative z-10 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-[#254336] text-white font-serif font-bold text-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {vendorData.logo_url ? (
                        <img src={vendorData.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        vendorData.business_name?.[0]?.toUpperCase() || 'S'
                      )}
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-sm text-[#18241E] flex items-center gap-1">
                        {vendorData.business_name || 'My Local Store'}
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#254336]" />
                      </h3>
                      <p className="text-[10px] text-[#5E6E65] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#254336]" />
                        {vendorData.city || 'Bengaluru'} · Open Today
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#5E6E65] line-clamp-2">
                    {vendorData.about || 'Specializing in authentic handcrafted creations.'}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {vendorData.offers_pickup && (
                      <span className="text-[9px] font-semibold bg-[#DDE5DE] text-[#254336] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Store className="w-2.5 h-2.5" /> Pickup Available Today
                      </span>
                    )}
                    {vendorData.offers_delivery && (
                      <span className="text-[9px] font-semibold bg-[#F5F6F2] text-[#5E6E65] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Truck className="w-2.5 h-2.5" /> Delivers ({vendorData.delivery_radius_km}km)
                      </span>
                    )}
                  </div>

                  {/* Contact Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E2E5DF]">
                    <div className="bg-[#E8F5E9] text-[#254336] text-[10px] font-semibold py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1">
                      <MessageCircle className="w-3 h-3 text-[#25D366]" /> WhatsApp
                    </div>
                    <div className="bg-[#254336] text-white text-[10px] font-semibold py-1.5 px-2 rounded-lg text-center">
                      Follow Shop
                    </div>
                  </div>
                </div>

                {/* Scorecard Strip */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white p-2 rounded-xl text-center border border-[#E2E5DF]">
                    <p className="text-[11px] font-bold text-[#E5A852]">★ 4.8</p>
                    <p className="text-[9px] text-[#5E6E65]">Rating</p>
                  </div>
                  <div className="bg-white p-2 rounded-xl text-center border border-[#E2E5DF]">
                    <p className="text-[11px] font-bold text-[#254336]">99%</p>
                    <p className="text-[9px] text-[#5E6E65]">Fulfillment</p>
                  </div>
                  <div className="bg-white p-2 rounded-xl text-center border border-[#E2E5DF]">
                    <p className="text-[11px] font-bold text-[#254336]">&lt; 15m</p>
                    <p className="text-[9px] text-[#5E6E65]">Response</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
