import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Package, ArrowLeft, Download, Check, ChevronRight,
  Store, HeartHandshake, FileText, ShoppingBag, AlertCircle
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { StatusBadge, EmptyState } from '@/components/ui'
import { Skeleton } from '@/components/common/Skeleton'
import InvoiceModal from '@/components/orders/InvoiceModal'
import BotanicalFlourish, { BotanicalCrest } from '@/components/common/BotanicalDecoration'
import toast from 'react-hot-toast'

export default function OrderTracking() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [invoiceOpen, setInvoiceOpen] = useState(false)

  useEffect(() => {
    fetchOrder()
  }, [id])

  // Realtime subscription for live status changes
  useEffect(() => {
    if (!id || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
      return
    }

    const channel = supabase
      .channel(`order-track-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
        (payload) => {
          toast.success(`⚡ Order updated: ${payload.new?.status?.toUpperCase()}`)
          setOrder((prev) => (prev ? { ...prev, ...payload.new } : prev))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id])

  const fetchOrder = async () => {
    setLoading(true)
    try {
      if (!id) {
        setOrder(null)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items(
            id, quantity, unit_price, total_price,
            product:products(id, name, image_url, images)
          )
        `)
        .or(`id.eq.${id},order_number.eq.${id}`)
        .single()

      if (!error && data) {
        setOrder(data)
      } else {
        setOrder(null)
      }
    } catch {
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-6 w-48 rounded" />
        <Skeleton className="h-40 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Order Not Found"
          description="We could not locate this order identifier. Please check your order history."
          actionLabel="View All Orders"
          actionLink={ROUTES.ORDER_HISTORY}
        />
      </div>
    )
  }

  // 4 Horizontal Timeline Stages
  const orderStatus = (order.status || 'pending').toLowerCase()
  const stages = [
    { label: 'Order Placed', done: true },
    { label: 'Packed', done: ['packed', 'shipped', 'out_for_delivery', 'delivered'].includes(orderStatus) },
    { label: 'Out for Delivery', done: ['out_for_delivery', 'delivered'].includes(orderStatus) },
    { label: 'Delivered', done: orderStatus === 'delivered' },
  ]

  const items = Array.isArray(order.items) ? order.items : []
  const orderNumber = order.order_number || order.id?.slice(0, 8) || 'ORD-9821'

  return (
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-8">

        {/* ── Breadcrumb ── */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B7A70]">
          <Link to={ROUTES.CUSTOMER_HOME} className="hover:text-[#254336] transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link to={ROUTES.ORDER_HISTORY} className="hover:text-[#254336] transition-colors">Orders</Link>
          <ChevronRight size={12} />
          <span className="font-bold text-[#1F2A24]">#{orderNumber}</span>
        </nav>

        {/* ── Order Header: Order Number, Status Pill, Expected Date ── */}
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                Order #{orderNumber}
              </h1>
              <StatusBadge status={orderStatus} />
            </div>
            <p className="text-xs text-[#6B7A70]">
              Placed on {new Date(order.created_at || Date.now()).toLocaleDateString('en-IN', {
                year: 'numeric', month: 'long', day: 'numeric'
              })}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1">
            <span className="text-xs font-semibold text-[#6B7A70]">Estimated Delivery</span>
            <span className="font-serif text-base sm:text-lg font-bold text-[#254336]">
              {order.expected_delivery_date || 'Within 24-48 Hours'}
            </span>
          </div>
        </div>

        {/* ── Horizontal Timeline (Order Placed, Packed, Out for Delivery, Delivered) ── */}
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#6B7A70]">
            Order Progress
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative">
            {stages.map((stage, idx) => (
              <div key={stage.label} className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  stage.done
                    ? 'bg-[#254336] text-white shadow-xs'
                    : 'bg-[#F4F1E8] text-[#6B7A70] border border-[#E2DCCB]'
                }`}>
                  {stage.done ? <Check size={16} /> : idx + 1}
                </div>
                <div>
                  <p className={`text-xs font-bold ${stage.done ? 'text-[#1F2A24]' : 'text-[#6B7A70]'}`}>
                    {stage.label}
                  </p>
                  <p className="text-[10px] text-[#6B7A70]">
                    {stage.done ? 'Milestone Complete' : 'Pending dispatch'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── "Items in this order" with "View Invoice" Button ── */}
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1F2A24]">
              Items in this Order ({items.length})
            </h2>

            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <FileText size={14} />
              <span>View Invoice</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item) => {
              const prod = item.product || {}
              const rawImg = Array.isArray(prod.images) && prod.images.length > 0 ? prod.images[0] : prod.image_url

              return (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#E2DCCB] gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F4F1E8] border border-[#E2DCCB] shrink-0">
                      {rawImg ? (
                        <img src={rawImg} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#E8E0CC]/50" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-xs sm:text-sm text-[#1F2A24] line-clamp-1">
                        {prod.name || 'Artisanal Product'}
                      </p>
                      <p className="text-[11px] text-[#6B7A70]">Quantity: {item.quantity}</p>
                    </div>
                  </div>

                  <span className="font-serif font-bold text-sm sm:text-base text-[#254336]">
                    {formatPrice(item.total_price || (item.unit_price || 0) * (item.quantity || 1))}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="pt-4 border-t border-[#E2DCCB] flex justify-between items-baseline text-sm sm:text-base font-bold text-[#1F2A24]">
            <span>Total Order Value</span>
            <span className="font-serif text-xl text-[#254336]">{formatPrice(order.total_amount || 0)}</span>
          </div>
        </div>

        {/* ── Soft Green Card: "Thank you for supporting local businesses!" ── */}
        <div className="relative rounded-3xl bg-[#E8E0CC]/50 border border-[#E2DCCB] p-6 sm:p-8 overflow-hidden shadow-soft flex flex-col sm:flex-row items-center gap-5">
          <BotanicalFlourish position="top-right" opacity={0.2} />

          <div className="w-12 h-12 rounded-full bg-[#254336] text-white flex items-center justify-center shrink-0 shadow-xs">
            <HeartHandshake size={24} />
          </div>

          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#254336]">
              Thank you for supporting local businesses!
            </h3>
            <p className="text-xs text-[#6B7A70] leading-relaxed max-w-xl">
              Your purchase directly fuels neighborhood makers, preserves traditional craftsmanship, and helps local Indian retailers grow sustainably.
            </p>
          </div>
        </div>

      </div>

      {/* ── Invoice Modal ── */}
      {invoiceOpen && (
        <InvoiceModal order={order} onClose={() => setInvoiceOpen(false)} />
      )}
    </div>
  )
}
