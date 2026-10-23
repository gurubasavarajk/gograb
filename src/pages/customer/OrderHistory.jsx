import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ChevronRight, Truck, CheckCircle2, Clock, Sparkles,
  ArrowUpRight, Download, ArrowLeft, ShieldCheck
} from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function OrderHistory() {
  // Demo orders list
  const orders = [
    {
      id: 'GGB-2026-8941',
      date: 'October 21, 2026',
      total: 4300,
      status: 'in_transit',
      statusText: 'In Transit with Express Courier',
      badgeColor: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
      atelier: 'Jaipur Terracotta Guild',
      city: 'Jaipur, Rajasthan',
      trackingNumber: 'BLUEDART-88219401IN',
      items: [
        {
          product: EDITORIAL_PRODUCTS[0],
          quantity: 1,
          price: 2450,
        },
        {
          product: EDITORIAL_PRODUCTS[2],
          quantity: 1,
          price: 1850,
        },
      ],
    },
    {
      id: 'GGB-2026-7812',
      date: 'October 14, 2026',
      total: 8900,
      status: 'delivered',
      statusText: 'Delivered to Home Atelier',
      badgeColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
      atelier: 'Priya Handloom Collective',
      city: 'Kanchipuram, Tamil Nadu',
      trackingNumber: 'DELHIVERY-77491029IN',
      items: [
        {
          product: EDITORIAL_PRODUCTS[1],
          quantity: 1,
          price: 8900,
        },
      ],
    },
    {
      id: 'GGB-2026-6540',
      date: 'September 28, 2026',
      total: 3600,
      status: 'delivered',
      statusText: 'Delivered to Home Atelier',
      badgeColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
      atelier: 'Zaffron Valley Woodcrafts',
      city: 'Srinagar, Kashmir',
      trackingNumber: 'BLUEDART-66102931IN',
      items: [
        {
          product: EDITORIAL_PRODUCTS[3],
          quantity: 1,
          price: 3600,
        },
      ],
    },
  ]

  const handleDownloadInvoice = (orderId) => {
    toast.success(`Downloading archival manifest #${orderId}.pdf`)
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-6xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> PATRON DOSSIER
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Acquisition History
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Archival register of all bespoke commissions and artisan creations.
            </p>
          </div>

          <Link
            to={ROUTES.HOME}
            className="text-xs font-mono uppercase tracking-wider text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
          >
            <ArrowLeft size={13} /> The Lookbook
          </Link>
        </div>

        {/* ── Orders Register ──────────────────────────────────────── */}
        <div className="space-y-8">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-[#0e1017] border border-white/10 overflow-hidden shadow-xl hover:border-white/20 transition-all"
            >
              {/* Order Header Ribbon */}
              <div className="bg-[#12141f] border-b border-white/[0.08] p-5 sm:px-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">MANIFEST REFERENCE</span>
                    <span className="text-white font-bold">{order.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">COMMISSION DATE</span>
                    <span className="text-slate-300">{order.date}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">REGIONAL ATELIER</span>
                    <span className="text-amber-300">{order.atelier}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider font-semibold ${order.badgeColor}`}>
                    {order.statusText}
                  </span>
                </div>
              </div>

              {/* Items in this Order */}
              <div className="p-6 divide-y divide-white/[0.06]">
                {order.items.map((item, idx) => (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#161924] border border-white/10 flex-shrink-0">
                        <img
                          src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=1200&auto=format&fit=crop'}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-editorial text-lg text-white font-normal">
                          {item.product?.name}
                        </h4>
                        <p className="text-xs font-mono text-slate-400 mt-0.5">
                          Qty: {item.quantity} · Rate: {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-sm font-semibold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order Footer & Tracking Links */}
              <div className="bg-[#0b0c13] border-t border-white/[0.08] p-5 sm:px-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">Total Manifest:</span>
                  <span className="text-white text-base font-bold font-mono">{formatPrice(order.total)}</span>
                  <span className="text-slate-600 hidden sm:inline">|</span>
                  <span className="text-slate-400 text-[11px] hidden sm:inline">
                    Tracking: <strong className="text-slate-200">{order.trackingNumber}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDownloadInvoice(order.id)}
                    className="px-3.5 py-1.5 rounded-lg border border-white/10 hover:border-white/30 text-slate-300 flex items-center gap-1.5 transition-colors"
                  >
                    <Download size={13} /> Invoice PDF
                  </button>
                  <Link
                    to={`/customer/orders/${order.id}`}
                    className="px-4 py-1.5 rounded-lg bg-amber-400 text-black font-semibold flex items-center gap-1.5 hover:bg-amber-300 transition-colors"
                  >
                    <Truck size={13} /> Live Telemetry
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
