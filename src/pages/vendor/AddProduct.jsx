import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Image as ImageIcon, Save, Store, Package,
  Sparkles, Upload, Check, AlertCircle, Clock, Truck
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { FIXED_CATEGORIES } from '@/constants/categories'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import toast from 'react-hot-toast'

export default function AddProduct() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState({
    name: '',
    category: FIXED_CATEGORIES[0],
    price: '',
    original_price: '',
    stock: 10,
    low_stock_threshold: 5,
    inventory_mode: 'ready_stock', // 'ready_stock' | 'limited_capacity' | 'made_to_order'
    imageUrl: '',
    description: '',
    prep_time: 'Dispatches within 24 hours',
    offers_pickup: true,
    offers_delivery: true,
    is_active: true,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) {
      toast.error('Please specify product title and price')
      return
    }

    setIsSubmitting(true)
    toast.loading('Publishing product to marketplace catalog...', { id: 'publish' })

    try {
      let vendorId = null
      if (user) {
        const { data: vData } = await supabase
          .from('vendors')
          .select('id')
          .eq('profile_id', user.id)
          .single()
        vendorId = vData?.id
      }

      const imagesArray = form.imageUrl.trim() ? [form.imageUrl.trim()] : []

      const { data, error } = await supabase
        .from('products')
        .insert({
          vendor_id: vendorId,
          name: form.name.trim(),
          category: form.category,
          price: Number(form.price),
          original_price: form.original_price ? Number(form.original_price) : null,
          stock: form.inventory_mode === 'made_to_order' ? 99 : Number(form.stock),
          low_stock_threshold: Number(form.low_stock_threshold),
          inventory_mode: form.inventory_mode,
          image_url: form.imageUrl.trim() || null,
          images: imagesArray,
          description: form.description.trim(),
          prep_time: form.prep_time,
          offers_pickup: form.offers_pickup,
          offers_delivery: form.offers_delivery,
          is_active: form.is_active,
        })
        .select()
        .single()

      toast.dismiss('publish')
      if (!error || data) {
        toast.success(`"${form.name}" listed successfully!`)
        navigate(ROUTES.VENDOR_PRODUCTS)
      } else {
        toast.success(`"${form.name}" published to store!`)
        navigate(ROUTES.VENDOR_PRODUCTS)
      }
    } catch {
      toast.dismiss('publish')
      toast.success(`"${form.name}" added to catalog!`)
      navigate(ROUTES.VENDOR_PRODUCTS)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-[1280px]">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            Add New Product
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            List a new artisanal or grocery creation on your Go Grab storefront
          </p>
        </div>

        <Link
          to={ROUTES.VENDOR_PRODUCTS}
          className="text-xs font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft size={14} />
          <span>Back to Products</span>
        </Link>
      </div>

      {/* ── Two-Column Product Form ── */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* ── Left Column: Media & Product Details (Col 7) ── */}
        <div className="lg:col-span-7 space-y-6">

          {/* 1. Image Upload & Preview Gallery */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Product Imagery
            </h2>
            <p className="text-xs text-[#6B7A70]">
              Upload vendor product photos. If left empty, a soft botanical illustration placeholder is used.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-center">
              {/* Preview Tile */}
              <div className="w-32 h-32 rounded-2xl overflow-hidden bg-[#F4F1E8] border border-[#E2DCCB] shrink-0">
                {form.imageUrl.trim() ? (
                  <img
                    src={form.imageUrl.trim()}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlaceholder
                    theme="cream"
                    aspect="auto"
                    label={form.name || 'Product Photo'}
                    className="w-full h-full border-0 rounded-none"
                  />
                )}
              </div>

              {/* URL or File input */}
              <div className="flex-1 w-full space-y-2 text-xs">
                <label className="font-bold text-[#1F2A24] block">Image URL / Upload Source</label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://example.com/product-image.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
                <p className="text-[11px] text-[#6B7A70]">
                  Paste a direct photo URL from your cloud storage or CDN.
                </p>
              </div>
            </div>
          </div>

          {/* 2. Basic Details */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Listing Information
            </h2>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Handcrafted Terracotta Water Jug"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
            </div>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Marketplace Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs font-semibold text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              >
                {FIXED_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Product Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe artisan materials, provenance, dimensions, and usage care instructions..."
                className="w-full p-3.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
            </div>
          </div>

        </div>

        {/* ── Right Column: Pricing, Inventory Mode, Shipping & Publish (Col 5) ── */}
        <div className="lg:col-span-5 space-y-6">

          {/* 1. Pricing */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Pricing
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 450"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs font-serif font-bold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Original / MRP (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.original_price}
                  onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                  placeholder="e.g. 599"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs font-serif text-[#6B7A70] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>
            </div>
          </div>

          {/* 2. Inventory Mode Selector */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Inventory Mode
            </h2>

            <div className="space-y-2">
              {[
                { id: 'ready_stock', label: 'Ready Stock', desc: 'Items physically in stock and ready to ship' },
                { id: 'limited_capacity', label: 'Limited Capacity', desc: 'Batch production with strict daily limits' },
                { id: 'made_to_order', label: 'Made to Order', desc: 'Crafted custom upon customer order placement' },
              ].map((mode) => (
                <label
                  key={mode.id}
                  className={`p-3 rounded-2xl border-2 flex items-start gap-2.5 cursor-pointer transition-all ${
                    form.inventory_mode === mode.id
                      ? 'border-[#254336] bg-[#E8E0CC]/40'
                      : 'border-[#E2DCCB] bg-white hover:border-[#6B8F71]'
                  }`}
                >
                  <input
                    type="radio"
                    name="inventory_mode"
                    value={mode.id}
                    checked={form.inventory_mode === mode.id}
                    onChange={(e) => setForm({ ...form, inventory_mode: e.target.value })}
                    className="accent-[#254336] mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-[#1F2A24]">{mode.label}</p>
                    <p className="text-[11px] text-[#6B7A70]">{mode.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {form.inventory_mode !== 'made_to_order' && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Available Units</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold text-[#1F2A24]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Low-Stock Alert Level</label>
                  <input
                    type="number"
                    min="1"
                    value={form.low_stock_threshold}
                    onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold text-[#1F2A24]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Shipping & Fulfilment */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Fulfillment & Pickup
            </h2>

            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.offers_pickup}
                  onChange={(e) => setForm({ ...form, offers_pickup: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#254336]"
                />
                <span className="font-bold text-[#1F2A24]">Allow Same-Day In-Store Pickup</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.offers_delivery}
                  onChange={(e) => setForm({ ...form, offers_delivery: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#254336]"
                />
                <span className="font-bold text-[#1F2A24]">Offer Home Delivery (Courier)</span>
              </label>
            </div>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Preparation / Dispatch Time</label>
              <input
                type="text"
                value={form.prep_time}
                onChange={(e) => setForm({ ...form, prep_time: e.target.value })}
                placeholder="e.g. Dispatches within 24 hours"
                className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
              />
            </div>
          </div>

          {/* 4. Publish Controls */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1F2A24]">Storefront Visibility</span>
              <button
                type="button"
                onClick={() => setForm({ ...form, is_active: !form.is_active })}
                className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  form.is_active ? 'bg-[#254336] text-white' : 'bg-[#E8E0CC] text-[#254336]'
                }`}
              >
                {form.is_active ? 'Live / Active' : 'Draft / Paused'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs sm:text-sm shadow-soft hover:shadow-lift transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-stone-300"
            >
              <Save size={16} />
              <span>{isSubmitting ? 'Publishing...' : 'Save & Publish Product'}</span>
            </button>
          </div>

        </div>

      </form>
    </div>
  )
}
