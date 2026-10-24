import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ShoppingBag, DollarSign, TrendingUp, Plus,
  Store, ShieldCheck, ArrowRight, ArrowUpRight, AlertTriangle,
  Clock, CheckCircle2, Sparkles, ExternalLink, QrCode
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { StatCard, StatusBadge, EmptyState } from '@/components/ui'
import { Skeleton } from '@/components/common/Skeleton'
import BotanicalFlourish, { BotanicalCrest } from '@/components/common/BotanicalDecoration'
import CouponManager from '@/components/vendor/CouponManager'
import ShopkeeperOnboarding from '@/components/vendor/ShopkeeperOnboarding'

export default function VendorDashboard() {
  const { user, profile } = useAuth()
  const [vendorData, setVendorData] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVendorDetails()
  }, [user])

  const fetchVendorDetails = async () => {
    setLoading(true)
    try {
      if (!user) {
        setLoading(false)
        return
      }

      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setProducts([])
        setOrders([])
        setLoading(false)
        return
      }

      // Fetch vendor record
      const { data: vData } = await supabase
        .from('vendors')
        .select('*')
        .eq('profile_id', user.id)
        .single()

      if (vData) {
        setVendorData(vData)

        // Fetch products
        const { data: pData } = await supabase
          .from('products')
          .select('*')
          .eq('vendor_id', vData.id)

        setProducts(pData || [])

        // Fetch orders for this vendor
        const { data: oData } = await supabase
          .from('order_items')
          .select('*, order:orders(*), product:products(*)')
          .eq('vendor_id', vData.id)
          .order('created_at', { ascending: false })

        setOrders(oData || [])
      }
    } catch {
      // fallback safe
    } finally {
      setLoading(false)
    }
  }

  const vendorName = vendorData?.business_name || profile?.full_name || 'Store Owner'
  const shopSlug = vendorData?.slug || vendorData?.vendor_id || vendorData?.id

  // Computations
  const totalSales = orders.reduce((acc, o) => acc + (o.total_price || 0), 0)
  const pendingOrders = orders.filter((o) => (o.order?.status || 'pending').toLowerCase() === 'pending')
  const lowStockProducts = products.filter((p) => p.stock !== undefined && p.stock <= (p.low_stock_threshold || 5))

  const hasSalesData = orders.length > 0

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-[1280px]">

      {/* ── 1. Welcome Banner Card ── */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[#254336] via-[#2E5042] to-[#254336] text-white p-6 sm:p-8 overflow-hidden shadow-soft border border-[#254336]">
        <BotanicalFlourish position="top-right" opacity={0.2} />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8E0CC]/15 text-[#E8E0CC] border border-[#E8E0CC]/20 backdrop-blur-xs">
              <Sparkles size={13} className="text-[#6B8F71]" />
              <span>Vendor Portal • Go Grab Marketplace</span>
            </span>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF8F2]">
              Welcome back, {vendorName}!
            </h1>

            <p className="text-xs sm:text-sm text-[#FAF8F2]/80 leading-relaxed font-normal">
              {hasSalesData
                ? `Your store is performing well. You have processed ${orders.length} customer orders with 100% payout security.`
                : "Let's get your store ready to receive customer orders from buyers across your city and across India."}
            </p>

            {!hasSalesData && (
              <div className="pt-2 flex flex-wrap gap-2 text-xs">
                <span className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
                  products.length > 0 ? 'bg-emerald-800 text-emerald-200' : 'bg-white/10 text-white/70'
                }`}>
                  <CheckCircle2 size={13} /> Add first product
                </span>
                <span className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
                  vendorData?.offers_pickup || vendorData?.offers_delivery ? 'bg-emerald-800 text-emerald-200' : 'bg-white/10 text-white/70'
                }`}>
                  <CheckCircle2 size={13} /> Setup fulfillment
                </span>
                <span className="px-2.5 py-1 rounded-full flex items-center gap-1.5 bg-white/10 text-white/70">
                  <CheckCircle2 size={13} /> Ready for buyers
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {shopSlug && (
              <Link
                to={`/shop/${shopSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-4 rounded-xl border border-[#FAF8F2] text-[#FAF8F2] hover:bg-white/10 transition-colors text-xs font-bold flex items-center gap-1.5 shadow-2xs"
              >
                <span>View Store</span>
                <ExternalLink size={13} />
              </Link>
            )}

            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="py-2.5 px-4 rounded-xl bg-[#E8E0CC] hover:bg-white text-[#254336] transition-colors text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Plus size={15} />
              <span>Add Product</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2. Four StatCards (Total Sales, Total Orders, Low Stock, Pending Orders) ── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Total Sales */}
        <StatCard
          label="Total Sales"
          value={formatPrice(totalSales)}
          icon={DollarSign}
          iconColor="#254336"
        />

        {/* Stat 2: Total Orders */}
        <StatCard
          label="Total Orders"
          value={orders.length}
          icon={ShoppingBag}
          iconColor="#6B8F71"
        />

        {/* Stat 3: Low Stock Items */}
        <StatCard
          label="Low Stock Items"
          value={lowStockProducts.length}
          icon={AlertTriangle}
          iconColor={lowStockProducts.length > 0 ? '#C53030' : '#6B8F71'}
          actionText="View Details"
          actionUrl={ROUTES.VENDOR_INVENTORY}
        />

        {/* Stat 4: Pending Orders */}
        <StatCard
          label="Pending Orders"
          value={pendingOrders.length}
          icon={Clock}
          iconColor={pendingOrders.length > 0 ? '#D9A467' : '#6B8F71'}
          actionText="View Orders"
          actionUrl={ROUTES.VENDOR_ORDERS}
        />
      </section>

      {/* ── 3. Main Split Section: Recent Orders Table + Right-Side Tips Card ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Column: Recent Orders Table (Col 8) */}
        <div className="lg:col-span-8 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1F2A24]">
                Recent Orders
              </h2>
              <p className="text-xs text-[#6B7A70] mt-0.5">Customer purchases waiting for fulfillment</p>
            </div>

            <Link
              to={ROUTES.VENDOR_ORDERS}
              className="text-xs font-bold text-[#254336] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <ShoppingBag size={36} className="mx-auto text-[#6B7A70]/50" />
              <p className="font-serif font-bold text-sm text-[#1F2A24]">No customer orders yet</p>
              <p className="text-xs text-[#6B7A70] max-w-sm mx-auto">
                Once customers order from your storefront, orders will appear in real time with quick dispatch actions.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2DCCB] text-[#6B7A70] font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-2">Order ID</th>
                    <th className="py-2.5 px-2">Product</th>
                    <th className="py-2.5 px-2">Customer</th>
                    <th className="py-2.5 px-2">Amount</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DCCB]/60">
                  {orders.slice(0, 5).map((ord) => {
                    const ordId = ord.order?.order_number || ord.order_id?.slice(0, 8) || ord.id?.slice(0, 8)
                    const statusStr = ord.order?.status || 'pending'
                    const custName = ord.order?.customer_name || 'Local Shopper'

                    return (
                      <tr key={ord.id} className="hover:bg-[#E8E0CC]/30 transition-colors">
                        <td className="py-3 px-2 font-bold text-[#254336]">#{ordId}</td>
                        <td className="py-3 px-2 font-semibold text-[#1F2A24] truncate max-w-[140px]">
                          {ord.product?.name || 'Artisanal item'}
                        </td>
                        <td className="py-3 px-2 text-[#6B7A70]">{custName}</td>
                        <td className="py-3 px-2 font-serif font-bold text-[#1F2A24]">
                          {formatPrice(ord.total_price || 0)}
                        </td>
                        <td className="py-3 px-2">
                          <StatusBadge status={statusStr} size="sm" />
                        </td>
                        <td className="py-3 px-2 text-[#6B7A70] whitespace-nowrap">
                          {new Date(ord.created_at || Date.now()).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short'
                          })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Tips Card "Grow your store" (Col 4) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="relative rounded-3xl bg-[#FAF8F2] border border-[#E2DCCB] p-6 shadow-soft space-y-4 overflow-hidden">
            <BotanicalFlourish position="top-right" opacity={0.15} />

            <div className="w-10 h-10 rounded-2xl bg-[#E8E0CC] text-[#254336] flex items-center justify-center font-bold">
              <Sparkles size={20} />
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                Grow your store
              </h3>
              <p className="text-xs text-[#6B7A70] leading-relaxed">
                Add clear photos of your handcrafted goods, describe materials accurately, and offer in-store pickup to attract nearby neighborhood customers.
              </p>
            </div>

            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="w-full py-2.5 px-4 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
            >
              <span>Add a New Listing</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* Countertop QR Standee Module */}
          <ShopkeeperOnboarding vendorData={vendorData} productsCount={products.length} />
        </div>

      </div>

      {/* ── 4. Coupon Manager Module ── */}
      <CouponManager vendorId={vendorData?.id} />

    </div>
  )
}
