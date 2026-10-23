import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Store,
  Package, ClipboardList, Filter, ArrowUpRight
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { TableRowSkeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function VendorProducts() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [vendorData, setVendorData] = useState(null)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')

  useEffect(() => {
    fetchVendorProducts()
  }, [user])

  const fetchVendorProducts = async () => {
    setLoading(true)
    try {
      if (!user) {
        setLoading(false)
        return
      }

      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setProducts([])
        setLoading(false)
        return
      }

      const { data: vData } = await supabase
        .from('vendors')
        .select('*')
        .eq('profile_id', user.id)
        .single()

      if (vData) {
        setVendorData(vData)
        const { data: pData } = await supabase
          .from('products')
          .select('*')
          .eq('vendor_id', vData.id)
          .order('created_at', { ascending: false })

        setProducts(pData || [])
      }
    } catch {
      // safe fallback
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (id, currentStatus) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: !currentStatus })
        .eq('id', id)

      if (!error) {
        setProducts(products.map((p) => (p.id === id ? { ...p, is_active: !currentStatus } : p)))
        toast.success(`Product ${!currentStatus ? 'activated on storefront' : 'hidden from public view'}`)
      } else {
        toast.error('Could not update status')
      }
    } catch {
      toast.error('Update failed')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to remove this product?')) return
    try {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (!error) {
        setProducts(products.filter((p) => p.id !== id))
        toast.success('Product removed successfully')
      }
    } catch {
      toast.error('Deletion failed')
    }
  }

  const filtered = products.filter((p) => {
    const matchCat = filterCategory === 'All' || p.category === filterCategory
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Product Inventory
            </h1>
            <p className="text-xs text-slate-500">Manage catalog listings, pricing, and stock levels</p>
          </div>
          <Link
            to={ROUTES.VENDOR_ADD_PRODUCT}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-sm transition-all"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </Link>
        </div>

        {/* ── Vendor Layout with Left Navigation Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Left Sidebar Navigation (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-1 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Vendor Portal</p>
              <Link
                to={ROUTES.VENDOR_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Store size={15} />
                <span>Dashboard</span>
              </Link>
              <Link
                to={ROUTES.VENDOR_PRODUCTS}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                <Package size={15} className="text-emerald-600" />
                <span>Products ({products.length})</span>
              </Link>
              <Link
                to={ROUTES.VENDOR_ORDERS}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <ClipboardList size={15} />
                <span>Orders</span>
              </Link>
            </div>
          </aside>

          {/* Main Table Content (Col 9) */}
          <main className="lg:col-span-9 space-y-4">

            {/* Filter Bar */}
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-64">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full py-1.5 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-slate-200"
                >
                  <option value="All">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Home & Kitchen">Home & Kitchen</option>
                  <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                  <option value="Books">Books</option>
                </select>
              </div>
            </div>

            {/* Table or Empty State */}
            {loading ? (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4">
                <table className="w-full">
                  <tbody>
                    <TableRowSkeleton cols={5} />
                    <TableRowSkeleton cols={5} />
                    <TableRowSkeleton cols={5} />
                  </tbody>
                </table>
              </div>
            ) : products.length === 0 ? (
              <EmptyState
                icon={Package}
                title="Add your first product"
                description="You haven’t listed any products yet. Create your first product listing to start selling to customers nationwide."
                actionLabel="Add Product Now"
                actionLink={ROUTES.VENDOR_ADD_PRODUCT}
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching products"
                description="No products found matching your search query or category filter."
                actionLabel="Clear Filters"
                onAction={() => { setSearch(''); setFilterCategory('All'); }}
              />
            ) : (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-500 font-semibold uppercase">
                      <tr>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {filtered.map((prod) => (
                        <tr key={prod.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={prod.images?.[0] || prod.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800'}
                                alt=""
                                className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                              />
                              <Link
                                to={`/products/${prod.id}`}
                                className="font-semibold text-slate-900 dark:text-white hover:text-emerald-600 line-clamp-1 max-w-xs"
                              >
                                {prod.name}
                              </Link>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-500">{prod.category || 'General'}</td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{formatPrice(prod.price)}</td>
                          <td className="py-3 px-4">
                            <span className={prod.stock > 0 ? 'text-slate-800 dark:text-slate-200' : 'text-rose-500 font-bold'}>
                              {prod.stock} units
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleToggleActive(prod.id, prod.is_active)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                prod.is_active
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {prod.is_active ? 'Active' : 'Draft'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                to={`/vendor/products/${prod.id}/edit`}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-white/10"
                                title="Edit Product"
                              >
                                <Edit2 size={14} />
                              </Link>
                              <button
                                onClick={() => handleDelete(prod.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </main>

        </div>

      </div>
    </div>
  )
}
