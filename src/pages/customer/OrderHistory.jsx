import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ChevronRight, FileText, ArrowRight,
  ShieldCheck, ArrowLeft, Heart, AlertCircle, Clock
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { StatusBadge, EmptyState } from '@/components/ui'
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

  const handleOpenInvoice = (order) => {
    setSelectedInvoiceOrder(order)
    setInvoiceModalOpen(true)
  }

  return (
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-8">

        {/* ── Breadcrumb ── */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B7A70]">
          <Link to={ROUTES.CUSTOMER_HOME} className="hover:text-[#254336] transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link to={ROUTES.CUSTOMER_DASHBOARD} className="hover:text-[#254336] transition-colors">Profile</Link>
          <ChevronRight size={12} />
          <span className="font-bold text-[#1F2A24]">My Orders</span>
        </nav>

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Order History
            </h1>
            <p className="text-xs text-[#6B7A70] mt-0.5">
              Review and track your purchases from local stores
            </p>
          </div>

          <Link
            to={ROUTES.CUSTOMER_HOME}
            className="text-xs font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Back to Shopping</span>
          </Link>
        </div>

        {/* ── Orders List ── */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-6 rounded-3xl bg-[#FAF8F2] border border-[#E2DCCB] space-y-3">
                <Skeleton className="h-6 w-48 rounded" />
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-8 w-32 rounded-xl" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders placed yet"
            description="You haven’t ordered anything yet. Browse our neighborhood artisans and local grocers to find great products."
            actionLabel="Explore Marketplace"
            actionLink={ROUTES.CUSTOMER_HOME}
          />
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const orderNum = order.order_number || order.id?.slice(0, 8)
              const items = Array.isArray(order.items) ? order.items : []
              const statusStr = order.status || 'pending'

              return (
                <div
                  key={order.id}
                  className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2DCCB]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-serif text-lg font-bold text-[#1F2A24]">
                          Order #{orderNum}
                        </span>
                        <StatusBadge status={statusStr} />
                      </div>
                      <p className="text-xs text-[#6B7A70]">
                        Placed on {new Date(order.created_at || Date.now()).toLocaleDateString('en-IN', {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenInvoice(order)}
                        className="px-3.5 py-1.5 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold text-[#1F2A24] hover:bg-[#FAF8F2] transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <FileText size={13} className="text-[#6B8F71]" />
                        <span>Invoice</span>
                      </button>

                      <Link
                        to={`/orders/${order.id}`}
                        className="px-4 py-1.5 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors flex items-center gap-1.5 shadow-xs"
                      >
                        <span>Track</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>

                  {/* Items in Order */}
                  <div className="space-y-3">
                    {items.map((item) => {
                      const prod = item.product || {}
                      const rawImg = Array.isArray(prod.images) && prod.images.length > 0 ? prod.images[0] : prod.image_url

                      return (
                        <div key={item.id} className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-white border border-[#E2DCCB]">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F4F1E8] border border-[#E2DCCB] shrink-0">
                              {rawImg ? (
                                <img src={rawImg} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-[#E8E0CC]/50" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-xs sm:text-sm text-[#1F2A24] line-clamp-1">
                                {prod.name || 'Artisanal item'}
                              </p>
                              <p className="text-[11px] text-[#6B7A70]">Qty: {item.quantity}</p>
                            </div>
                          </div>

                          <span className="font-serif font-bold text-xs sm:text-sm text-[#254336] shrink-0">
                            {formatPrice(item.total_price || (item.unit_price || 0) * (item.quantity || 1))}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="pt-2 flex justify-between items-baseline text-xs font-bold">
                    <span className="text-[#6B7A70]">Total Paid via Cashfree</span>
                    <span className="font-serif text-base text-[#254336]">{formatPrice(order.total_amount || 0)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

      </div>

      {invoiceModalOpen && selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setInvoiceModalOpen(false)}
        />
      )}
    </div>
  )
}
