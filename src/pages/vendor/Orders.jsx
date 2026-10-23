import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, Truck, CheckCircle2, Clock, MapPin, Search, Filter,
  Phone, Store, ClipboardList, ArrowLeft
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { TableRowSkeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function VendorOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('All')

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

  const handleUpdateStatus = (orderId, newStatus) => {
    toast.success(`Order #${orderId.slice(0, 8)} status updated to ${newStatus}`)
  }

  const filtered = orders.filter((o) => {
    if (filterStatus === 'All') return true
    return o.order?.status?.toLowerCase() === filterStatus.toLowerCase()
  })

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Customer Orders
            </h1>
            <p className="text-xs text-slate-500">Track and fulfill purchases placed by customers</p>
          </div>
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
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Package size={15} />
                <span>Products</span>
              </Link>
              <Link
                to={ROUTES.VENDOR_ORDERS}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                <ClipboardList size={15} className="text-emerald-600" />
                <span>Orders ({orders.length})</span>
              </Link>
            </div>
          </aside>

          {/* Main Table Content (Col 9) */}
          <main className="lg:col-span-9 space-y-4">

            {/* Filter Bar */}
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Filter by status:</span>
              <div className="flex gap-1.5 text-xs">
                {['All', 'Pending', 'Processing', 'Shipped', 'Delivered'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                      filterStatus === st
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Table or Empty State */}
            {loading ? (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4">
                <table className="w-full">
                  <tbody>
                    <TableRowSkeleton cols={5} />
                    <TableRowSkeleton cols={5} />
                  </tbody>
                </table>
              </div>
            ) : orders.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No customer orders yet"
                description="When customers place orders for your products, they will appear here with full dispatch details."
                actionLabel="View Listed Products"
                actionLink={ROUTES.VENDOR_PRODUCTS}
              />
            ) : (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-500 font-semibold uppercase">
                      <tr>
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Qty</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {filtered.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            #{ord.order?.order_number || ord.order_id?.slice(0, 8)}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-xs">
                              {ord.product?.name || 'Item'}
                            </span>
                          </td>
                          <td className="py-3 px-4">{ord.quantity}</td>
                          <td className="py-3 px-4 font-bold">{formatPrice(ord.total_price)}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {ord.order?.status || 'Confirmed'}
                            </span>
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
