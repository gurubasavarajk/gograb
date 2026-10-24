import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MapPin, Phone, MessageCircle, Share2, Navigation,
  Clock, CheckCircle2, Heart, Search, Truck, Store,
  Star, Award, Send, X, Copy, ExternalLink, ChevronRight,
  ShieldCheck, ArrowRight, ShoppingBag
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'
import ProductCard from '@/components/ui/ProductCard'
import EmptyState from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import RatingStars from '@/components/ui/RatingStars'
import ProductReviews from '@/components/reviews/ProductReviews'

export default function ShopStorefront() {
  const { slug } = useParams()
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [vendor, setVendor] = useState(null)
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeTab, setActiveTab] = useState('products') // 'products' | 'about' | 'reviews'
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
        setVendor(null)
        setProducts([])
        setLoading(false)
        return
      }

      // Query vendor by custom slug, vendor_id, or uuid id
      const { data: vendorData, error: vErr } = await supabase
        .from('vendors')
        .select('*')
        .or(`slug.eq.${slug},vendor_id.eq.${slug},id.eq.${slug}`)
        .single()

      if (vErr || !vendorData) {
        setVendor(null)
      } else {
        setVendor(vendorData)

        // Fetch vendor active products
        const { data: prodData } = await supabase
          .from('products')
          .select('*, vendor:vendors(vendor_id, business_name, slug, city, is_verified), product_images(public_url, is_primary, sort_order)')
          .eq('vendor_id', vendorData.id)
          .eq('is_active', true)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })

        setProducts(prodData || [])
        setFilteredProducts(prodData || [])

        // Fetch real follower count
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
    } catch {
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
      toast('Please sign in to follow this store', { icon: '🌿' })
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
        toast.success(`Following ${vendor.business_name}! You'll receive updates on new arrivals.`)
      }
    } catch {
      toast.error('Failed to update follow status')
    }
  }

  async function handleSendInquiry(e) {
    e.preventDefault()
    if (!inquiryName.trim() || !inquiryMessage.trim()) {
      toast.error('Please enter your name and message.')
      return
    }
    setSendingInquiry(true)
    try {
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase.from('inquiries').insert({
          vendor_id: vendor.id,
          customer_id: user?.id || null,
          customer_name: inquiryName.trim(),
          customer_phone: inquiryPhone.trim() || 'Not provided',
          message: inquiryMessage.trim(),
        })
      }
      toast.success('Inquiry sent! The shopkeeper will contact you shortly.')
      setShowInquiryModal(false)
      setInquiryMessage('')
    } catch {
      toast.error('Failed to submit inquiry')
    } finally {
      setSendingInquiry(false)
    }
  }

  const categories = ['all', ...new Set(products.map((p) => p.category).filter(Boolean))]

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F1E8] py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <div className="flex gap-6 items-center">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-8 w-64 rounded-md" />
              <Skeleton className="h-4 w-96 rounded-md" />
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
      <div className="min-h-screen bg-[#F4F1E8] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-8 text-center shadow-soft">
          <div className="w-16 h-16 bg-[#E8E0CC]/50 text-[#254336] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E2DCCB]">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold font-serif text-[#1F2A24] mb-2">Shop Not Found</h2>
          <p className="text-xs text-[#6B7A70] mb-6">
            The local shop you are looking for has not established their public storefront yet or the address is incorrect.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to={ROUTES.LOCAL_SHOPS}
              className="py-3 px-6 rounded-xl bg-[#254336] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
            >
              Browse Local Stores Directory
            </Link>
            <Link to={ROUTES.CUSTOMER_HOME} className="text-xs font-semibold text-[#254336] hover:underline">
              Back to Marketplace Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const cleanPhone = (vendor.contact_whatsapp || vendor.phone || '').replace(/[^0-9]/g, '')
  const whatsappUrl = `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${encodeURIComponent(
    `Hello ${vendor.business_name}! I found your store on Go Grab and have an inquiry: `
  )}`

  const hasRealRating = Boolean(vendor.rating && vendor.rating > 0)

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#1F2A24] font-sans pb-16 selection:bg-[#6B8F71]/30">

      {/* ── 1. Hero Storefront Banner ── */}
      <div className="relative h-64 md:h-80 w-full bg-[#254336] overflow-hidden border-b border-[#E2DCCB]">
        {vendor.banner_url ? (
          <img
            src={vendor.banner_url}
            alt={vendor.business_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-[#1B3127] via-[#254336] to-[#3B6350] flex items-center justify-center text-white/15">
            <Store className="w-32 h-32 opacity-25" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      </div>

      {/* ── 2. Shop Header Info Card ── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 -mt-20 relative z-10 mb-8">
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 md:p-8 shadow-soft">
          <div className="flex flex-col md:flex-row gap-6 md:items-start justify-between">

            {/* Left: Round Logo & Shop Info */}
            <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start text-center sm:text-left">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-4 border-[#FAF8F2] shadow-lift bg-[#E8E0CC]/50 overflow-hidden shrink-0 flex items-center justify-center text-[#254336] text-3xl font-bold font-serif">
                {vendor.logo_url ? (
                  <img src={vendor.logo_url} alt={vendor.business_name} className="w-full h-full object-cover" />
                ) : (
                  vendor.business_name?.[0]?.toUpperCase() || 'S'
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#1F2A24]">
                    {vendor.business_name}
                  </h1>
                  {vendor.is_verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8E0CC] text-[#254336] border border-[#D9CDB2]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#254336]" /> Verified Local Merchant
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#6B7A70] font-mono">
                  Vendor ID: {vendor.vendor_id}
                </p>

                <p className="text-xs sm:text-sm text-[#1F2A24]/80 max-w-xl leading-relaxed">
                  {vendor.about || vendor.shop_description || 'Authentic creations and products sourced and fulfilled directly by neighborhood enterprise.'}
                </p>

                {/* Location, Hours, Rating */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3.5 text-xs text-[#6B7A70] pt-1">
                  <span className="flex items-center gap-1 font-medium text-[#1F2A24]">
                    <MapPin className="w-3.5 h-3.5 text-[#6B8F71]" />
                    {vendor.address ? `${vendor.address}, ${vendor.city || ''}` : vendor.city || 'Local Store'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#6B8F71]" />
                    {vendor.operating_hours || 'Mon - Sat • 9:00 AM - 8:00 PM'}
                  </span>
                  {hasRealRating ? (
                    <span className="flex items-center gap-1 font-bold text-[#D9A467]">
                      <Star className="w-3.5 h-3.5 fill-[#D9A467]" />
                      {Number(vendor.rating).toFixed(1)} ({vendor.review_count || 0})
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#6B7A70] italic">Neighborhood Merchant</span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Follow, Share, WhatsApp Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap gap-2.5 justify-center">
              <button
                type="button"
                onClick={handleToggleFollow}
                className={`py-2.5 px-5 text-xs font-bold rounded-full transition-all flex items-center gap-2 cursor-pointer ${
                  isFollowing
                    ? 'bg-[#E8E0CC] text-[#254336] border border-[#D9CDB2]'
                    : 'bg-[#254336] text-white hover:bg-[#1D362B] shadow-xs'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFollowing ? 'fill-current text-[#254336]' : ''}`} />
                <span>{isFollowing ? 'Following' : 'Follow Shop'}</span>
                <span className="opacity-75">({followerCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="py-2.5 px-4 text-xs font-bold rounded-full border border-[#E2DCCB] bg-white text-[#1F2A24] hover:bg-[#E8E0CC]/50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="Share Storefront"
              >
                <Share2 className="w-4 h-4 text-[#254336]" />
                <span className="hidden sm:inline">Share</span>
              </button>

              <button
                type="button"
                onClick={() => setShowInquiryModal(true)}
                className="py-2.5 px-4 text-xs font-bold rounded-full border border-[#E2DCCB] bg-white text-[#1F2A24] hover:bg-[#E8E0CC]/50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="Send Inquiry"
              >
                <Send className="w-4 h-4 text-[#254336]" />
                <span className="hidden sm:inline">Inquire</span>
              </button>
            </div>
          </div>

          {/* Contact Bar (WhatsApp, Call, Pickup) */}
          <div className="mt-6 pt-5 border-t border-[#E2DCCB] flex flex-wrap gap-4 items-center justify-between text-xs">
            <div className="flex flex-wrap gap-2.5 items-center">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E8E0CC] text-[#254336] font-bold border border-[#D9CDB2] hover:bg-[#ded4bd] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#254336]" />
                <span>WhatsApp Seller</span>
              </a>

              {vendor.phone && (
                <a
                  href={`tel:${vendor.phone}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#1F2A24] font-medium border border-[#E2DCCB] hover:bg-[#FAF8F2] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#254336]" />
                  <span>Call Store</span>
                </a>
              )}

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${vendor.business_name} ${vendor.address || ''} ${vendor.city || ''}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#1F2A24] font-medium border border-[#E2DCCB] hover:bg-[#FAF8F2] transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-[#254336]" />
                <span>Get Directions</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-3 items-center text-[#6B7A70]">
              {vendor.offers_pickup && (
                <span className="inline-flex items-center gap-1 text-[#254336] font-bold bg-[#E8E0CC]/50 px-3 py-1 rounded-full border border-[#E2DCCB]">
                  <Store className="w-3.5 h-3.5" /> In-Store Pickup Available
                </span>
              )}
              {vendor.offers_delivery && (
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#6B8F71]" />
                  Home Delivery Available
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. Storefront Tabs: Products, About, Reviews ── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-b border-[#E2DCCB] flex items-center gap-8 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`pb-3 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'products'
                ? 'border-b-2 border-[#254336] text-[#254336]'
                : 'text-[#6B7A70] hover:text-[#1F2A24]'
            }`}
          >
            <span>Products</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#E8E0CC] text-[#254336]">
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className={`pb-3 transition-colors cursor-pointer ${
              activeTab === 'about'
                ? 'border-b-2 border-[#254336] text-[#254336]'
                : 'text-[#6B7A70] hover:text-[#1F2A24]'
            }`}
          >
            About The Maker
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'reviews'
                ? 'border-b-2 border-[#254336] text-[#254336]'
                : 'text-[#6B7A70] hover:text-[#1F2A24]'
            }`}
          >
            <span>Customer Reviews</span>
          </button>
        </div>

        {/* Tab 1: Products */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7A70]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search in this shop..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#FAF8F2] border border-[#E2DCCB] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              {categories.length > 2 && (
                <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#254336] text-white'
                          : 'bg-[#FAF8F2] border border-[#E2DCCB] text-[#1F2A24] hover:bg-[#E8E0CC]/50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No products listed yet"
                description={`${vendor.business_name} is currently updating their catalog. Check back soon for fresh creations.`}
                actionLabel="Browse Other Local Stores"
                actionLink={ROUTES.LOCAL_SHOPS}
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
                {filteredProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: About */}
        {activeTab === 'about' && (
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 space-y-6">
            <h3 className="font-serif text-xl font-bold text-[#1F2A24]">
              About {vendor.business_name}
            </h3>
            <p className="text-xs sm:text-sm text-[#1F2A24]/80 leading-relaxed whitespace-pre-line max-w-2xl">
              {vendor.about || vendor.shop_description || 'This local store has registered on Go Grab to connect with neighborhood buyers and customers across India.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E2DCCB]">
              <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB]">
                <p className="text-[11px] font-bold text-[#6B7A70] uppercase tracking-wider">Store Location</p>
                <p className="text-xs font-bold text-[#1F2A24] mt-1">{vendor.address || 'Address provided at order pickup'}</p>
                <p className="text-xs text-[#6B7A70]">{vendor.city || ''} {vendor.state || ''} {vendor.pincode ? `• PIN ${vendor.pincode}` : ''}</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB]">
                <p className="text-[11px] font-bold text-[#6B7A70] uppercase tracking-wider">Store Hours</p>
                <p className="text-xs font-bold text-[#1F2A24] mt-1">{vendor.operating_hours || 'Mon - Sat • 9:00 AM - 8:00 PM'}</p>
                <p className="text-xs text-[#6B7A70]">Standard local operating hours</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB]">
                <p className="text-[11px] font-bold text-[#6B7A70] uppercase tracking-wider">Verified Merchant</p>
                <p className="text-xs font-bold text-[#1F2A24] mt-1">{vendor.owner_name || vendor.business_name}</p>
                <p className="text-xs text-[#6B7A70]">Go Grab verified seller network</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Reviews */}
        {activeTab === 'reviews' && (
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8">
            <ProductReviews vendorId={vendor.id} />
          </div>
        )}
      </div>

      {/* ── Share Modal ── */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 space-y-4 shadow-lift animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#E2DCCB] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                Share Storefront
              </h3>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-[#6B7A70]">Scan QR or copy link to share this neighborhood store:</p>

            <div className="flex justify-center p-4 bg-white rounded-2xl border border-[#E2DCCB]">
              <QRCodeSVG value={shopUrl} size={140} />
            </div>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-[#E2DCCB]">
              <input
                type="text"
                readOnly
                value={shopUrl}
                className="w-full text-xs bg-transparent border-0 focus:outline-none text-[#1F2A24] truncate"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(shopUrl)
                  setCopiedLink(true)
                  setTimeout(() => setCopiedLink(false), 2000)
                }}
                className="px-3 py-1.5 rounded-lg bg-[#254336] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                {copiedLink ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Inquiry Modal ── */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 space-y-4 shadow-lift animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#E2DCCB] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                Inquire with {vendor.business_name}
              </h3>
              <button
                type="button"
                onClick={() => setShowInquiryModal(false)}
                className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSendInquiry} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#1F2A24] block mb-1">Your Name</label>
                <input
                  type="text"
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1F2A24] block mb-1">Phone / WhatsApp (Optional)</label>
                <input
                  type="tel"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1F2A24] block mb-1">Message</label>
                <textarea
                  rows={3}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Ask about bulk availability, custom requests, store timings, or directions..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInquiryModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2DCCB] text-xs font-bold text-[#6B7A70]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingInquiry}
                  className="flex-1 py-2.5 rounded-xl bg-[#254336] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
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
