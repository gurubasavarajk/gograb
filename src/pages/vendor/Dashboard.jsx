import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ClipboardList, DollarSign, TrendingUp, Plus,
  Store, ShieldCheck, Search, Filter, ChevronRight,
  Settings, BarChart3, AlertCircle, ArrowUpRight
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import SellerAnalytics from '@/components/vendor/SellerAnalytics'
import ShopkeeperOnboarding from '@/components/vendor/ShopkeeperOnboarding'
import CouponManager from '@/components/vendor/CouponManager'
import VendorSidebar from '@/components/layout/VendorSidebar'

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

        setOrders(oData || [])
      }
    } catch {
      // fallback safe
    } finally {
      setLoading(false)
    }
  }

  const vendorName = vendorData?.business_name || profile?.full_name || 'Vendor Partner'
  const vendorCode = vendorData?.vendor_id || 'VND-NEW'

  return (
    <div className="min-h-screen pb-16 bg-[#F5F6F2] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* ── Top Bar Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E5DF] dark:border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#254336] dark:text-white">
                {vendorName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DDE5DE] text-[#254336]">
                {vendorCode}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Seller Console • Local Storefront & Real-time Orders Management
            </p>
          </div>

          <div className="flex items-center gap-3">
            {vendorData?.slug && (
              <Link
                to={`/shop/${vendorData.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E5DF] dark:border-white/10 bg-white dark:bg-[#141724] text-xs font-semibold text-[#254336] hover:bg-[#F5F6F2] transition-colors"
              >
                <ArrowUpRight size={14} />
                <span>View Storefront</span>
              </Link>
            )}
            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#254336] hover:bg-[#1e362c] text-white font-bold text-xs shadow-sm transition-all"
            >
              <Plus size={16} />
              <span>Add New Product</span>
            </Link>
          </div>
        </div>

        {/* ── Vendor Layout with Left Navigation Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Left Sidebar Navigation (Col 3) */}
          <aside className="lg:col-span-3">
            <VendorSidebar />
          </aside>

          {/* Main Dashboard Content (Col 9) */}
          <main className="lg:col-span-9 space-y-6">

            {/* Summary Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Listed Products</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{products.length}</p>
                <span className="text-[10px] text-emerald-600 font-medium">In active catalog</span>
              </div>

              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Orders</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{orders.length}</p>
                <span className="text-[10px] text-blue-600 font-medium">Customer requests</span>
              </div>

              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Revenue</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {formatPrice(orders.reduce((acc, o) => acc + (o.total_price || 0), 0))}
                </p>
                <span className="text-[10px] text-emerald-600 font-medium">Escrow protected</span>
              </div>

              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xs">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Seller Rating</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">5.0 ★</p>
                <span className="text-[10px] text-slate-400">Verified status</span>
              </div>
            </div>

            {/* Empty State Banner if no products exist */}
            {products.length === 0 && !loading && (
              <EmptyState
                icon={Package}
                title="Add your first product"
                description="Your product catalog is currently empty. List your first product with images, pricing, and stock to start selling."
                actionLabel="Add Your First Product"
                actionLink={ROUTES.VENDOR_ADD_PRODUCT}
              />
            )}

            {/* Recent Orders Section */}
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Customer Orders</h2>
                <Link to={ROUTES.VENDOR_ORDERS} className="text-xs font-semibold text-emerald-600 hover:underline">
                  View All Orders
                </Link>
              </div>

              {orders.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  <ClipboardList className="mx-auto text-slate-400 mb-2" size={32} />
                  <p className="font-semibold text-slate-700 dark:text-slate-300">No customer orders received yet</p>
                  <p className="text-slate-400 mt-1">Orders placed by customers for your products will appear here in real-time.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/5 text-slate-400">
                        <th className="py-2">Item</th>
                        <th className="py-2">Quantity</th>
                        <th className="py-2">Total</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{ord.product?.name || 'Item'}</td>
                          <td className="py-2.5">{ord.quantity}</td>
                          <td className="py-2.5 font-bold">{formatPrice(ord.total_price)}</td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {ord.order?.status || 'Confirmed'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── 3-Step Local Enterprise Launchpad & Counter QR Standee ── */}
            <ShopkeeperOnboarding vendorData={vendorData} productsCount={products.length} />

            {/* ── Recharts Seller Performance Analytics Dashboard ── */}
            <SellerAnalytics orders={orders} products={products} />

            {/* ── Vendor Promotional Coupon Manager ── */}
            <CouponManager vendorId={vendorData?.id} />

          </main>

        </div>

      </div>
    </div>
  )
}
