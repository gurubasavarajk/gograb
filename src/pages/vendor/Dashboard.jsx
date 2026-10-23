import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ClipboardList, DollarSign, TrendingUp, Plus,
  Radio, Sparkles, MapPin, ArrowRight, CheckCircle2, AlertTriangle,
  Clock, Store, ShieldCheck
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_DEMAND_CUES, EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function VendorDashboard() {
  const { profile } = useAuth()
  const vendorName = profile?.full_name || 'Jaipur Terracotta Guild'
  const vendorId = 'VND-JP0102'

  // Recent incoming orders awaiting crafting / dispatch
  const [orders, setOrders] = useState([
    {
      id: 'ORD-8941',
      customer: 'Amit Kumar',
      city: 'Bengaluru',
      piece: 'Hand-Thrown Terracotta Amphora Vase',
      qty: 1,
      total: 2450,
      mode: 'Smart Stock',
      status: 'Awaiting Dispatch',
      time: '18 mins ago',
    },
    {
      id: 'ORD-8938',
      customer: 'Deepa Krishnan',
      city: 'Mumbai',
      piece: 'Raw Mulberry Kanchipuram Silk Textile',
      qty: 1,
      total: 8900,
      mode: 'Made-to-Order',
      status: 'In Production (Day 2/5)',
      time: '2 hours ago',
    },
    {
      id: 'ORD-8924',
      customer: 'Rohan Mehra',
      city: 'Delhi NCR',
      piece: 'Hand-Hammered Bell Metal Coffee Davarah',
      qty: 2,
      total: 3700,
      mode: 'Smart Stock',
      status: 'Dispatched (Blue Dart)',
      time: '5 hours ago',
    },
  ])

  const handleAdvanceStatus = (orderId) => {
    setOrders(orders.map(o => {
      if (o.id === orderId) {
        toast.success(`Order #${orderId} marked as Dispatched & In Transit!`)
        return { ...o, status: 'Dispatched (In Transit)' }
      }
      return o
    }))
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-7xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="editorial-badge editorial-badge-gold">
                <Sparkles size={11} /> ATELIER CONSOLE
              </span>
              <span className="editorial-badge font-mono text-slate-400">
                {vendorId}
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              {vendorName}
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Verified Atelier Studio · Inventory telemetry & local demand intelligence.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 text-black font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
            >
              <Plus size={14} /> List New Creation
            </Link>
            <Link
              to={ROUTES.HOME}
              className="px-4 py-2.5 rounded-full border border-white/10 hover:border-white/30 text-white font-mono text-xs uppercase tracking-wider transition-colors"
            >
              Public Lookbook
            </Link>
          </div>
        </div>

        {/* ── Atelier Executive Telemetry Metrics ─────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: '30-Day Gross Volume', value: '₹1,48,200', change: '+18.4% vs last cycle', color: 'text-amber-400' },
            { label: 'Pending Dispatches', value: `${orders.filter(o => !o.status.includes('Dispatched')).length} Orders`, change: '2 awaiting courier pickup', color: 'text-white' },
            { label: 'Catalog Pieces', value: '12 Active', change: '8 Smart Stock · 4 Bespoke', color: 'text-white' },
            { label: 'Demand Radar Match', value: '94% Score', change: 'Capturing 4 active local cues', color: 'text-emerald-400' },
          ].map((stat, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-[#0e1017] border border-white/10 space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">{stat.label}</span>
              <p className={`font-editorial text-2xl sm:text-3xl font-normal ${stat.color}`}>{stat.value}</p>
              <p className="font-mono text-[11px] text-slate-500">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* ── GoGrab Signature: Real-Time Demand Radar Opportunities ── */}
        <div className="rounded-2xl bg-[#0d0f18] border border-amber-400/30 p-6 sm:p-8 mb-10 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-amber-400 font-semibold flex items-center gap-1.5">
                  <Radio size={14} /> Regional Demand Radar Opportunities
                </span>
              </div>
              <p className="font-subserif text-sm text-slate-300">
                Shoppers in your surrounding regions are searching for these creations with 0 local sellers. Fulfill these cues to unlock instant sales.
              </p>
            </div>

            <Link
              to={ROUTES.VENDOR_ADD_PRODUCT}
              className="px-4 py-2 rounded-lg bg-amber-400 text-black font-mono text-xs uppercase tracking-wider font-semibold hover:bg-amber-300 transition-colors self-start sm:self-auto flex-shrink-0"
            >
              Fulfill a Demand Cue →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {EDITORIAL_DEMAND_CUES.map((cue) => (
              <div
                key={cue.id}
                className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-amber-400/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-slate-400 flex items-center gap-1">
                      <MapPin size={11} className="text-amber-400" /> {cue.location}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/10 border border-rose-500/20 text-rose-400">
                      {cue.localStockStatus}
                    </span>
                  </div>
                  <h4 className="font-editorial text-lg text-white font-normal mt-1">
                    {cue.query}
                  </h4>
                  <p className="text-xs font-sans text-slate-400 mt-1">
                    {cue.recommendedAction}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs">
                  <span className="text-amber-300 font-semibold">{cue.searchCount} active searches</span>
                  <span className="text-slate-500">Value: {cue.estimatedMarketSize}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Active Fulfillment Queue ─────────────────────────────── */}
        <div className="rounded-2xl bg-[#0e1017] border border-white/10 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
            <div>
              <h2 className="font-editorial text-2xl text-white font-normal">
                Active Dispatch Desk
              </h2>
              <p className="font-subserif italic text-xs text-slate-400 mt-0.5">
                Incoming patron commissions requiring handcrafting or courier handover.
              </p>
            </div>
            <Link
              to={ROUTES.VENDOR_ORDERS}
              className="text-xs font-mono uppercase text-amber-400 hover:text-amber-300"
            >
              All Orders ({orders.length}) →
            </Link>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {orders.map((order) => (
              <div key={order.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">{order.id}</span>
                    <span className="text-white/20">·</span>
                    <span className="font-mono text-xs text-slate-400">{order.customer} ({order.city})</span>
                    <span className="text-white/20">·</span>
                    <span className="text-[11px] font-mono text-slate-500">{order.time}</span>
                  </div>
                  <p className="font-editorial text-base text-white">
                    {order.piece} <span className="font-mono text-xs text-slate-400">× {order.qty}</span>
                  </p>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.04] text-amber-300 border border-white/5">
                    {order.mode}
                  </span>
                </div>

                <div className="flex items-center gap-4 self-end md:self-auto font-mono text-xs">
                  <span className="font-bold text-white text-sm">{formatPrice(order.total)}</span>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-semibold ${
                    order.status.includes('Dispatched')
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-400/10 text-amber-300 border border-amber-400/30'
                  }`}>
                    {order.status}
                  </span>

                  {!order.status.includes('Dispatched') && (
                    <button
                      onClick={() => handleAdvanceStatus(order.id)}
                      className="px-3 py-1 rounded-lg bg-amber-400 text-black font-semibold text-xs hover:bg-amber-300 transition-colors"
                    >
                      Handover to Courier
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
