import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles, Upload, Image, ArrowLeft, Check, ShieldCheck,
  Layers, Package, Calendar, MapPin, Award
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

const SAMPLE_PRESETS = [
  {
    name: 'Jaipur Terracotta Vessel',
    url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=1200&auto=format&fit=crop',
    cat: 'Home & Living',
  },
  {
    name: 'Pit-Loom Mulberry Silk',
    url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1200&auto=format&fit=crop',
    cat: 'Fashion',
  },
  {
    name: 'Hand-Hammered Brass Davarah',
    url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=1200&auto=format&fit=crop',
    cat: 'Home & Living',
  },
  {
    name: 'Chinar Walnut Carved Box',
    url: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?q=80&w=1200&auto=format&fit=crop',
    cat: 'Home & Living',
  },
]

export default function AddProduct() {
  const navigate = useNavigate()
  const { profile } = useAuth()

  const [form, setForm] = useState({
    name: '',
    tagline: '',
    category: 'Home & Living',
    inventory_mode: 'smart_stock', // 'smart_stock' | 'made_to_order'
    stock: 10,
    crafting_days: 5,
    price: '',
    original_price: '',
    region: 'Jaipur, Rajasthan',
    guild: profile?.full_name || 'Artisan Guild',
    materials: '',
    technique: '',
    imageUrl: SAMPLE_PRESETS[0].url,
    description: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.price) {
      toast.error('Please specify piece title and acquisition rate')
      return
    }

    setIsSubmitting(true)
    toast.loading('Publishing monograph to regional lookbook...', { id: 'publish' })

    setTimeout(() => {
      toast.dismiss('publish')
      toast.success(`"${form.name}" successfully registered in catalog!`)
      setIsSubmitting(false)
      navigate(ROUTES.VENDOR_PRODUCTS)
    }, 1200)
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-4xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> ATELIER CREATION STUDIO
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              List New Creation
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Publish an artisanal creation to the curated regional catalog.
            </p>
          </div>

          <Link
            to={ROUTES.VENDOR_PRODUCTS}
            className="text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1.5"
          >
            <ArrowLeft size={13} /> Back to Catalog
          </Link>
        </div>

        {/* ── Creation Form ────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="space-y-10">

          {/* Section 1: Monograph Identity */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0e1017] border border-white/10 space-y-6 shadow-xl">
            <h2 className="font-editorial text-2xl text-white font-normal pb-4 border-b border-white/[0.06]">
              01. Creation Identity & Department
            </h2>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Piece Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Hand-Thrown Terracotta Amphora Vessel"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-editorial text-base focus:outline-none focus:border-amber-400/50"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Subtitle / Tagline</label>
                  <input
                    type="text"
                    placeholder="e.g. Terracotta Vessel with Raw Slip Finish"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Department</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-[#11131c] border border-white/10 rounded-lg px-3 py-2 text-white"
                  >
                    <option>Home & Living</option>
                    <option>Fashion</option>
                    <option>Electronics</option>
                    <option>Beauty</option>
                    <option>Food</option>
                    <option>Books</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Curator’s Monograph (Description) *</label>
                <textarea
                  rows={4}
                  placeholder="Detail the materials, ancestral history, and creation journey..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white font-sans text-xs focus:outline-none focus:border-amber-400/50 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Visual Imagery & Lookbook Staging */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0e1017] border border-white/10 space-y-6 shadow-xl">
            <h2 className="font-editorial text-2xl text-white font-normal pb-4 border-b border-white/[0.06]">
              02. Visual Lookbook Staging
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 aspect-product rounded-xl overflow-hidden bg-black/60 border border-white/10">
                <img
                  src={form.imageUrl || SAMPLE_PRESETS[0].url}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-8 space-y-4 font-mono text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">High-Resolution Image URL</label>
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] uppercase tracking-wider block mb-2">
                    Or select a curated lookbook preset:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {SAMPLE_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: preset.url, category: preset.cat })}
                        className={`p-2 rounded-lg border text-left truncate transition-colors ${
                          form.imageUrl === preset.url
                            ? 'bg-amber-400/10 border-amber-400 text-amber-300'
                            : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Inventory Architecture (GoGrab Signature) */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0e1017] border border-white/10 space-y-6 shadow-xl">
            <h2 className="font-editorial text-2xl text-white font-normal pb-4 border-b border-white/[0.06]">
              03. Inventory Mode & Pricing
            </h2>

            {/* Inventory Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setForm({ ...form, inventory_mode: 'smart_stock' })}
                className={`p-5 rounded-xl border cursor-pointer transition-all space-y-2 ${
                  form.inventory_mode === 'smart_stock'
                    ? 'bg-amber-400/10 border-amber-400'
                    : 'bg-white/[0.02] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-white font-semibold flex items-center gap-2">
                    <Package size={15} className="text-amber-400" /> Smart Stock Mode
                  </span>
                  {form.inventory_mode === 'smart_stock' && <Check size={16} className="text-amber-400" />}
                </div>
                <p className="font-sans text-xs text-slate-400 leading-relaxed">
                  Fixed inventory quantity. Units automatically deducted on purchase with low-stock alerts. Ideal for ready-to-ship goods.
                </p>
              </div>

              <div
                onClick={() => setForm({ ...form, inventory_mode: 'made_to_order' })}
                className={`p-5 rounded-xl border cursor-pointer transition-all space-y-2 ${
                  form.inventory_mode === 'made_to_order'
                    ? 'bg-amber-400/10 border-amber-400'
                    : 'bg-white/[0.02] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-white font-semibold flex items-center gap-2">
                    <Calendar size={15} className="text-amber-400" /> Made-to-Order Mode
                  </span>
                  {form.inventory_mode === 'made_to_order' && <Check size={16} className="text-amber-400" />}
                </div>
                <p className="font-sans text-xs text-slate-400 leading-relaxed">
                  Crafted upon commission. Specify estimated crafting lead time. Zero inventory overhead and zero overselling risk.
                </p>
              </div>
            </div>

            {/* Conditional Parameters based on Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs pt-2">
              {form.inventory_mode === 'smart_stock' ? (
                <div>
                  <label className="text-slate-400 block mb-1">Available Units</label>
                  <input
                    type="number"
                    min="1"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-slate-400 block mb-1">Handcrafting Days</label>
                  <input
                    type="number"
                    min="1"
                    value={form.crafting_days}
                    onChange={(e) => setForm({ ...form, crafting_days: Number(e.target.value) })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              )}

              <div>
                <label className="text-slate-400 block mb-1">Acquisition Price (₹) *</label>
                <input
                  type="number"
                  placeholder="2450"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Original Listing MRP (₹)</label>
                <input
                  type="number"
                  placeholder="3200"
                  value={form.original_price}
                  onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Provenance Specifications */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0e1017] border border-white/10 space-y-6 shadow-xl">
            <h2 className="font-editorial text-2xl text-white font-normal pb-4 border-b border-white/[0.06]">
              04. Provenance & Heritage Trail
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Geographic Region</label>
                <input
                  type="text"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  placeholder="e.g. Sanganer, Jaipur, Rajasthan"
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Authentic Materials</label>
                <input
                  type="text"
                  value={form.materials}
                  onChange={(e) => setForm({ ...form, materials: e.target.value })}
                  placeholder="e.g. 100% Raw Mulberry Silk & Zari"
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-between pt-4">
            <Link
              to={ROUTES.VENDOR_PRODUCTS}
              className="text-xs font-mono uppercase text-slate-400 hover:text-white"
            >
              Cancel & Discard
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 text-black font-mono text-xs uppercase tracking-widest font-semibold flex items-center gap-2 transition-all shadow-xl shadow-amber-500/10 cursor-pointer"
            >
              <Sparkles size={14} /> Publish to Regional Lookbook
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
