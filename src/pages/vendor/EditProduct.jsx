import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Sparkles, ArrowLeft, Check, Package, Calendar } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { getEditorialProductById, EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const product = getEditorialProductById(id) || EDITORIAL_PRODUCTS[0]

  const [form, setForm] = useState({
    name: product.name,
    tagline: product.tagline || '',
    category: product.category,
    inventory_mode: product.inventory_mode || 'smart_stock',
    stock: product.stock || 10,
    crafting_days: product.crafting_days || 5,
    price: product.price,
    original_price: product.original_price || '',
    imageUrl: product.images[0],
    description: product.description,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    toast.loading('Saving alterations to catalog...', { id: 'save' })

    setTimeout(() => {
      toast.dismiss('save')
      toast.success(`Monograph for "${form.name}" updated!`)
      setIsSubmitting(false)
      navigate(ROUTES.VENDOR_PRODUCTS)
    }, 1000)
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
              Edit Creation
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Modify inventory specifications, pricing, and monograph details.
            </p>
          </div>

          <Link
            to={ROUTES.VENDOR_PRODUCTS}
            className="text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1.5"
          >
            <ArrowLeft size={13} /> Back to Catalog
          </Link>
        </div>

        {/* ── Edit Form ────────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0e1017] border border-white/10 space-y-6 shadow-xl">
            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Piece Title</label>
                <input
                  type="text"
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Acquisition Price (₹)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Available Stock Units</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Inventory Architecture</label>
                  <select
                    value={form.inventory_mode}
                    onChange={(e) => setForm({ ...form, inventory_mode: e.target.value })}
                    className="w-full bg-[#11131c] border border-white/10 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="smart_stock">Smart Stock (Auto Deduction)</option>
                    <option value="made_to_order">Made-to-Order (Bespoke)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Curator’s Monograph</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white font-sans text-xs focus:outline-none focus:border-amber-400/50 leading-relaxed"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
              <Link
                to={ROUTES.VENDOR_PRODUCTS}
                className="text-xs font-mono uppercase text-slate-400 hover:text-white"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-mono text-xs uppercase tracking-wider font-semibold transition-all shadow-md"
              >
                Save Alterations
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
