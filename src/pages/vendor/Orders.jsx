import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, Truck, CheckCircle2, Clock, MapPin, Sparkles,
  ArrowLeft, Search, Filter, Phone, Download, Printer
} from 'lucide-react'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EDITORIAL_PRODUCTS } from '@/data/editorialCatalog'
import toast from 'react-hot-toast'

export default function VendorOrders() {
  const [filterStatus, setFilterStatus] = useState('All')

  const [orders, setOrders] = useState([
    {
      id: 'ORD-8941',
      date: 'Oct 23, 2026 · 10:14 AM',
      customer: 'Amit Kumar',
      phone: '+91 98765 43212',
      destination: '74 Heritage Orchard, Indiranagar, Bengaluru — 560038',
      piece: 'Hand-Thrown Terracotta Amphora Vase',
      image: EDITORIAL_PRODUCTS[0].images[0],
      qty: 1,
      total: 2450,
      mode: 'Smart Stock',
      status: 'Awaiting Dispatch',
      badge: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
    },
    {
      id: 'ORD-8938',
      date: 'Oct 23, 2026 · 08:30 AM',
      customer: 'Deepa Krishnan',
      phone: '+91 98112 33445',
      destination: '18 Marine Lines, Nariman Point, Mumbai — 400021',
      piece: 'Raw Mulberry Kanchipuram Silk Textile',
      image: EDITORIAL_PRODUCTS[1].images[0],
      qty: 1,
      total: 8900,
      mode: 'Made-to-Order (Day 2 of 5)',
      status: 'In Production',
      badge: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
    },
    {
      id: 'ORD-8924',
      date: 'Oct 22, 2026 · 04:15 PM',
      customer: 'Rohan Mehra',
      phone: '+91 99887 66554',
      destination: '44 Golf Links, New Delhi — 110003',
      piece: 'Hand-Hammered Bell Metal Coffee Davarah',
      image: EDITORIAL_PRODUCTS[2].images[0],
      qty: 2,
      total: 3700,
      mode: 'Smart Stock',
      status: 'Dispatched',
      badge: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    },
    {
      id: 'ORD-8890',
      date: 'Oct 20, 2026 · 11:00 AM',
      customer: 'Ananya Deshmukh',
      phone: '+91 97665 44332',
      destination: '9 Koregaon Park, Pune — 411001',
      piece: 'Kashmiri Chinar Walnut Keepsake Box',
      image: EDITORIAL_PRODUCTS[3].images[0],
      qty: 1,
      total: 3600,
      mode: 'Smart Stock',
      status: 'Delivered',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    },
  ])

  const handleUpdateStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => {
      if (o.id === orderId) {
        toast.success(`Commission #${orderId} marked as ${newStatus}!`)
        return {
          ...o,
          status: newStatus,
          badge: newStatus === 'Dispatched'
            ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        }
      }
      return o
    }))
  }

  const handlePrintManifest = (id) => {
    toast.success(`Generating courier dispatch manifest for #${id}...`)
  }

  const filtered = filterStatus === 'All'
    ? orders
    : orders.filter(o => o.status.toLowerCase().includes(filterStatus.toLowerCase()))

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-7xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> ATELIER FULFILLMENT QUEUE
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Dispatch Desk
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Active patron commissions, courier waybills, and production schedules.
            </p>
          </div>

          <Link
            to={ROUTES.VENDOR_DASHBOARD}
            className="text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1.5"
          >
            <ArrowLeft size={13} /> Console
          </Link>
        </div>

        {/* ── Status Tab Filter ────────────────────────────────────── */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 font-mono text-xs">
          {['All', 'Awaiting Dispatch', 'In Production', 'Dispatched', 'Delivered'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 rounded-full uppercase tracking-wider transition-colors flex-shrink-0 ${
                filterStatus === st
                  ? 'bg-amber-400 text-black font-semibold'
                  : 'bg-white/[0.03] text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* ── Orders Queue Cards ───────────────────────────────────── */}
        <div className="space-y-6">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-[#0e1017] border border-white/10 overflow-hidden shadow-xl hover:border-white/20 transition-all"
            >
              {/* Header Ribbon */}
              <div className="bg-[#12141f] border-b border-white/[0.08] p-5 sm:px-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">COMMISSION REF</span>
                    <span className="text-white font-bold">{order.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">TIMESTAMP</span>
                    <span className="text-slate-300">{order.date}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[10px] block">INVENTORY MODE</span>
                    <span className="text-amber-300 font-semibold">{order.mode}</span>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full border text-[10px] uppercase font-semibold ${order.badge}`}>
                  {order.status}
                </span>
              </div>

              {/* Body */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Piece Image & Info (7 Cols) */}
                <div className="md:col-span-7 flex items-center gap-4">
                  <img
                    src={order.image}
                    alt=""
                    className="w-16 h-20 rounded-xl object-cover bg-black/40 border border-white/10 flex-shrink-0"
                  />
                  <div>
                    <h3 className="font-editorial text-xl text-white font-normal">
                      {order.piece}
                    </h3>
                    <p className="text-xs font-mono text-slate-400 mt-1">
                      Quantity: {order.qty} · Payout: <strong className="text-white">{formatPrice(order.total)}</strong>
                    </p>
                  </div>
                </div>

                {/* Destination & Patron (5 Cols) */}
                <div className="md:col-span-5 font-sans text-xs text-slate-300 space-y-1 bg-white/[0.02] p-4 rounded-xl border border-white/[0.06]">
                  <p className="font-editorial text-sm text-white font-medium">{order.customer}</p>
                  <p className="leading-relaxed text-slate-400">
                    <MapPin size={11} className="inline text-amber-400 mr-1" />
                    {order.destination}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 pt-1">
                    Phone: {order.phone}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="bg-[#0b0c13] border-t border-white/[0.08] p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                <button
                  onClick={() => handlePrintManifest(order.id)}
                  className="text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
                >
                  <Printer size={13} /> Print Shipping Manifest
                </button>

                <div className="flex items-center gap-2">
                  {order.status === 'In Production' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'Awaiting Dispatch')}
                      className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                    >
                      Mark Crafting Complete
                    </button>
                  )}

                  {order.status !== 'Dispatched' && order.status !== 'Delivered' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'Dispatched')}
                      className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-semibold flex items-center gap-1.5 transition-colors shadow-md shadow-amber-400/10"
                    >
                      <Truck size={13} /> Handover to Courier
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
