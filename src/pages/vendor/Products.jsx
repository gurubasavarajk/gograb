import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search,
  Package, MoreVertical, Upload, ArrowRight,
  Filter, Sparkles, ChevronDown, Copy, AlertCircle,
  Archive, RotateCcw
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { FIXED_CATEGORIES } from '@/constants/categories'
import { StatusBadge, EmptyState } from '@/components/ui'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import BulkImportModal from '@/components/vendor/BulkImportModal'
import {
  publishProduct, pauseProduct, archiveProduct, restoreProduct,
  duplicateProduct, deleteProduct
} from '@/api/productsApi'
import toast from 'react-hot-toast'

export default function VendorProducts() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [vendorData, setVendorData] = useState(null)

  // Filters & Tabs
  // 7 Tabs: All, Active, Draft, Paused, Out of Stock, Pending Review, Rejected
  const [activeTab, setActiveTab] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeMenuId, setActiveMenuId] = useState(null)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)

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

      let vId = null
      try {
        const { data: vData } = await supabase
          .from('vendors')
          .select('*')
          .eq('profile_id', user.id)
          .maybeSingle()
        if (vData) {
          setVendorData(vData)
          vId = vData.id
        }
      } catch {
        // vendors table might not be in schema cache yet
      }

      let pData = null
      let pError = null

      if (vId) {
        const res = await supabase
          .from('products')
          .select(`
            *,
            product_images ( id, public_url, is_primary, sort_order )
          `)
          .eq('vendor_id', vId)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
        pData = res.data
        pError = res.error
      }

      if (!pData || pError) {
        // Fallback for schemas using seller_id
        const fallbackRes = await supabase
          .from('products')
          .select(`
            *,
            product_images ( id, public_url, is_primary, sort_order )
          `)
          .eq('seller_id', user.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
        if (!fallbackRes.error && fallbackRes.data) {
          pData = fallbackRes.data
        }
      }

      setProducts(pData || [])
    } catch (err) {
      console.warn('Failed to load vendor products:', err)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleToggleActive = async (product) => {
    const isLive = product.status === 'active' || (product.is_active && product.status !== 'paused')
    const action = isLive ? 'pause' : 'activate'
    
    try {
      const res = isLive ? await pauseProduct(product.id) : await publishProduct(product.id)
      if (res.error) {
        toast.error(res.error)
        return
      }

      toast.success(`Product ${isLive ? 'paused from public view' : 'published live to store'}`)
      setActiveMenuId(null)
      fetchVendorProducts()
    } catch {
      toast.error('Could not change product visibility')
    }
  }

  const handleDuplicate = async (product) => {
    toast.loading(`Cloning "${product.name}" as new draft...`, { id: 'dup' })
    try {
      const res = await duplicateProduct(product.id)
      toast.dismiss('dup')
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success(`Created duplicate draft for "${product.name}"!`)
        fetchVendorProducts()
      }
    } catch (err) {
      toast.dismiss('dup')
      toast.error(err.message || 'Duplication failed')
    } finally {
      setActiveMenuId(null)
    }
  }

  const handleArchive = async (product) => {
    const isArchived = product.status === 'archived'
    try {
      const res = isArchived ? await restoreProduct(product.id) : await archiveProduct(product.id)
      if (res.error) {
        toast.error(res.error)
        return
      }

      toast.success(`Product ${isArchived ? 'restored to drafts' : 'moved to archive'}`)
      setActiveMenuId(null)
      fetchVendorProducts()
    } catch {
      toast.error('Failed to update archive status')
    }
  }

  const handleDelete = async (product) => {
    if (!confirm(`Are you sure you want to remove "${product.name}"? If it has prior order history, it will be safely archived instead of erased.`)) {
      return
    }

    try {
      const res = await deleteProduct(product.id)
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success('Product removed from active catalog')
        fetchVendorProducts()
      }
    } catch (err) {
      toast.error(err.message || 'Deletion failed')
    } finally {
      setActiveMenuId(null)
    }
  }

  // ── Tab Counts Computation ────────────────────────────────────────────────
  const counts = {
    All: products.length,
    Active: products.filter(p => (p.status === 'active' || (p.is_active && !p.status)) && (p.stock_quantity ?? p.stock ?? 1) > 0).length,
    Draft: products.filter(p => p.status === 'draft' || (!p.is_active && !p.status)).length,
    Paused: products.filter(p => p.status === 'paused').length,
    'Out of Stock': products.filter(p => (p.stock_quantity ?? p.stock ?? 0) <= 0 && p.inventory_mode === 'ready_stock').length,
    'Pending Review': products.filter(p => p.status === 'pending_review').length,
    Rejected: products.filter(p => p.status === 'rejected').length,
  }

  const tabs = [
    { label: 'All', value: 'All', count: counts.All },
    { label: 'Active', value: 'Active', count: counts.Active },
    { label: 'Draft', value: 'Draft', count: counts.Draft },
    { label: 'Paused', value: 'Paused', count: counts.Paused },
    { label: 'Out of Stock', value: 'Out of Stock', count: counts['Out of Stock'] },
    { label: 'Pending Review', value: 'Pending Review', count: counts['Pending Review'] },
    { label: 'Rejected', value: 'Rejected', count: counts.Rejected },
  ]

  // ── Filtered Products ─────────────────────────────────────────────────────
  const filtered = products.filter((p) => {
    const isOut = (p.stock_quantity ?? p.stock ?? 0) <= 0 && p.inventory_mode === 'ready_stock'
    const status = p.status || (p.is_active ? 'active' : 'draft')

    if (activeTab === 'Active' && (status !== 'active' || isOut)) return false
    if (activeTab === 'Draft' && status !== 'draft') return false
    if (activeTab === 'Paused' && status !== 'paused') return false
    if (activeTab === 'Out of Stock' && !isOut) return false
    if (activeTab === 'Pending Review' && status !== 'pending_review') return false
    if (activeTab === 'Rejected' && status !== 'rejected') return false

    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const name = (p.name || '').toLowerCase()
      const desc = (p.description || '').toLowerCase()
      const brand = (p.brand || '').toLowerCase()
      const sku = (p.sku || '').toLowerCase()
      if (!name.includes(q) && !desc.includes(q) && !brand.includes(q) && !sku.includes(q)) {
        return false
      }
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
            Manage your artisanal catalog, inventory modes, and pricing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="py-2.5 px-4 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] hover:bg-[#E8E0CC]/50 text-[#1F2A24] text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Upload size={14} className="text-[#6B8F71]" />
            <span>Import CSV</span>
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

      {/* ── 7 Status Tabs with Real Counts ── */}
      <div className="flex border-b border-[#E2DCCB] gap-2 overflow-x-auto pb-px">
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
            placeholder="Search products by title, SKU, brand..."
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
          title={products.length === 0 ? 'Add your first product' : `No ${activeTab.toLowerCase()} products`}
          description={
            products.length === 0
              ? 'Your store catalog is currently empty. List your first product or import a CSV catalog to start selling.'
              : `No items matched the "${activeTab}" filter. Try selecting another tab or clearing search.`
          }
          actionLabel="+ Add Product"
          actionLink={ROUTES.VENDOR_ADD_PRODUCT}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => {
            // Pick primary image or first image
            const primaryImg = product.product_images?.find(img => img.is_primary)?.public_url
              || product.product_images?.[0]?.public_url
              || (Array.isArray(product.images) && product.images[0])
              || product.image_url

            const stockQty = product.stock_quantity ?? product.stock ?? 0
            const isOutOfStock = stockQty <= 0 && product.inventory_mode === 'ready_stock'
            const isLowStock = stockQty > 0 && stockQty <= (product.low_stock_threshold || 5) && product.inventory_mode === 'ready_stock'
            const isMadeToOrder = product.inventory_mode === 'made_to_order'
            const isLimitedCapacity = product.inventory_mode === 'limited_capacity'

            const status = product.status || (product.is_active ? 'active' : 'draft')

            const isMenuOpen = activeMenuId === product.id

            return (
              <div
                key={product.id}
                className="group relative bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Image with Status Badge & 3-Dot Menu */}
                  <div className="relative aspect-square w-full bg-[#F4F1E8] overflow-hidden">
                    {primaryImg ? (
                      <img
                        src={primaryImg}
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

                    {/* Status Pill Top-Left */}
                    <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
                      {status === 'active' && !isOutOfStock && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#254336] text-white shadow-2xs">
                          Live
                        </span>
                      )}
                      {status === 'draft' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8E0CC] text-[#254336] shadow-2xs">
                          Draft
                        </span>
                      )}
                      {status === 'paused' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F3D7A4] text-[#8C6D2B] shadow-2xs">
                          Paused
                        </span>
                      )}
                      {status === 'pending_review' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D4E8F0] text-[#1D5E7A] shadow-2xs">
                          Pending Review
                        </span>
                      )}
                      {status === 'rejected' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAD2CF] text-[#8C2B24] shadow-2xs">
                          Rejected
                        </span>
                      )}
                      {isOutOfStock && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF0E6] text-[#8C3D2B] shadow-2xs">
                          Out of Stock
                        </span>
                      )}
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
                          className="absolute right-0 mt-1 w-44 bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-lift p-1.5 z-30 animate-slide-up text-xs font-semibold"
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
                            onClick={() => handleDuplicate(product)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#1F2A24] hover:bg-[#E8E0CC]/50 cursor-pointer text-left"
                          >
                            <Copy size={13} className="text-[#254336]" />
                            <span>Duplicate as Draft</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleActive(product)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#1F2A24] hover:bg-[#E8E0CC]/50 cursor-pointer text-left"
                          >
                            {status === 'active' ? (
                              <>
                                <EyeOff size={13} className="text-[#D9A467]" />
                                <span>Pause Product</span>
                              </>
                            ) : (
                              <>
                                <Eye size={13} className="text-[#254336]" />
                                <span>Publish Live</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleArchive(product)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#1F2A24] hover:bg-[#E8E0CC]/50 cursor-pointer text-left"
                          >
                            {status === 'archived' ? (
                              <>
                                <RotateCcw size={13} className="text-[#254336]" />
                                <span>Restore to Draft</span>
                              </>
                            ) : (
                              <>
                                <Archive size={13} className="text-[#6B7A70]" />
                                <span>Archive</span>
                              </>
                            )}
                          </button>

                          <div className="border-t border-[#E2DCCB]/60 mt-1 pt-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#C53030] hover:bg-[#F78B83]/15 cursor-pointer text-left"
                            >
                              <Trash2 size={13} />
                              <span>Remove Product</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-[#6B8F71] line-clamp-1">
                        {product.category || 'Artisanal'}
                      </p>
                      {product.brand && (
                        <span className="text-[10px] text-[#6B7A70] line-clamp-1">
                          {product.brand}
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif font-bold text-sm text-[#1F2A24] line-clamp-2 leading-snug group-hover:text-[#254336] transition-colors">
                      {product.name}
                    </h3>

                    {/* Rejection notice if present */}
                    {status === 'rejected' && product.rejection_reason && (
                      <p className="text-[10px] text-[#8C2B24] bg-[#FAD2CF]/50 p-1.5 rounded-lg flex items-center gap-1 font-medium">
                        <AlertCircle size={11} className="shrink-0" />
                        <span className="line-clamp-1">{product.rejection_reason}</span>
                      </p>
                    )}

                    <div className="pt-2 flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-serif font-bold text-base text-[#254336]">
                          {formatPrice(product.selling_price ?? product.price)}
                        </span>
                        {(product.mrp ?? product.original_price) > (product.selling_price ?? product.price) && (
                          <span className="text-[11px] text-[#6B7A70] line-through">
                            {formatPrice(product.mrp ?? product.original_price)}
                          </span>
                        )}
                      </div>

                      <span className="text-[11px] text-[#6B7A70]">
                        {isMadeToOrder
                          ? 'Custom'
                          : isLimitedCapacity
                          ? 'Capacity'
                          : `${stockQty} in stock`}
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

      {/* Bulk CSV Import Modal */}
      <BulkImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        vendorId={vendorData?.id}
        onSuccess={fetchVendorProducts}
      />

    </div>
  )
}
