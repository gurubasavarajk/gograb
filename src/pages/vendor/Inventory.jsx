import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Boxes, Package, AlertTriangle, CheckCircle2, XCircle, Plus, Minus,
  Search, History, RefreshCw, Sliders, ChevronDown, ChevronUp,
  ArrowRight, X, Clock, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import { Skeleton } from '@/components/common/Skeleton'
import { StatusBadge, StatCard, Button, SearchBar } from '@/components/ui'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'
import { adjustStock } from '@/api/productsApi'

export default function VendorInventory() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([])
  const [inventoryLogs, setInventoryLogs] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTab, setFilterTab] = useState('all') // 'all' | 'low' | 'out' | 'in'
  const [activeTab, setActiveTab] = useState('table') // 'table' | 'history'

  // Modal State for stock adjustment
  const [adjustModalProduct, setAdjustModalProduct] = useState(null)
  const [adjustDelta, setAdjustDelta] = useState(0)
  const [adjustReason, setAdjustReason] = useState('manual_audit')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchInventoryData()
  }, [user])

  async function fetchInventoryData() {
    setLoading(true)
    try {
      if (!user) {
        setProducts([])
        setInventoryLogs([])
        setLoading(false)
        return
      }

      // Fetch vendor record
      const { data: vData } = await supabase
        .from('vendors')
        .select('id')
        .eq('profile_id', user.id)
        .single()

      if (vData) {
        // Fetch products
        const { data: pData } = await supabase
          .from('products')
          .select('*')
          .eq('vendor_id', vData.id)
          .is('deleted_at', null)
          .order('name', { ascending: true })

        setProducts(pData || [])

        // Fetch inventory logs and stock movements
        try {
          const { data: logData } = await supabase
            .from('stock_movements')
            .select('*, product:products(name)')
            .eq('vendor_id', vData.id)
            .order('created_at', { ascending: false })
            .limit(50)

          if (logData && logData.length > 0) {
            setInventoryLogs(logData.map(l => ({
              ...l,
              change_amount: l.change_qty,
              new_stock: l.qty_after,
            })))
          } else {
            // fallback to legacy inventory_logs if any
            const { data: legacyData } = await supabase
              .from('inventory_logs')
              .select('*, product:products(name)')
              .eq('vendor_id', vData.id)
              .order('created_at', { ascending: false })
              .limit(50)
            setInventoryLogs(legacyData || [])
          }
        } catch {
          setInventoryLogs([])
        }
      }
    } catch (err) {
      console.error('Failed to load inventory data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Open modal
  const openAdjustModal = (product) => {
    setAdjustModalProduct(product)
    setAdjustDelta(0)
    setAdjustReason('manual_audit')
  }

  // Handle confirm adjust stock
  const handleConfirmAdjust = async () => {
    if (!adjustModalProduct) return
    if (adjustDelta === 0) {
      toast.error('Adjustment amount cannot be zero')
      return
    }

    const currentStock = adjustModalProduct.stock_quantity ?? adjustModalProduct.stock ?? 0
    const newStock = Math.max(0, currentStock + adjustDelta)
    setIsSubmitting(true)

    try {
      const reasonMap = {
        manual_audit: 'correction',
        restock: 'restock',
        damaged: 'damaged',
        shop_sale: 'shop_sale',
        return: 'return',
      }
      const backendReason = reasonMap[adjustReason] || 'correction'

      const res = await adjustStock({
        productId: adjustModalProduct.id,
        changeQty: adjustDelta,
        reason: backendReason,
        note: `Manual inventory adjustment (${adjustReason})`,
      })

      if (res.error) {
        toast.error(res.error)
      } else {
        // Update local state
        setProducts((prev) =>
          prev.map((p) => (p.id === adjustModalProduct.id ? { ...p, stock: newStock, stock_quantity: newStock } : p))
        )

        // Prepend local log
        setInventoryLogs((prev) => [
          {
            id: `log-${Date.now()}`,
            product_id: adjustModalProduct.id,
            product: { name: adjustModalProduct.name },
            change_amount: adjustDelta,
            new_stock: newStock,
            reason: backendReason,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ])

        toast.success(`Stock for "${adjustModalProduct.name}" set to ${newStock} units`)
        setAdjustModalProduct(null)
      }
    } catch {
      toast.error('Adjustment failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchQuery.toLowerCase())

    const threshold = p.low_stock_threshold || 5
    if (filterTab === 'low') return matchesSearch && p.stock > 0 && p.stock <= threshold
    if (filterTab === 'out') return matchesSearch && p.stock === 0
    if (filterTab === 'in') return matchesSearch && p.stock > threshold
    return matchesSearch
  })

  // Calculations
  const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0)
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= (p.low_stock_threshold || 5))
  const lowStockCount = lowStockProducts.length
  const outOfStockCount = products.filter((p) => (p.stock || 0) === 0).length

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1280px]">
        <div className="flex justify-between items-center pb-4 border-b border-[#E2DCCB]">
          <Skeleton className="h-8 w-64 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-[1280px]">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            Inventory Management
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            Real-time stock monitoring, threshold alerts, physical count audits, and movement history
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={ROUTES.VENDOR_ADD_PRODUCT}
            className="py-2.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs flex items-center gap-1.5 shadow-soft transition-all"
          >
            <Plus size={15} />
            <span>Add New SKU</span>
          </Link>
        </div>
      </div>

      {/* ── Low-Stock Alert Callout Banner ── */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-2xl bg-[#D9A467]/15 border border-[#D9A467]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#1F2A24]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#D9A467] text-white flex items-center justify-center shrink-0">
              <AlertTriangle size={16} />
            </div>
            <div>
              <p className="font-bold text-[#8C5D1E]">
                {lowStockCount} {lowStockCount === 1 ? 'item is' : 'items are'} running low on inventory
              </p>
              <p className="text-[#6B7A70] text-[11px]">
                Restock soon to avoid automatic order pauses and keep your storefront active.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilterTab('low')}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#D9A467]/40 text-[#8C5D1E] font-bold text-[11px] hover:bg-[#D9A467]/20 transition-colors shrink-0"
          >
            Review Low Stock Items
          </button>
        </div>
      )}

      {/* ── 4 KPI StatCards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Boxes}
          label="Tracked SKUs"
          value={products.length}
          trend={products.length > 0 ? `${totalStockUnits} units` : null}
          trendDirection="neutral"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low Stock Alert"
          value={lowStockCount}
          trend={lowStockCount > 0 ? "Needs Restock" : "All Good"}
          trendDirection={lowStockCount > 0 ? "down" : "up"}
        />
        <StatCard
          icon={XCircle}
          label="Out of Stock"
          value={outOfStockCount}
          trend={outOfStockCount > 0 ? "Paused in catalog" : "Zero Stockouts"}
          trendDirection={outOfStockCount > 0 ? "down" : "up"}
        />
        <StatCard
          icon={CheckCircle2}
          label="Inventory Health"
          value={
            products.length > 0
              ? `${Math.round(((products.length - outOfStockCount) / products.length) * 100)}%`
              : '100%'
          }
          trend="In-Stock Ratio"
          trendDirection="up"
        />
      </div>

      {/* ── View Switcher: Stock Table vs Movement History ── */}
      <div className="flex items-center gap-2 border-b border-[#E2DCCB] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('table')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'table'
              ? 'bg-[#254336] text-white shadow-soft'
              : 'text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#E8E0CC]/40'
          }`}
        >
          <Boxes size={15} />
          <span>Stock Control Table ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'history'
              ? 'bg-[#254336] text-white shadow-soft'
              : 'text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#E8E0CC]/40'
          }`}
        >
          <History size={15} />
          <span>Stock Movement Audit Log ({inventoryLogs.length})</span>
        </button>
      </div>

      {/* ── Tab 1: Stock Control Table ── */}
      {activeTab === 'table' && (
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5">
          {/* Filter Chips & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'all', label: `All Items (${products.length})` },
                { id: 'in', label: 'In Stock' },
                { id: 'low', label: `Low Stock (${lowStockCount})` },
                { id: 'out', label: `Out of Stock (${outOfStockCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-[#254336] text-white shadow-soft'
                      : 'bg-[#E8E0CC]/60 text-[#6B7A70] hover:text-[#1F2A24]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-72">
              <input
                type="text"
                placeholder="Filter SKU by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3.5 py-2 rounded-full border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
            </div>
          </div>

          {/* Table Container */}
          {filteredProducts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#1F2A24]">
                <thead className="bg-[#E8E0CC]/50 text-[#6B7A70] uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4 rounded-l-xl">Product / SKU</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Inventory Status</th>
                    <th className="py-3 px-4 text-center">Available Units</th>
                    <th className="py-3 px-4 text-center">Threshold</th>
                    <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DCCB]">
                  {filteredProducts.map((p) => {
                    const threshold = p.low_stock_threshold || 5
                    const isLow = p.stock > 0 && p.stock <= threshold
                    const isOut = p.stock === 0
                    const isMadeToOrder = p.inventory_mode === 'made_to_order'

                    return (
                      <tr key={p.id} className="hover:bg-[#E8E0CC]/20 transition-colors">
                        {/* Title and Thumbnail */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-[#F4F1E8] border border-[#E2DCCB] overflow-hidden shrink-0 flex items-center justify-center">
                              {p.image_url ? (
                                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                              ) : (
                                <ImagePlaceholder
                                  theme="cream"
                                  aspect="auto"
                                  label={p.name}
                                  className="w-full h-full border-0 rounded-none"
                                />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-[#1F2A24] line-clamp-1">{p.name}</p>
                              <span className="text-[10px] text-[#6B7A70]">SKU-{p.id.slice(0, 6)}</span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-4 text-[#6B7A70] font-medium">{p.category || 'General'}</td>

                        {/* Price */}
                        <td className="py-3.5 px-4 font-serif font-bold text-[#254336]">
                          {formatPrice(p.price)}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          {isMadeToOrder ? (
                            <StatusBadge status="made_to_order" />
                          ) : isOut ? (
                            <StatusBadge status="out_of_stock" />
                          ) : isLow ? (
                            <StatusBadge status="low_stock" />
                          ) : (
                            <StatusBadge status="in_stock" />
                          )}
                        </td>

                        {/* Units */}
                        <td className="py-3.5 px-4 text-center font-bold text-sm">
                          {isMadeToOrder ? 'Custom Order' : `${p.stock} units`}
                        </td>

                        {/* Threshold */}
                        <td className="py-3.5 px-4 text-center text-[#6B7A70]">
                          {isMadeToOrder ? '—' : `${threshold} units`}
                        </td>

                        {/* Quick Adjust Button */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openAdjustModal(p)}
                            className="px-3 py-1.5 rounded-xl bg-[#E8E0CC] hover:bg-[#254336] text-[#254336] hover:text-white font-bold text-xs transition-colors cursor-pointer"
                          >
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 space-y-3">
              <Boxes size={42} className="text-[#6B7A70] opacity-40 mx-auto" />
              <h3 className="font-serif font-bold text-lg text-[#1F2A24]">
                No Inventory Items Found
              </h3>
              <p className="text-xs text-[#6B7A70] max-w-sm mx-auto">
                {products.length === 0
                  ? 'Add products to your catalog to track real-time stock levels, inventory thresholds, and restock logs.'
                  : 'No items match your active search or filter selection.'}
              </p>
              {products.length === 0 && (
                <Link
                  to={ROUTES.VENDOR_ADD_PRODUCT}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#254336] text-white text-xs font-bold shadow-soft"
                >
                  <Plus size={14} /> Add First Product
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Tab 2: Stock Movement Audit Log ── */}
      {activeTab === 'history' && (
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1F2A24]">
              Stock Movement Audit Log
            </h2>
            <p className="text-xs text-[#6B7A70]">
              Chronological ledger tracking sales disbursements, restock receipts, and manual count corrections
            </p>
          </div>

          {inventoryLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#1F2A24]">
                <thead className="bg-[#E8E0CC]/50 text-[#6B7A70] uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4 rounded-l-xl">Timestamp</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Adjustment</th>
                    <th className="py-3 px-4">Stock Transition</th>
                    <th className="py-3 px-4 rounded-r-xl">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DCCB]">
                  {inventoryLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#E8E0CC]/20 transition-colors">
                      <td className="py-3.5 px-4 text-[#6B7A70] font-mono text-[11px]">
                        {new Date(log.created_at).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#1F2A24]">
                        {log.product?.name || 'Artisanal Creation'}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {log.change_amount > 0 ? (
                          <span className="text-[#254336] font-bold">+{log.change_amount}</span>
                        ) : (
                          <span className="text-[#C53030] font-bold">{log.change_amount}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B7A70]">
                        {log.previous_stock ?? '—'} &rarr; <span className="font-bold text-[#1F2A24]">{log.new_stock ?? '—'}</span>
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs">
                        {log.reason?.replace(/_/g, ' ') || 'Manual Audit'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 space-y-2">
              <History size={42} className="text-[#6B7A70] opacity-40 mx-auto" />
              <h3 className="font-serif font-bold text-lg text-[#1F2A24]">
                No Inventory Logs Recorded Yet
              </h3>
              <p className="text-xs text-[#6B7A70] max-w-sm mx-auto">
                Whenever you fulfill customer orders, adjust quantities, or receive supplier shipments, full audit history will be archived here.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── Adjust Stock Modal ── */}
      {adjustModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl max-w-md w-full p-6 shadow-lift space-y-5 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                  Adjust Stock Quantity
                </h3>
                <p className="text-xs text-[#6B7A70]">{adjustModalProduct.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustModalProduct(null)}
                className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Stepper for Delta */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#1F2A24] block">Quantity Change</label>
              <div className="flex items-center justify-center gap-4 py-3 bg-[#F4F1E8] rounded-2xl border border-[#E2DCCB]">
                <button
                  type="button"
                  onClick={() => setAdjustDelta((prev) => prev - 1)}
                  className="w-10 h-10 rounded-xl bg-white border border-[#E2DCCB] flex items-center justify-center font-bold text-base hover:bg-[#E8E0CC] transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="font-serif text-2xl font-bold min-w-[70px] text-center text-[#254336]">
                  {adjustDelta > 0 ? `+${adjustDelta}` : adjustDelta}
                </span>
                <button
                  type="button"
                  onClick={() => setAdjustDelta((prev) => prev + 1)}
                  className="w-10 h-10 rounded-xl bg-white border border-[#E2DCCB] flex items-center justify-center font-bold text-base hover:bg-[#E8E0CC] transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="flex justify-between text-xs text-[#6B7A70] px-1 pt-1">
                <span>Current: {adjustModalProduct.stock} units</span>
                <span className="font-bold text-[#1F2A24]">
                  New Total: {Math.max(0, (adjustModalProduct.stock || 0) + adjustDelta)} units
                </span>
              </div>
            </div>

            {/* Reason selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1F2A24] block">Reason for Adjustment</label>
              <select
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              >
                <option value="restocked_supplier">Received Stock from Artisan / Supplier</option>
                <option value="manual_audit">Physical Count Correction / Audit</option>
                <option value="sold_offline">Sold in Physical Store / Bazaar</option>
                <option value="damaged_discarded">Damaged / Expired / Written Off</option>
                <option value="order_return">Customer Return Restocked</option>
              </select>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAdjustModalProduct(null)}
                className="w-1/3 py-2.5 rounded-xl border border-[#E2DCCB] text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAdjust}
                disabled={isSubmitting}
                className="w-2/3 py-2.5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white text-xs font-bold shadow-soft transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Updating...' : 'Save Stock Adjustment'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
