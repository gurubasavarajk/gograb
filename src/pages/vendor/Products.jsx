import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search,
  Package, MoreVertical, Upload, ArrowRight,
  Filter, Sparkles, ChevronDown
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { FIXED_CATEGORIES } from '@/constants/categories'
import { StatusBadge, EmptyState } from '@/components/ui'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import { TableRowSkeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function VendorProducts() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [vendorData, setVendorData] = useState(null)

  // Filters & Tabs
  const [activeTab, setActiveTab] = useState('All') // 'All' | 'Active' | 'Out of Stock' | 'Draft'
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeMenuId, setActiveMenuId] = useState(null)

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
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase
          .from('products')
          .update({ is_active: !currentStatus })
          .eq('id', id)
      }
      setProducts(products.map((p) => (p.id === id ? { ...p, is_active: !currentStatus } : p)))
      toast.success(`Product ${!currentStatus ? 'activated on storefront' : 'paused from public view'}`)
      setActiveMenuId(null)
    } catch {
      toast.error('Could not update product status')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to archive / remove this product?')) return
    try {
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase.from('products').delete().eq('id', id)
      }
      setProducts(products.filter((p) => p.id !== id))
      toast.success('Product archived successfully')
      setActiveMenuId(null)
    } catch {
      toast.error('Deletion failed')
    }
  }

  const handleImportSample = () => {
    toast('Bulk CSV catalog import is available for verified sellers', { icon: '📦' })
  }

  // Count tab badges
  const counts = {
    All: products.length,
    Active: products.filter((p) => p.is_active !== false && (p.stock === undefined || p.stock > 0)).length,
    'Out of Stock': products.filter((p) => p.stock !== undefined && p.stock <= 0).length,
    Draft: products.filter((p) => p.is_active === false).length,
  }

  const tabs = [
    { label: 'All', value: 'All', count: counts.All },
    { label: 'Active', value: 'Active', count: counts.Active },
    { label: 'Out of Stock', value: 'Out of Stock', count: counts['Out of Stock'] },
    { label: 'Draft', value: 'Draft', count: counts.Draft },
  ]

  // Filtered List
  const filtered = products.filter((p) => {
    const isOut = p.stock !== undefined && p.stock <= 0
    const isDraft = p.is_active === false

    if (activeTab === 'Active' && (isDraft || isOut)) return false
    if (activeTab === 'Out of Stock' && !isOut) return false
    if (activeTab === 'Draft' && !isDraft) return false

    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const name = (p.name || '').toLowerCase()
      const desc = (p.description || '').toLowerCase()
      if (!name.includes(q) && !desc.includes(q)) return false
    }

    return true
  })

  return (
    <div className="space-y-6 max-w-[1280px]">

      {/* ── Title, Subtitle, Import & + Add Product Buttons ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            Products
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            Manage your product listings and stock.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleImportSample}
            className="py-2.5 px-4 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] hover:bg-[#E8E0CC]/50 text-[#1F2A24] text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Upload size={14} className="text-[#6B8F71]" />
            <span>Import</span>
          </button>

          <Link
            to={ROUTES.VENDOR_ADD_PRODUCT}
            className="py-2.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>+ Add Product</span>
          </Link>
        </div>
      </div>

      {/* ── Tabs with Counts ── */}
      <div className="flex border-b border-[#E2DCCB] gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={`pb-3 px-3 text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === tab.value
                ? 'border-b-2 border-[#254336] text-[#254336]'
                : 'text-[#6B7A70] hover:text-[#1F2A24]'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${
              activeTab === tab.value ? 'bg-[#254336] text-white' : 'bg-[#E8E0CC] text-[#254336]'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Search and Category Filter Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7A70]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by title, keywords..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E2DCCB] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-[#6B7A70] whitespace-nowrap">Category:</span>
          <div className="relative flex-1 sm:flex-none">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none w-full sm:w-48 py-2 pl-3 pr-8 rounded-xl bg-[#FAF8F2] border border-[#E2DCCB] text-xs font-bold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#6B8F71] cursor-pointer"
            >
              <option value="All">All Categories</option>
              {FIXED_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ── 4-Column Product Cards Grid ── */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB] space-y-3">
              <div className="aspect-square w-full rounded-xl bg-[#F4F1E8]" />
              <div className="h-4 w-3/4 bg-[#E8E0CC]/50 rounded" />
              <div className="h-4 w-1/2 bg-[#E8E0CC]/50 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title={products.length === 0 ? 'Add your first product' : 'No products found'}
          description={
            products.length === 0
              ? 'Your product catalog is currently empty. List your first product with images, pricing, and inventory to start selling.'
              : 'Try clearing search or status filters to view all products in your store catalog.'
          }
          actionLabel="+ Add Product"
          actionLink={ROUTES.VENDOR_ADD_PRODUCT}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => {
            const rawImg = Array.isArray(product.images) && product.images.length > 0
              ? product.images[0]
              : product.image_url

            const isOutOfStock = product.stock !== undefined && product.stock <= 0
            const isLowStock = product.stock !== undefined && product.stock > 0 && product.stock <= (product.low_stock_threshold || 5)
            const isMadeToOrder = product.inventory_mode === 'made_to_order' || product.is_made_to_order

            const stockStatus = isOutOfStock
              ? 'out-of-stock'
              : isLowStock
              ? 'low-stock'
              : isMadeToOrder
              ? 'made-to-order'
              : 'in-stock'

            const isMenuOpen = activeMenuId === product.id

            return (
              <div
                key={product.id}
                className="group relative bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Image with Stock Pill & 3-Dot Menu */}
                  <div className="relative aspect-square w-full bg-[#F4F1E8] overflow-hidden">
                    {rawImg ? (
                      <img
                        src={rawImg}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <ImagePlaceholder
                        theme="cream"
                        aspect="auto"
                        label={product.name}
                        className="w-full h-full border-0 rounded-none"
                      />
                    )}

                    {/* Stock Pill Top-Left */}
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <StatusBadge status={stockStatus} size="sm" />
                    </div>

                    {/* Three-Dot Menu Top-Right */}
                    <div className="absolute top-2.5 right-2.5 z-20">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setActiveMenuId(isMenuOpen ? null : product.id)
                        }}
                        aria-label="Product actions"
                        className="w-8 h-8 rounded-full bg-[#FAF8F2]/90 backdrop-blur-xs text-[#1F2A24] flex items-center justify-center hover:bg-white shadow-xs transition-colors cursor-pointer"
                      >
                        <MoreVertical size={14} />
                      </button>

                      {isMenuOpen && (
                        <div
                          className="absolute right-0 mt-1 w-40 bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-lift p-1.5 z-30 animate-slide-up text-xs font-semibold"
                          onMouseLeave={() => setActiveMenuId(null)}
                        >
                          <Link
                            to={`/vendor/products/${product.id}/edit`}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#1F2A24] hover:bg-[#E8E0CC]/50"
                          >
                            <Edit2 size={13} className="text-[#6B8F71]" />
                            <span>Edit Listing</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleToggleActive(product.id, product.is_active)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#1F2A24] hover:bg-[#E8E0CC]/50 cursor-pointer"
                          >
                            {product.is_active ? (
                              <>
                                <EyeOff size={13} className="text-[#D9A467]" />
                                <span>Pause Product</span>
                              </>
                            ) : (
                              <>
                                <Eye size={13} className="text-[#254336]" />
                                <span>Activate Product</span>
                              </>
                            )}
                          </button>

                          <div className="border-t border-[#E2DCCB]/60 mt-1 pt-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(product.id)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#C53030] hover:bg-[#F78B83]/15 cursor-pointer"
                            >
                              <Trash2 size={13} />
                              <span>Archive / Delete</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-3.5 space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#6B8F71] line-clamp-1">
                      {product.category || 'General'}
                    </p>

                    <h3 className="font-serif font-bold text-sm text-[#1F2A24] line-clamp-2 leading-snug group-hover:text-[#254336] transition-colors">
                      {product.name}
                    </h3>

                    <div className="pt-2 flex items-baseline justify-between">
                      <span className="font-serif font-bold text-base text-[#254336]">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-[11px] text-[#6B7A70]">
                        {isMadeToOrder ? 'Custom' : `${product.stock || 0} in stock`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Edit Shortcut */}
                <div className="p-3.5 pt-0">
                  <Link
                    to={`/vendor/products/${product.id}/edit`}
                    className="w-full py-2 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white transition-all text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <Edit2 size={12} />
                    <span>Edit Product</span>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
