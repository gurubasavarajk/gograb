import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Boxes,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  Search,
  History,
  Filter,
  ArrowUpRight,
  RefreshCw,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import VendorSidebar from '@/components/layout/VendorSidebar'
import { Skeleton } from '@/components/common/Skeleton'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'

export default function VendorInventory() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([])
  const [inventoryLogs, setInventoryLogs] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterTab, setFilterTab] = useState('all') // 'all' | 'low' | 'out' | 'in'
  const [expandedVariants, setExpandedVariants] = useState({})
  const [activeTab, setActiveTab] = useState('items') // 'items' | 'logs'

  useEffect(() => {
    fetchInventoryData()
  }, [user])

  async function fetchInventoryData() {
    setLoading(true)
    try {
      if (!supabase || !user || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setProducts([])
        setInventoryLogs([])
        setLoading(false)
        return
      }

      // Fetch vendor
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
          .order('name', { ascending: true })

        setProducts(pData || [])

        // Fetch inventory logs
        const { data: logData } = await supabase
          .from('inventory_logs')
          .select('*, product:products(name)')
          .eq('vendor_id', vData.id)
          .order('created_at', { ascending: false })
          .limit(50)

        setInventoryLogs(logData || [])
      }
    } catch (err) {
      console.error('Failed to load inventory:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleAdjustStock(productId, currentStock, delta, reason = 'manual_adjustment') {
    const newStock = Math.max(0, currentStock + delta)
    try {
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase
          .from('products')
          .update({ stock: newStock })
          .eq('id', productId)

        // Log adjustment
        await supabase.from('inventory_logs').insert({
          product_id: productId,
          change_amount: delta,
          previous_stock: currentStock,
          new_stock: newStock,
          reason,
        })
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
      )

      toast.success(`Stock updated to ${newStock} units`)
    } catch (err) {
      toast.error('Failed to update stock')
    }
  }

  const toggleVariants = (id) => {
    setExpandedVariants((prev) => ({ ...prev, [id]: !prev[id] }))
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

  // KPI Calculations
  const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0)
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= (p.low_stock_threshold || 5)).length
  const outOfStockCount = products.filter((p) => (p.stock || 0) === 0).length

  return (
    <div className="min-h-screen bg-[#F5F6F2] flex">
      <VendorSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#18241E]">
              Inventory Management
            </h1>
            <p className="text-xs text-[#5E6E65]">
              Real-time stock tracking, variant levels, threshold alerts, and audit history logs.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="btn-primary py-2 px-5 text-xs rounded-full flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add New SKU
            </Link>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#5E6E65]">Total Tracked SKUs</span>
              <Boxes className="w-4 h-4 text-[#254336]" />
            </div>
            <p className="text-2xl font-bold font-serif text-[#18241E]">{products.length}</p>
            <p className="text-[11px] text-[#5E6E65] mt-1">{totalStockUnits} total units in stock</p>
          </div>

          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#5E6E65]">Low Stock Alerts</span>
              <AlertTriangle className="w-4 h-4 text-[#E5A852]" />
            </div>
            <p className="text-2xl font-bold font-serif text-[#E5A852]">{lowStockCount}</p>
            <p className="text-[11px] text-[#5E6E65] mt-1">Under 5 units remaining</p>
          </div>

          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#5E6E65]">Out of Stock</span>
              <XCircle className="w-4 h-4 text-[#DC2626]" />
            </div>
            <p className="text-2xl font-bold font-serif text-[#DC2626]">{outOfStockCount}</p>
            <p className="text-[11px] text-[#5E6E65] mt-1">Automatic purchase disabled</p>
          </div>

          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#5E6E65]">Inventory Health</span>
              <CheckCircle2 className="w-4 h-4 text-[#254336]" />
            </div>
            <p className="text-2xl font-bold font-serif text-[#254336]">
              {products.length > 0
                ? `${Math.round(((products.length - outOfStockCount) / products.length) * 100)}%`
                : '100%'}
            </p>
            <p className="text-[11px] text-[#5E6E65] mt-1">Catalog in-stock ratio</p>
          </div>
        </div>

        {/* View Switcher: Items vs History Log */}
        <div className="flex items-center gap-3 mb-6 border-b border-[#E2E5DF] pb-3">
          <button
            onClick={() => setActiveTab('items')}
            className={`text-xs font-bold pb-1 transition-all flex items-center gap-1.5 ${
              activeTab === 'items'
                ? 'text-[#254336] border-b-2 border-[#254336]'
                : 'text-[#5E6E65] hover:text-[#18241E]'
            }`}
          >
            <Boxes className="w-4 h-4" /> Stock Control Table ({products.length})
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`text-xs font-bold pb-1 transition-all flex items-center gap-1.5 ${
              activeTab === 'logs'
                ? 'text-[#254336] border-b-2 border-[#254336]'
                : 'text-[#5E6E65] hover:text-[#18241E]'
            }`}
          >
            <History className="w-4 h-4" /> Stock History Audit Log ({inventoryLogs.length})
          </button>
        </div>

        {activeTab === 'items' ? (
          /* ── 1. Stock Control Table ── */
          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-5 shadow-sm space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
                {['all', 'in', 'low', 'out'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterTab(t)}
                    className={`text-xs px-3.5 py-1.5 rounded-full capitalize font-semibold transition-all ${
                      filterTab === t
                        ? 'bg-[#254336] text-white'
                        : 'bg-[#F5F6F2] text-[#5E6E65] hover:text-[#18241E]'
                    }`}
                  >
                    {t === 'all' && `All Items (${products.length})`}
                    {t === 'in' && 'In Stock'}
                    {t === 'low' && `Low Stock (${lowStockCount})`}
                    {t === 'out' && `Out of Stock (${outOfStockCount})`}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Filter by product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F5F6F2] border border-[#E2E5DF] rounded-full py-1.5 pl-8 pr-3 text-xs text-[#18241E] focus:outline-none focus:border-[#254336]"
                />
                <Search className="w-3.5 h-3.5 text-[#5E6E65] absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Table */}
            {filteredProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#18241E]">
                  <thead className="bg-[#F5F6F2] text-[#5E6E65] uppercase text-[10px] tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4 rounded-l-xl">Product / SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-center">Current Stock</th>
                      <th className="py-3 px-4 text-right rounded-r-xl">Quick Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E5DF]">
                    {filteredProducts.map((p) => {
                      const isLow = p.stock > 0 && p.stock <= (p.low_stock_threshold || 5)
                      const isOut = p.stock === 0
                      const hasVariants = p.variants && Array.isArray(p.variants) && p.variants.length > 0

                      return (
                        <tr key={p.id} className="hover:bg-[#F5F6F2]/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-[#F5F6F2] overflow-hidden flex-shrink-0 flex items-center justify-center border border-[#E2E5DF]">
                                {p.image_url ? (
                                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                ) : (
                                  <Package className="w-4 h-4 text-[#5E6E65]" />
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-[#18241E]">{p.name}</p>
                                {hasVariants && (
                                  <button
                                    onClick={() => toggleVariants(p.id)}
                                    className="text-[10px] text-[#254336] font-medium flex items-center gap-0.5 mt-0.5 hover:underline"
                                  >
                                    {p.variants.length} Variants {expandedVariants[p.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-[#5E6E65]">{p.category || 'General'}</td>

                          <td className="py-3.5 px-4 font-bold">{formatPrice(p.price)}</td>

                          <td className="py-3.5 px-4">
                            {isOut ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] bg-[#FEF2F2] px-2.5 py-0.5 rounded-full">
                                <XCircle className="w-3 h-3" /> Out of Stock
                              </span>
                            ) : isLow ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E5A852] bg-[#FDF5E9] px-2.5 py-0.5 rounded-full">
                                <AlertTriangle className="w-3 h-3" /> Low Stock ({p.stock})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#254336] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" /> In Stock
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-center font-bold text-sm">
                            {p.stock} units
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleAdjustStock(p.id, p.stock, -1, 'decrement')}
                                disabled={p.stock <= 0}
                                className="w-7 h-7 rounded-lg border border-[#E2E5DF] flex items-center justify-center text-[#5E6E65] hover:bg-white hover:text-red-600 disabled:opacity-40"
                                title="Reduce stock by 1"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleAdjustStock(p.id, p.stock, 1, 'manual_restock')}
                                className="w-7 h-7 rounded-lg border border-[#E2E5DF] flex items-center justify-center text-[#5E6E65] hover:bg-white hover:text-[#254336]"
                                title="Increase stock by 1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleAdjustStock(p.id, p.stock, 10, 'bulk_restock')}
                                className="px-2 py-1 text-[10px] font-bold rounded-lg bg-[#E8ECE7] text-[#254336] hover:bg-[#DDE5DE]"
                                title="Restock +10 units"
                              >
                                +10
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Boxes className="w-12 h-12 text-[#5E6E65] opacity-30 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-[#18241E] mb-1">
                  No Inventory Items Found
                </h3>
                <p className="text-xs text-[#5E6E65] mb-4">
                  Add products to your catalog to start tracking real-time stock levels.
                </p>
                <Link
                  to={ROUTES.VENDOR_ADD_PRODUCT}
                  className="btn-primary py-2 px-5 text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add First Product
                </Link>
              </div>
            )}
          </div>
        ) : (
          /* ── 2. Stock History Audit Log ── */
          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold font-serif text-[#18241E]">
                Stock History Audit Log
              </h2>
              <p className="text-xs text-[#5E6E65]">
                Complete audit trail of every inventory change (orders placed, cancellations restocked, manual counts).
              </p>
            </div>

            {inventoryLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#18241E]">
                  <thead className="bg-[#F5F6F2] text-[#5E6E65] uppercase text-[10px] tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4 rounded-l-xl">Timestamp</th>
                      <th className="py-3 px-4">Product Name</th>
                      <th className="py-3 px-4">Change</th>
                      <th className="py-3 px-4">Stock Transition</th>
                      <th className="py-3 px-4 rounded-r-xl">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E5DF]">
                    {inventoryLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#F5F6F2]/50">
                        <td className="py-3 px-4 text-[#5E6E65] font-mono text-[11px]">
                          {new Date(log.created_at).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#18241E]">
                          {log.product?.name || 'Product'}
                        </td>
                        <td className="py-3 px-4 font-bold">
                          {log.change_amount > 0 ? (
                            <span className="text-green-600">+{log.change_amount}</span>
                          ) : (
                            <span className="text-red-600">{log.change_amount}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#5E6E65]">
                          {log.previous_stock ?? '—'} &rarr; <span className="font-bold text-[#18241E]">{log.new_stock ?? '—'}</span>
                        </td>
                        <td className="py-3 px-4 capitalize text-xs">
                          {log.reason?.replace(/_/g, ' ') || 'Adjustment'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <History className="w-12 h-12 text-[#5E6E65] opacity-30 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-[#18241E] mb-1">
                  No Inventory Logs Yet
                </h3>
                <p className="text-xs text-[#5E6E65]">
                  Every purchase, return, and stock adjustment will be permanently recorded here.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
