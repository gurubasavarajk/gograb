import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, Eye, EyeOff, Sparkles, ArrowLeft, Search } from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function VendorProducts() {
  const [products, setProducts] = useState(EDITORIAL_PRODUCTS.slice(0, 6))
  const [filterCategory, setFilterCategory] = useState('All')
  const [search, setSearch] = useState('')

  const handleToggleActive = (id) => {
    setProducts(products.map(p => {
      if (p.id === id) {
        const nextState = !p.is_active
        toast.success(`Piece #${id} ${nextState ? 'published to Lookbook' : 'hidden from public view'}`)
        return { ...p, is_active: nextState }
      }
      return p
    }))
  }

  const handleUpdateStock = (id, delta) => {
    setProducts(products.map(p => {
      if (p.id === id) {
        const nextStock = Math.max(0, (p.stock || 0) + delta)
        return { ...p, stock: nextStock }
      }
      return p
    }))
  }

  const handleDelete = (id) => {
    setProducts(products.filter(p => p.id !== id))
    toast.success('Creation archived from atelier catalog')
  }

  const filtered = products.filter(p => {
    const matchCat = filterCategory === 'All' || p.category === filterCategory
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-7xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> ATELIER INVENTORY DOSSIER
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Catalog Creations
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Active artisanal listings, inventory control, and crafting mode states.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 text-black font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
            >
              <Plus size={14} /> Add New Creation
            </Link>
            <Link
              to={ROUTES.VENDOR_DASHBOARD}
              className="text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft size={13} /> Console
            </Link>
          </div>
        </div>

        {/* ── Filter Controls ──────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              placeholder="Filter by piece name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#11131c] border border-white/10 rounded-full pl-9 pr-4 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto text-xs font-mono">
            {['All', 'Home & Living', 'Fashion', 'Electronics'].map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-full transition-colors ${
                  filterCategory === cat
                    ? 'bg-amber-400 text-black font-semibold'
                    : 'bg-white/[0.03] text-slate-400 hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* ── Pieces Table ─────────────────────────────────────────── */}
        <div className="rounded-2xl bg-[#0e1017] border border-white/10 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#12141f] border-b border-white/[0.08] text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-4 px-6">Creation / Piece</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Inventory Architecture</th>
                  <th className="py-4 px-6">Rate</th>
                  <th className="py-4 px-6">State</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((product) => {
                  const isMadeToOrder = product.inventory_mode === 'made_to_order'
                  return (
                    <tr key={product.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Image & Title */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.images[0]}
                            alt=""
                            className="w-12 h-16 rounded-lg object-cover bg-black/40 border border-white/10 flex-shrink-0"
                          />
                          <div className="truncate max-w-[220px]">
                            <span className="font-editorial text-base text-white block truncate">
                              {product.name}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              SKU: {product.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="py-4 px-6 text-slate-300">
                        {product.category}
                      </td>

                      {/* Inventory Mode & Stock Modifier */}
                      <td className="py-4 px-6">
                        {isMadeToOrder ? (
                          <span className="px-2.5 py-1 rounded bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[10px] uppercase font-semibold">
                            ✦ Made to Order ({product.crafting_days || 4}d)
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] uppercase font-semibold">
                              Smart Stock
                            </span>
                            <div className="flex items-center border border-white/10 rounded px-1.5 py-0.5 bg-black/30">
                              <button
                                onClick={() => handleUpdateStock(product.id, -1)}
                                className="text-slate-400 hover:text-white px-1"
                              >
                                -
                              </button>
                              <span className="w-6 text-center text-white font-bold">{product.stock}</span>
                              <button
                                onClick={() => handleUpdateStock(product.id, 1)}
                                className="text-slate-400 hover:text-white px-1"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Price */}
                      <td className="py-4 px-6 text-white font-semibold">
                        {formatPrice(product.price)}
                      </td>

                      {/* Active State */}
                      <td className="py-4 px-6">
                        <button
                          onClick={() => handleToggleActive(product.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold flex items-center gap-1 ${
                            product.is_active
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                          }`}
                        >
                          {product.is_active ? <Eye size={10} /> : <EyeOff size={10} />}
                          {product.is_active ? 'Live in Lookbook' : 'Hidden'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/vendor/products/${product.id}/edit`}
                            className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-amber-300 transition-colors"
                            title="Edit Piece"
                          >
                            <Edit2 size={14} />
                          </Link>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="p-1.5 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                            title="Archive"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
