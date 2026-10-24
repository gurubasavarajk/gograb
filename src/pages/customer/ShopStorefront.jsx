import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MapPin,
  Phone,
  MessageCircle,
  Share2,
  Navigation,
  Clock,
  CheckCircle2,
  Heart,
  Search,
  Truck,
  Store,
  Star,
  Award,
  Calendar,
  Send,
  X,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Globe,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import ProductCard from '@/components/common/ProductCard'
import { Skeleton } from '@/components/common/Skeleton'

function FacebookIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  )
}
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'

export default function ShopStorefront() {
  const { slug } = useParams()
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [vendor, setVendor] = useState(null)
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isFollowing, setIsFollowing] = useState(false)
  const [followerCount, setFollowerCount] = useState(0)

  // Modals
  const [showShareModal, setShowShareModal] = useState(false)
  const [showInquiryModal, setShowInquiryModal] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  // Inquiry form
  const [inquiryName, setInquiryName] = useState('')
  const [inquiryPhone, setInquiryPhone] = useState('')
  const [inquiryMessage, setInquiryMessage] = useState('')
  const [sendingInquiry, setSendingInquiry] = useState(false)

  const shopUrl = window.location.href

  useEffect(() => {
    fetchShopData()
  }, [slug])

  async function fetchShopData() {
    setLoading(true)
    try {
      if (!supabase || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        // Safe empty zero-row state when no live connection
        setVendor(null)
        setProducts([])
        setLoading(false)
        return
      }

      // Query vendor by custom slug or fallback to vendor_id
      const { data: vendorData, error: vErr } = await supabase
        .from('vendors')
        .select('*')
        .or(`slug.eq.${slug},vendor_id.eq.${slug},id.eq.${slug}`)
        .single()

      if (vErr || !vendorData) {
        setVendor(null)
      } else {
        setVendor(vendorData)

        // Fetch vendor products
        const { data: prodData } = await supabase
          .from('products')
          .select('*')
          .eq('vendor_id', vendorData.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false })

        setProducts(prodData || [])
        setFilteredProducts(prodData || [])

        // Fetch follow count
        const { count } = await supabase
          .from('shop_follows')
          .select('*', { count: 'exact', head: true })
          .eq('vendor_id', vendorData.id)

        setFollowerCount(count || 0)

        // Check if current user is following
        if (user) {
          const { data: followData } = await supabase
            .from('shop_follows')
            .select('*')
            .eq('vendor_id', vendorData.id)
            .eq('customer_id', user.id)
            .single()

          setIsFollowing(!!followData)
        }
      }
    } catch (err) {
      console.error('Failed to load shop storefront:', err)
      setVendor(null)
    } finally {
      setLoading(false)
    }
  }

  // Filter products by search and category
  useEffect(() => {
    let list = [...products]
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category?.toLowerCase() === selectedCategory.toLowerCase())
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter((p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
    }
    setFilteredProducts(list)
  }, [searchQuery, selectedCategory, products])

  async function handleToggleFollow() {
    if (!user) {
      toast('Please sign in to follow this shop', { icon: '🔒' })
      return
    }
    if (!vendor) return

    try {
      if (isFollowing) {
        await supabase
          .from('shop_follows')
          .delete()
          .eq('vendor_id', vendor.id)
          .eq('customer_id', user.id)

        setIsFollowing(false)
        setFollowerCount((prev) => Math.max(0, prev - 1))
        toast.success(`Unfollowed ${vendor.business_name}`)
      } else {
        await supabase
          .from('shop_follows')
          .insert({ vendor_id: vendor.id, customer_id: user.id })

        setIsFollowing(true)
        setFollowerCount((prev) => prev + 1)
        toast.success(`Following ${vendor.business_name}! You'll receive updates on new products.`)
      }
    } catch (err) {
      toast.error('Failed to update follow status')
    }
  }

  async function handleSendInquiry(e) {
    e.preventDefault()
    if (!inquiryName.trim() || !inquiryPhone.trim() || !inquiryMessage.trim()) {
      toast.error('Please fill in your name, phone number, and message.')
      return
    }
    setSendingInquiry(true)
    try {
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase.from('inquiries').insert({
          vendor_id: vendor.id,
          customer_id: user?.id || null,
          customer_name: inquiryName.trim(),
          customer_phone: inquiryPhone.trim(),
          message: inquiryMessage.trim(),
        })
      }
      toast.success('Inquiry sent! The shopkeeper will contact you shortly.')
      setShowInquiryModal(false)
      setInquiryMessage('')
    } catch (err) {
      toast.error('Failed to submit inquiry')
    } finally {
      setSendingInquiry(false)
    }
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(shopUrl)
    setCopiedLink(true)
    toast.success('Shop link copied to clipboard!')
    setTimeout(() => setCopiedLink(false), 2500)
  }

  const categories = ['all', ...new Set(products.map((p) => p.category).filter(Boolean))]

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F6F2] py-8">
        <div className="max-w-6xl mx-auto px-4">
          <Skeleton className="h-64 w-full rounded-2xl mb-8" />
          <div className="flex gap-6 items-center mb-8">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-[#F5F6F2] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E2E5DF] rounded-3xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-[#F5F6F2] text-[#254336] rounded-full flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold font-serif text-[#18241E] mb-2">Shop Storefront Not Found</h2>
          <p className="text-[#5E6E65] text-sm mb-6">
            The local shop you are looking for ({slug}) has not set up their public storefront yet or the link is incorrect.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to={ROUTES.LOCAL_SHOPS}
              className="btn-primary py-3 px-6 text-sm flex items-center justify-center gap-2"
            >
              Browse Nearby Local Shops
            </Link>
            <Link to={ROUTES.CUSTOMER_HOME} className="text-sm font-semibold text-[#254336] hover:underline">
              Back to Marketplace Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const whatsappPrefill = encodeURIComponent(
    `Hello ${vendor.business_name}! I found your store on GoGrab (${shopUrl}) and would like to inquire about your products.`
  )
  const whatsappUrl = `https://wa.me/${(vendor.contact_whatsapp || vendor.phone || '').replace(/[^0-9]/g, '')}?text=${whatsappPrefill}`

  return (
    <div className="min-h-screen bg-[#F5F6F2]">
      {/* ── 1. Hero Banner ──────────────────────────────────────────────── */}
      <div className="relative h-64 md:h-80 w-full bg-[#254336] overflow-hidden">
        {vendor.banner_url ? (
          <img
            src={vendor.banner_url}
            alt={vendor.business_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-[#1B3127] via-[#254336] to-[#3B6350] flex items-center justify-center text-white/20">
            <Store className="w-32 h-32 opacity-20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      </div>

      {/* ── 2. Shop Header Info Card ────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 -mt-20 relative z-10 mb-8">
        <div className="bg-white border border-[#E2E5DF] rounded-3xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row gap-6 md:items-start justify-between">
            {/* Left: Avatar & Info */}
            <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start text-center sm:text-left">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl border-4 border-white shadow-md bg-[#F5F6F2] overflow-hidden flex-shrink-0 flex items-center justify-center text-[#254336] text-3xl font-bold font-serif">
                {vendor.logo_url ? (
                  <img src={vendor.logo_url} alt={vendor.business_name} className="w-full h-full object-cover" />
                ) : (
                  vendor.business_name?.[0]?.toUpperCase() || 'S'
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
                  <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#18241E]">
                    {vendor.business_name}
                  </h1>
                  {vendor.is_verified && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#254336] border border-[#C8E6C9]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified Local Maker
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#5E6E65] font-mono tracking-wider mb-2">
                  ID: {vendor.vendor_id}
                </p>

                <p className="text-sm text-[#5E6E65] max-w-xl mb-3">
                  {vendor.about || 'Specializing in authentic, handcrafted and regional creations straight from neighborhood artisans.'}
                </p>

                {/* Tags & Location */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-[#5E6E65]">
                  <span className="flex items-center gap-1 font-medium text-[#18241E]">
                    <MapPin className="w-3.5 h-3.5 text-[#254336]" />
                    {vendor.address ? `${vendor.address}, ${vendor.city || ''}` : 'Local Shop'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#6B8F71]" />
                    Open Today · 9:00 AM - 8:00 PM
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-[#E5A852]">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    4.8 (98 reviews)
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap gap-2.5 justify-center">
              <button
                onClick={handleToggleFollow}
                className={`btn py-2.5 px-5 text-sm rounded-full transition-all flex items-center gap-2 ${
                  isFollowing
                    ? 'bg-[#E8ECE7] text-[#254336] border border-[#CBD8CD]'
                    : 'bg-[#254336] text-white hover:bg-[#1B3127]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFollowing ? 'fill-current text-[#254336]' : ''}`} />
                {isFollowing ? 'Following' : 'Follow Shop'}
                <span className="text-xs opacity-75">({followerCount})</span>
              </button>

              <button
                onClick={() => setShowShareModal(true)}
                className="btn-secondary py-2.5 px-4 text-sm rounded-full flex items-center gap-1.5 hover:bg-[#F5F6F2]"
                title="Share Storefront"
              >
                <Share2 className="w-4 h-4 text-[#254336]" />
                <span className="hidden sm:inline">Share</span>
              </button>

              <button
                onClick={() => setShowInquiryModal(true)}
                className="btn-secondary py-2.5 px-4 text-sm rounded-full flex items-center gap-1.5 hover:bg-[#F5F6F2]"
                title="Send Inquiry"
              >
                <Send className="w-4 h-4 text-[#254336]" />
                <span className="hidden sm:inline">Inquire</span>
              </button>
            </div>
          </div>

          {/* Quick Communication & Delivery Badges Bar */}
          <div className="mt-6 pt-6 border-t border-[#E2E5DF] flex flex-wrap gap-4 items-center justify-between text-xs">
            <div className="flex flex-wrap gap-2.5 items-center">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E8F5E9] text-[#254336] font-semibold border border-[#C8E6C9] hover:bg-[#C8E6C9] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" /> Chat on WhatsApp
              </a>

              {vendor.phone && (
                <a
                  href={`tel:${vendor.phone}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#18241E] font-medium border border-[#E2E5DF] hover:bg-[#F5F6F2] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#254336]" /> Call Store
                </a>
              )}

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${vendor.business_name} ${vendor.address || ''} ${vendor.city || ''}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#18241E] font-medium border border-[#E2E5DF] hover:bg-[#F5F6F2] transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-[#254336]" /> Get Directions
              </a>
            </div>

            <div className="flex flex-wrap gap-3 items-center text-[#5E6E65]">
              {vendor.offers_pickup && (
                <span className="inline-flex items-center gap-1 text-[#254336] font-semibold bg-[#DDE5DE] px-3 py-1 rounded-full">
                  <Store className="w-3.5 h-3.5" /> In-Store Pickup Available Today
                </span>
              )}
              {vendor.offers_delivery && (
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#6B8F71]" />
                  Delivery within {vendor.delivery_radius_km || 10} km
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. Seller Scorecard ─────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-[#E5A852] font-bold text-lg mb-0.5">
              <Star className="w-4 h-4 fill-current" /> 4.8 / 5.0
            </div>
            <p className="text-xs text-[#5E6E65]">Seller Rating</p>
          </div>

          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 text-center">
            <div className="text-[#254336] font-bold text-lg mb-0.5">99.2%</div>
            <p className="text-xs text-[#5E6E65]">Fulfillment Rate</p>
          </div>

          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 text-center">
            <div className="text-[#254336] font-bold text-lg mb-0.5">&lt; 15 mins</div>
            <p className="text-xs text-[#5E6E65]">Average Response</p>
          </div>

          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-[#254336] font-bold text-lg mb-0.5">
              <Award className="w-4 h-4" /> 2+ Years
            </div>
            <p className="text-xs text-[#5E6E65]">Serving the Community</p>
          </div>
        </div>
      </div>

      {/* ── 4. Product Catalog Section ───────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        <div className="bg-white border border-[#E2E5DF] rounded-3xl p-6 md:p-8 shadow-sm">
          {/* Section Title & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#18241E]">
                Shop Catalog ({filteredProducts.length})
              </h2>
              <p className="text-xs text-[#5E6E65]">
                Browse all products available directly from {vendor.business_name}
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Search this shop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-full py-2 pl-9 pr-4 text-xs text-[#18241E] focus:outline-none focus:border-[#254336]"
              />
              <Search className="w-4 h-4 text-[#5E6E65] absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Category Tabs */}
          {categories.length > 2 && (
            <div className="flex flex-wrap gap-2 mb-6 border-b border-[#E2E5DF] pb-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-4 py-1.5 rounded-full capitalize font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#254336] text-white shadow-sm'
                      : 'bg-[#F5F6F2] text-[#5E6E65] hover:text-[#18241E]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Clean Empty State */
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-[#F5F6F2] text-[#5E6E65] rounded-full flex items-center justify-center mx-auto mb-4">
                <Store className="w-8 h-8 opacity-40" />
              </div>
              <h3 className="text-xl font-bold font-serif text-[#18241E] mb-2">
                This shop has not added products yet
              </h3>
              <p className="text-sm text-[#5E6E65] max-w-md mx-auto mb-6">
                {vendor.business_name} is currently updating their online catalog. Check back soon or message the shopkeeper directly.
              </p>
              <div className="flex justify-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary py-2.5 px-6 text-xs flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" /> Chat on WhatsApp
                </a>
                <Link
                  to={ROUTES.LOCAL_SHOPS}
                  className="btn-secondary py-2.5 px-6 text-xs"
                >
                  Explore Other Shops
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── 5. Share Storefront Modal ────────────────────────────────────── */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E5DF] rounded-3xl max-w-sm w-full p-6 relative shadow-xl">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 text-[#5E6E65] hover:text-[#18241E]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold font-serif text-[#18241E] mb-1">
              Share {vendor.business_name}
            </h3>
            <p className="text-xs text-[#5E6E65] mb-4">
              Help local customers discover this neighborhood shop!
            </p>

            {/* QR Code Standee Preview */}
            <div className="bg-[#F5F6F2] p-4 rounded-2xl flex flex-col items-center justify-center mb-4">
              <QRCodeSVG value={shopUrl} size={140} level="M" />
              <p className="text-[10px] text-[#5E6E65] mt-2 font-mono">Scan to visit storefront</p>
            </div>

            {/* Share Buttons */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Check out ${vendor.business_name} on GoGrab! ${shopUrl}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#E2E5DF] hover:bg-[#E8F5E9] text-xs font-medium text-[#18241E]"
              >
                <MessageCircle className="w-5 h-5 text-[#25D366] mb-1" />
                WhatsApp
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shopUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#E2E5DF] hover:bg-[#EFF6FF] text-xs font-medium text-[#18241E]"
              >
                <FacebookIcon className="w-5 h-5 text-[#1877F2] mb-1" />
                Facebook
              </a>

              <button
                onClick={handleCopyLink}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#E2E5DF] hover:bg-[#F5F6F2] text-xs font-medium text-[#18241E]"
              >
                {copiedLink ? <Check className="w-5 h-5 text-green-600 mb-1" /> : <Copy className="w-5 h-5 text-[#254336] mb-1" />}
                {copiedLink ? 'Copied!' : 'Copy Link'}
              </button>
            </div>

            {/* Link Copy Field */}
            <div className="flex items-center gap-2 bg-[#F5F6F2] rounded-xl p-2 border border-[#E2E5DF]">
              <input
                type="text"
                readOnly
                value={shopUrl}
                className="bg-transparent text-xs text-[#5E6E65] flex-1 outline-none truncate"
              />
              <button
                onClick={handleCopyLink}
                className="text-xs font-bold text-[#254336] hover:underline px-2"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 6. In-App Inquiry Modal ─────────────────────────────────────── */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E5DF] rounded-3xl max-w-md w-full p-6 relative shadow-xl">
            <button
              onClick={() => setShowInquiryModal(false)}
              className="absolute top-4 right-4 text-[#5E6E65] hover:text-[#18241E]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-[#18241E] mb-1">
              Send Message to {vendor.business_name}
            </h3>
            <p className="text-xs text-[#5E6E65] mb-4">
              Have a question about custom orders, product availability, or bulk purchases? Ask the shopkeeper directly.
            </p>

            <form onSubmit={handleSendInquiry} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#18241E] mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3.5 py-2.5 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18241E] mb-1">Mobile / WhatsApp Number</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl px-3.5 py-2.5 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18241E] mb-1">Your Inquiry / Message</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Ask about product dimensions, materials, custom designs, or same-day pickup..."
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-xl p-3 text-xs text-[#18241E] outline-none focus:border-[#254336]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInquiryModal(false)}
                  className="btn-secondary py-2.5 px-4 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingInquiry}
                  className="btn-primary py-2.5 px-6 text-xs flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingInquiry ? 'Sending...' : 'Send Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
