import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ChevronRight, Truck, CheckCircle2, Clock,
  ArrowUpRight, Download, ArrowLeft, ShieldCheck, User, Heart, AlertCircle
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import InvoiceModal from '@/components/orders/InvoiceModal'
import toast from 'react-hot-toast'

export default function OrderHistory() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null)
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [user])

  // Realtime subscription for live order status updates
  useEffect(() => {
    if (!user || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
      return
    }

    const channel = supabase
      .channel('customer-live-orders')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `customer_id=eq.${user.id}` },
        (payload) => {
          toast.success(`📦 Order status updated: ${payload.new?.status?.toUpperCase()}`)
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
      if (!user || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setOrders([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items(
            id, quantity, unit_price, total_price,
            product:products(id, name, image_url, images, category)
          )
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false })

      if (!error && Array.isArray(data)) {
        setOrders(data)
      } else {
        setOrders([])
      }
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return { label: 'Delivered', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' }
      case 'shipped':
      case 'in_transit':
        return { label: 'In Transit', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' }
      case 'paid':
      case 'processing':
        return { label: 'Processing', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' }
      default:
        return { label: status || 'Pending', color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' }
    }
  }

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              My Orders
            </h1>
            <p className="text-xs text-slate-500">Track and manage past purchases and deliveries</p>
          </div>
          <Link
            to={ROUTES.CUSTOMER_HOME}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Continue Shopping
          </Link>
        </div>

        {/* ── Grid with Account Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Account Sidebar (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-1 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Account Navigation</p>
              <Link
                to={ROUTES.CUSTOMER_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <User size={15} />
                <span>My Profile</span>
              </Link>
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                <Package size={15} />
                <span>My Orders</span>
              </Link>
              <Link
                to={ROUTES.WISHLIST}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Heart size={15} />
                <span>My Wishlist</span>
              </Link>
            </div>
          </aside>

          {/* Main Orders List (Col 9) */}
          <main className="lg:col-span-9 space-y-4">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-40 w-full rounded-2xl" />
                <Skeleton className="h-40 w-full rounded-2xl" />
              </div>
            ) : orders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders yet"
                description="You haven’t placed any orders yet. Discover trending products from verified vendors and start shopping."
                actionLabel="Start Shopping"
                actionLink={ROUTES.CUSTOMER_HOME}
              />
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const badge = getStatusBadge(order.status)
                  const dateFormatted = order.created_at
                    ? new Date(order.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Recent'

                  return (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4 shadow-xs"
                    >
                      {/* Order Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/5 text-xs">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">Order #{order.order_number || order.id?.slice(0, 8)}</span>
                          <span className="text-slate-400 mx-2">·</span>
                          <span className="text-slate-500">Placed on {dateFormatted}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badge.color}`}>
                            {badge.label}
                          </span>
                          <Link
                            to={ROUTES.ORDER_TRACKING.replace(':id', order.id)}
                            className="text-emerald-600 font-semibold hover:underline flex items-center gap-1"
                          >
                            <span>Track</span>
                            <ChevronRight size={14} />
                          </Link>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="space-y-3">
                        {order.items && order.items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-4 text-xs">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.product?.images?.[0] || item.product?.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800'}
                                alt=""
                                className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                              />
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white line-clamp-1">
                                  {item.product?.name || 'Item'}
                                </p>
                                <p className="text-slate-400">Qty: {item.quantity}</p>
                              </div>
                            </div>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {formatPrice(item.total_price || item.unit_price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Order Footer & Timeline status & Invoice Download */}
                      <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Truck size={14} className="text-emerald-600" />
                            <span>Status: {badge.label}</span>
                          </span>
                          <button
                            onClick={() => {
                              setSelectedInvoiceOrder(order)
                              setInvoiceModalOpen(true)
                            }}
                            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-emerald-600 font-semibold cursor-pointer border border-slate-200 dark:border-white/10 px-2.5 py-1 rounded-lg"
                          >
                            <Download size={12} />
                            <span>GST Invoice</span>
                          </button>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 mr-2">Total Paid:</span>
                          <span className="text-base font-bold text-slate-900 dark:text-white">
                            {formatPrice(order.total_amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </main>

        </div>

        {/* GST Invoice Modal */}
        <InvoiceModal
          order={selectedInvoiceOrder}
          isOpen={invoiceModalOpen}
          onClose={() => setInvoiceModalOpen(false)}
        />

      </div>
    </div>
  )
}
