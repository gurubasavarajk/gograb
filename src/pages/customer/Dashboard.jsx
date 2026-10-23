import { Link } from 'react-router-dom'
import {
  User, Package, Heart, MapPin, Sparkles, Truck,
  ArrowRight, ShieldCheck, Award, LogOut
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'

export default function CustomerDashboard() {
  const { profile, signOut } = useAuth()

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-6xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> PATRON EXECUTIVE DOSSIER
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Greetings, {profile?.full_name?.split(' ')[0] || 'Patron'}
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Collector Tier · Direct supporter of Indian regional artisans and master craft guilds.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.HOME}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-mono text-xs uppercase tracking-wider font-semibold hover:from-amber-300 transition-all shadow-md"
            >
              Explore Lookbook
            </Link>
            <button
              onClick={signOut}
              className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* ── Patron Metrics Telemetry ─────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Acquisitions', value: '3 Pieces', sub: '₹16,800 Invested', icon: <Package size={18} className="text-amber-400" /> },
            { label: 'Guilds Supported', value: '3 Ateliers', sub: 'Jaipur, Chennai, Srinagar', icon: <Award size={18} className="text-purple-400" /> },
            { label: 'Active Shipments', value: '1 In Transit', sub: 'Blue Dart Air Express', icon: <Truck size={18} className="text-blue-400" /> },
            { label: 'Saved Lookboard', value: '5 Curations', sub: 'Private Wishlist', icon: <Heart size={18} className="text-rose-400" /> },
          ].map((metric, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-[#0e1017] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{metric.label}</span>
                {metric.icon}
              </div>
              <p className="font-editorial text-2xl font-normal text-white">{metric.value}</p>
              <p className="font-mono text-[11px] text-slate-500">{metric.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Active Shipment Banner ───────────────────────────────── */}
        <div className="rounded-2xl bg-[#0f121d] border border-amber-400/30 p-6 sm:p-8 mb-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 flex items-center justify-center flex-shrink-0">
              <Truck size={24} />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400 font-semibold block">
                Active Transit Telemetry · Order #GGB-2026-8941
              </span>
              <h3 className="font-editorial text-xl text-white font-normal mt-0.5">
                Terracotta Amphora Vessel & Bell Metal Brewer
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-1">
                Dispatched from Jaipur Sorting Hub · Expected tomorrow at Bengaluru coordinates
              </p>
            </div>
          </div>

          <Link
            to="/customer/orders/GGB-2026-8941"
            className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all flex-shrink-0 shadow-lg shadow-amber-400/10"
          >
            Track Telemetry <ArrowRight size={13} />
          </Link>
        </div>

        {/* ── Portal Navigation Grid ───────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to={ROUTES.ORDER_HISTORY}
            className="p-6 rounded-2xl bg-[#0e1017] border border-white/10 hover:border-amber-400/40 transition-all space-y-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center text-slate-300 group-hover:text-amber-300 transition-colors">
              <Package size={20} />
            </div>
            <h3 className="font-editorial text-xl text-white font-normal group-hover:text-amber-300 transition-colors">
              Acquisition History
            </h3>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              Review full invoices, digital certificates of provenance, and historical orders.
            </p>
          </Link>

          <Link
            to={ROUTES.WISHLIST}
            className="p-6 rounded-2xl bg-[#0e1017] border border-white/10 hover:border-amber-400/40 transition-all space-y-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center text-slate-300 group-hover:text-amber-300 transition-colors">
              <Heart size={20} />
            </div>
            <h3 className="font-editorial text-xl text-white font-normal group-hover:text-amber-300 transition-colors">
              The Private Lookboard
            </h3>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              Curate and save wishlist pieces, monitor workshop restocks, and bespoke commission lines.
            </p>
          </Link>

          <Link
            to={ROUTES.SAVED_ADDRESSES}
            className="p-6 rounded-2xl bg-[#0e1017] border border-white/10 hover:border-amber-400/40 transition-all space-y-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center text-slate-300 group-hover:text-amber-300 transition-colors">
              <MapPin size={20} />
            </div>
            <h3 className="font-editorial text-xl text-white font-normal group-hover:text-amber-300 transition-colors">
              Delivery Coordinates
            </h3>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              Manage primary and studio destination coordinates for insured white-glove transit.
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}
