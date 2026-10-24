import { useState, useEffect } from 'react'
import {
  Package, Truck, CheckCircle2, Clock, MapPin, Search, Filter,
  Phone, Store, ClipboardList, ArrowLeft, X, Check, XCircle,
  Calendar, ChevronDown, Eye, FileText, ShoppingBag, ArrowRight
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import {
  StatusBadge, Tabs, DateRangePicker, Pagination, EmptyState
} from '@/components/ui'
import { TableRowSkeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function VendorOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // Filtering & Pagination
  const [activeTab, setActiveTab] = useState('All') // 'All' | 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled'
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [dateRange, setDateRange] = useState({ start: null, end: null })
  const pageSize = 10

  // Drawer
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [user])

  // Realtime subscription for incoming vendor orders
  useEffect(() => {
    if (!user || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
      return
    }

    const channel = supabase
      .channel('vendor-live-incoming-orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          toast.success(`🔔 New Customer Order Received! #${payload.new?.id?.slice(0, 8)}`, { duration: 5000 })
          fetchOrders()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      if (!user) {
        setLoading(false)
        return
      }

      const { data: vData } = await supabase
        .from('vendors')
        .select('id')
        .eq('profile_id', user.id)
        .single()

      if (vData) {
        const { data: oData } = await supabase
          .from('order_items')
          .select('*, order:orders(*), product:products(*)')
          .eq('vendor_id', vData.id)
          .order('created_at', { ascending: false })

        setOrders(oData || [])
      }
    } catch {
      // safe fallback
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingStatus(true)
    try {
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase
          .from('orders')
          .update({ status: newStatus })
          .eq('id', orderId)
      }
      toast.success(`Order status updated to "${newStatus}"`)
      if (selectedOrder) {
        setSelectedOrder({
          ...selectedOrder,
          order: { ...selectedOrder.order, status: newStatus },
        })
      }
      fetchOrders()
    } catch {
      toast.error('Failed to update order status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  // Count tab badges
  const counts = {
    All: orders.length,
    Pending: orders.filter((o) => (o.order?.status || 'pending').toLowerCase() === 'pending').length,
    Shipped: orders.filter((o) => ['shipped', 'out_for_delivery'].includes((o.order?.status || '').toLowerCase())).length,
    Delivered: orders.filter((o) => (o.order?.status || '').toLowerCase() === 'delivered').length,
    Cancelled: orders.filter((o) => (o.order?.status || '').toLowerCase() === 'cancelled').length,
  }

  const tabs = [
    { label: 'All', value: 'All', count: counts.All },
    { label: 'Pending', value: 'Pending', count: counts.Pending },
    { label: 'Shipped', value: 'Shipped', count: counts.Shipped },
    { label: 'Delivered', value: 'Delivered', count: counts.Delivered },
    { label: 'Cancelled', value: 'Cancelled', count: counts.Cancelled },
  ]

  // Filtered & Sorted
  const filtered = orders.filter((o) => {
    const status = (o.order?.status || 'pending').toLowerCase()

    if (activeTab === 'Pending' && status !== 'pending') return false
    if (activeTab === 'Shipped' && !['shipped', 'out_for_delivery'].includes(status)) return false
    if (activeTab === 'Delivered' && status !== 'delivered') return false
    if (activeTab === 'Cancelled' && status !== 'cancelled') return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const orderId = (o.order?.order_number || o.order_id || '').toLowerCase()
      const prodName = (o.product?.name || '').toLowerCase()
      const cust = (o.order?.customer_name || '').toLowerCase()
      if (!orderId.includes(q) && !prodName.includes(q) && !cust.includes(q)) return false
    }

    return true
  }).sort((a, b) => {
    if (sortBy === 'amount_desc') return (b.total_price || 0) - (a.total_price || 0)
    if (sortBy === 'amount_asc') return (a.total_price || 0) - (b.total_price || 0)
    return new Date(b.created_at || 0) - new Date(a.created_at || 0)
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paginatedOrders = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <div className="space-y-6 max-w-[1280px]">

      {/* ── Title & Subtitle ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            Orders
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            Track and manage your customer orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
        </div>
      </div>

      {/* ── Tabs with Counts ── */}
      <div className="flex border-b border-[#E2DCCB] gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setActiveTab(tab.value)
              setCurrentPage(1)
            }}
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

      {/* ── Search & Sort Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7A70]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Search by order ID, product name, or customer..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E2DCCB] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-[#6B7A70] whitespace-nowrap">Sort:</span>
          <div className="relative flex-1 sm:flex-none">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none w-full sm:w-48 py-2 pl-3 pr-8 rounded-xl bg-[#FAF8F2] border border-[#E2DCCB] text-xs font-bold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#6B8F71] cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="amount_desc">Amount: High to Low</option>
              <option value="amount_asc">Amount: Low to High</option>
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ── Order Rows Table ── */}
      <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl overflow-hidden shadow-soft">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <TableRowSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <ShoppingBag size={40} className="mx-auto text-[#6B7A70]/50" />
            <p className="font-serif font-bold text-base text-[#1F2A24]">
              {orders.length === 0 ? 'No orders yet' : 'No orders matching filter'}
            </p>
            <p className="text-xs text-[#6B7A70] max-w-sm mx-auto">
              {orders.length === 0
                ? 'When buyers purchase products from your storefront, orders will appear here in real-time.'
                : 'Try switching status tabs or clearing search filters to see all customer purchases.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2DCCB] text-[#6B7A70] font-bold uppercase tracking-wider text-[10px] bg-[#E8E0CC]/30">
                  <th className="py-3.5 px-4">Order ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Items Summary</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DCCB]/60">
                {paginatedOrders.map((ord) => {
                  const rawOrder = ord.order || {}
                  const orderId = rawOrder.order_number || ord.order_id?.slice(0, 8) || ord.id?.slice(0, 8)
                  const custName = rawOrder.customer_name || 'Neighborhood Shopper'
                  const itemSummary = `${ord.product?.name || 'Artisanal item'} (x${ord.quantity || 1})`
                  const statusStr = rawOrder.status || 'pending'

                  return (
                    <tr key={ord.id} className="hover:bg-[#E8E0CC]/20 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#254336]">#{orderId}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#1F2A24]">{custName}</td>
                      <td className="py-3.5 px-4 text-[#6B7A70] truncate max-w-xs">{itemSummary}</td>
                      <td className="py-3.5 px-4 font-serif font-bold text-[#1F2A24]">
                        {formatPrice(ord.total_price || (ord.unit_price || 0) * (ord.quantity || 1))}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={statusStr} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-[#6B7A70] whitespace-nowrap">
                        {new Date(ord.created_at || Date.now()).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short'
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(ord)
                            setDrawerOpen(true)
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#254336] text-white font-bold text-[11px] hover:bg-[#1D362B] transition-colors shadow-2xs cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#E2DCCB] flex justify-center">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* ── Order Detail Drawer with Status Actions ── */}
      {drawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />

          <div className="relative w-full max-w-md bg-[#FAF8F2] border-l border-[#E2DCCB] h-full shadow-lift p-6 flex flex-col justify-between overflow-y-auto z-10 animate-slide-left">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                    Order #{selectedOrder.order?.order_number || selectedOrder.order_id?.slice(0, 8)}
                  </h3>
                  <p className="text-[11px] text-[#6B7A70]">
                    Placed {new Date(selectedOrder.created_at || Date.now()).toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Status Pill */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#E2DCCB]">
                <span className="text-xs font-bold text-[#6B7A70]">Current Status:</span>
                <StatusBadge status={selectedOrder.order?.status || 'pending'} />
              </div>

              {/* Customer & Fulfillment Info */}
              <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB] space-y-2 text-xs">
                <p className="font-bold text-[#254336] uppercase tracking-wider text-[10px]">Customer Details</p>
                <p className="font-bold text-sm text-[#1F2A24]">{selectedOrder.order?.customer_name || 'Customer'}</p>
                <p className="text-[#6B7A70]">Delivery Address: {selectedOrder.order?.shipping_address?.addressLine || 'Standard delivery destination'}</p>
                <p className="text-[#6B7A70]">City: {selectedOrder.order?.shipping_address?.city || 'Local'}</p>
              </div>

              {/* Item Info */}
              <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB] space-y-2 text-xs">
                <p className="font-bold text-[#254336] uppercase tracking-wider text-[10px]">Item Purchased</p>
                <p className="font-bold text-[#1F2A24]">{selectedOrder.product?.name}</p>
                <div className="flex justify-between text-[#6B7A70]">
                  <span>Quantity: {selectedOrder.quantity}</span>
                  <span className="font-serif font-bold text-sm text-[#254336]">
                    {formatPrice(selectedOrder.total_price)}
                  </span>
                </div>
              </div>

              {/* ── Status Actions: Accept, Decline, Pack, Dispatch, Deliver, Cancel ── */}
              <div className="space-y-2">
                <p className="font-bold text-xs uppercase tracking-wider text-[#6B7A70]">Update Order Status</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleUpdateStatus(selectedOrder.order_id || selectedOrder.id, 'confirmed')}
                    className="py-2.5 px-3 rounded-xl bg-[#254336] text-white font-bold hover:bg-[#1D362B] transition-colors cursor-pointer"
                  >
                    Accept Order
                  </button>

                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleUpdateStatus(selectedOrder.order_id || selectedOrder.id, 'packed')}
                    className="py-2.5 px-3 rounded-xl border border-[#6B8F71] text-[#254336] font-bold hover:bg-[#E8E0CC]/50 transition-colors cursor-pointer"
                  >
                    Mark as Packed
                  </button>

                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleUpdateStatus(selectedOrder.order_id || selectedOrder.id, 'out_for_delivery')}
                    className="py-2.5 px-3 rounded-xl bg-[#6B8F71] text-white font-bold hover:bg-[#5A7C5F] transition-colors cursor-pointer"
                  >
                    Dispatch / Out for Delivery
                  </button>

                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleUpdateStatus(selectedOrder.order_id || selectedOrder.id, 'delivered')}
                    className="py-2.5 px-3 rounded-xl bg-[#254336] text-white font-bold hover:bg-[#1D362B] transition-colors cursor-pointer"
                  >
                    Mark as Delivered
                  </button>

                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleUpdateStatus(selectedOrder.order_id || selectedOrder.id, 'cancelled')}
                    className="col-span-2 py-2.5 px-3 rounded-xl border border-[#C53030] text-[#C53030] font-bold hover:bg-[#F78B83]/15 transition-colors cursor-pointer"
                  >
                    Decline / Cancel Order
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2DCCB]">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-full py-2.5 rounded-xl border border-[#E2DCCB] text-xs font-bold text-[#6B7A70] hover:bg-white"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
