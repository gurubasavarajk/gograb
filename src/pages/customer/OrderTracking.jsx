import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Truck, CheckCircle2, Clock, MapPin, Sparkles, ShieldCheck,
  Package, ArrowLeft, Download, Phone, Calendar
} from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function OrderTracking() {
  const { id } = useParams()
  const orderId = id || 'GGB-2026-8941'

  const stages = [
    { title: 'Acquisition Confirmed', time: 'Oct 21, 10:14 AM', done: true, desc: 'Payment verified via Cashfree Gateway.' },
    { title: 'Crafting & Inspection at Atelier', time: 'Oct 22, 02:30 PM', done: true, desc: 'Handcrafted and authenticated by Master Ramkishan Prajapat.' },
    { title: 'Quality Guild Certification', time: 'Oct 22, 06:45 PM', done: true, desc: 'GI-Tag certified packaging and sealed with organic wax.' },
    { title: 'In Transit with Express Courier', time: 'Oct 23, 08:20 AM', current: true, done: false, desc: 'Dispatched from Jaipur Hub via Blue Dart Air Express.' },
    { title: 'Estimated Arrival at Destination', time: 'Expected Oct 24, 02:00 PM', done: false, desc: 'Out for delivery to Indiranagar, Bengaluru coordinates.' },
  ]

  const telemetryLogs = [
    { time: 'Today, 08:20 AM', location: 'Jaipur Sorting Hub, Rajasthan', event: 'Air manifest scanned & dispatched to Bengaluru Airport.' },
    { time: 'Yesterday, 06:45 PM', location: 'Jaipur Terracotta Guild Atelier', event: 'Handed to express logistics courier with temperature protection.' },
    { time: 'Yesterday, 02:30 PM', location: 'Artisan Workshop, Sanganer', event: 'Crafting completed. Slip seal inspected and approved.' },
    { time: 'Oct 21, 10:14 AM', location: 'GoGrab Central Ledger', event: 'Payment verified & artisan payout allocated in escrow.' },
  ]

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-5xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> LIVE DISPATCH TELEMETRY
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Order #{orderId}
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Real-time transit coordinates, courier updates, and provenance trail.
            </p>
          </div>

          <Link
            to={ROUTES.ORDER_HISTORY}
            className="text-xs font-mono uppercase tracking-wider text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
          >
            <ArrowLeft size={13} /> All Acquisitions
          </Link>
        </div>

        {/* ── 5-Stage Visual Milestone Stepper ─────────────────────── */}
        <div className="rounded-2xl bg-[#0e1017] border border-white/10 p-6 sm:p-10 mb-10 shadow-xl">
          <h2 className="font-editorial text-2xl text-white font-normal mb-8 text-center sm:text-left">
            Fulfillment Journey
          </h2>

          <div className="relative space-y-8 before:absolute before:inset-0 before:left-4 sm:before:left-5 before:h-full before:w-0.5 before:bg-white/10">
            {stages.map((stage, idx) => (
              <div key={idx} className="relative flex items-start gap-5">
                {/* Node Indicator */}
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold z-10 transition-all ${
                    stage.done
                      ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/20'
                      : stage.current
                      ? 'bg-[#181b29] border-2 border-amber-400 text-amber-300 animate-pulse'
                      : 'bg-[#11131c] border border-white/10 text-slate-500'
                  }`}
                >
                  {stage.done ? <CheckCircle2 size={16} /> : idx + 1}
                </div>

                {/* Details */}
                <div className="space-y-1 pt-1">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3 className={`font-editorial text-lg sm:text-xl font-normal ${stage.current ? 'text-amber-300 font-semibold' : 'text-white'}`}>
                      {stage.title}
                    </h3>
                    <span className="font-mono text-xs text-slate-400">{stage.time}</span>
                  </div>
                  <p className="font-sans text-xs text-slate-400 leading-relaxed max-w-xl">
                    {stage.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Courier Telemetry & Shipping Coordinates ─────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Left: Telemetry Log */}
          <div className="rounded-2xl bg-[#0e1017] border border-white/10 p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <h3 className="font-editorial text-xl text-white font-normal flex items-center gap-2">
                <Truck size={16} className="text-amber-400" /> Carrier Events
              </h3>
              <span className="font-mono text-xs text-slate-400">Blue Dart Air Express</span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              {telemetryLogs.map((log, idx) => (
                <div key={idx} className="border-l border-white/10 pl-4 py-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{log.time}</span>
                    <span className="text-amber-400">{log.location}</span>
                  </div>
                  <p className="text-slate-300 font-sans text-xs">{log.event}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Delivery Coordinates & Packaging */}
          <div className="rounded-2xl bg-[#0e1017] border border-white/10 p-6 space-y-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <h3 className="font-editorial text-xl text-white font-normal flex items-center gap-2">
                  <MapPin size={16} className="text-amber-400" /> Destination Coordinates
                </h3>
                <span className="editorial-badge editorial-badge-gold">Verified</span>
              </div>

              <div className="space-y-2 pt-4 font-sans text-xs text-slate-300">
                <p className="font-editorial text-base text-white">Amit Kumar</p>
                <p className="leading-relaxed">
                  74, Heritage Orchard, 4th Cross, Indiranagar Stage 2<br />
                  Bengaluru, Karnataka — 560038
                </p>
                <p className="font-mono text-slate-500 pt-2">
                  Contact: +91 98765 43212
                </p>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2 font-mono text-xs">
                <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                  <ShieldCheck size={14} /> White-Glove Handover Protocol
                </span>
                <p className="text-slate-400 text-[11px] font-sans">
                  The courier will request a single-use verification code (OTP) upon physical inspection of sealed packaging.
                </p>
              </div>
            </div>

            <button
              onClick={() => toast.success(`Receipt for #${orderId} generated.`)}
              className="w-full py-3 rounded-xl border border-white/15 hover:border-amber-400/50 bg-white/[0.02] text-white font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors mt-4"
            >
              <Download size={13} /> Download Transit Manifest PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
