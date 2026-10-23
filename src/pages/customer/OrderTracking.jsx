import {
  Truck, CheckCircle2, Clock, MapPin, Package, ArrowLeft,
  ShieldCheck, AlertCircle, Phone, Download, RefreshCw
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import InvoiceModal from '@/components/orders/InvoiceModal'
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
          toast.success(`⚡ Order updated in real-time: ${payload.new?.status?.toUpperCase()}`)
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
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          icon={AlertCircle}
          title="Order Not Found"
          description="We could not find tracking records for the specified order identifier. Please check your order history."
          actionLabel="View All Orders"
          actionLink={ROUTES.ORDER_HISTORY}
        />
      </div>
    )
  }

  const stages = [
    { label: 'Order Confirmed', desc: 'Payment verified via Cashfree PG', done: true },
    { label: 'Order Packed', desc: 'Dispatched from vendor warehouse', done: ['shipped', 'delivered'].includes(order.status) },
    { label: 'In Transit', desc: 'Out with express courier partner', done: ['shipped', 'delivered'].includes(order.status) },
    { label: 'Delivered', desc: 'Delivered to your doorstep', done: order.status === 'delivered' },
  ]

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Order Tracking: #{order.order_number || order.id?.slice(0, 8)}
            </h1>
            <p className="text-xs text-slate-500">Live delivery milestone timeline</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setInvoiceOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Download size={13} />
              <span>Download Tax Invoice</span>
            </button>
            <Link
              to={ROUTES.ORDER_HISTORY}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Back to Orders
            </Link>
          </div>
        </div>

        {/* ── Stepper Milestone Timeline ── */}
        <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-8">
            Delivery Milestones
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
            {stages.map((stg, idx) => (
              <div key={idx} className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                  stg.done ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-400'
                }`}>
                  {stg.done ? <CheckCircle2 size={20} /> : idx + 1}
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{stg.label}</p>
                <p className="text-xs text-slate-500 max-w-xs">{stg.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Items & Destination Summary ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Items in this Package</h3>
            <div className="space-y-3">
              {order.items && order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs py-2 border-b border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.product?.images?.[0] || item.product?.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800'}
                      alt=""
                      className="w-12 h-12 rounded-lg object-cover bg-slate-100"
                    />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{item.product?.name || 'Item'}</p>
                      <p className="text-slate-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatPrice(item.total_price || item.unit_price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3 shadow-xs text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Shipping Details</h3>
            <div className="space-y-1 text-slate-600 dark:text-slate-300">
              <p className="font-bold text-slate-900 dark:text-white">
                {order.shipping_address?.name || 'Customer'}
              </p>
              <p>{order.shipping_address?.addressLine || 'MG Road'}</p>
              <p>{order.shipping_address?.city}, {order.shipping_address?.state} - {order.shipping_address?.pincode}</p>
              {order.shipping_address?.phone && <p>Phone: {order.shipping_address.phone}</p>}
            </div>
          </div>
        </div>

        {/* GST Tax Invoice Modal */}
        <InvoiceModal
          order={order}
          isOpen={invoiceOpen}
          onClose={() => setInvoiceOpen(false)}
        />

      </div>
    </div>
  )
}
