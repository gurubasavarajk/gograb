import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus, Trash2, CheckCircle2, ArrowLeft, Sparkles, Building, Home } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

export default function SavedAddresses() {
  const { profile } = useAuth()
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-1',
      label: 'Home Atelier',
      name: profile?.full_name || 'Amit Kumar',
      phone: '+91 98765 43212',
      line1: '74, Heritage Orchard, 4th Cross',
      line2: 'Indiranagar Stage 2',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Design Studio',
      name: profile?.full_name || 'Amit Kumar',
      phone: '+91 98765 43212',
      line1: '12B, Silk Weavers Lane',
      line2: 'Koramangala 3rd Block',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560034',
      isDefault: false,
    },
  ])

  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({
    label: 'Studio',
    name: profile?.full_name || '',
    phone: '',
    line1: '',
    line2: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    isDefault: false,
  })

  const handleSetDefault = (id) => {
    setAddresses(addresses.map(a => ({ ...a, isDefault: a.id === id })))
    toast.success('Default delivery coordinates updated')
  }

  const handleDelete = (id) => {
    if (addresses.length === 1) {
      toast.error('You must keep at least one delivery coordinate')
      return
    }
    setAddresses(addresses.filter(a => a.id !== id))
    toast.success('Address removed from dossier')
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.line1 || !form.pincode || !form.phone) {
      toast.error('Please complete all required fields')
      return
    }
    const newAddr = {
      id: `addr-${Date.now()}`,
      ...form,
      name: form.name || profile?.full_name || 'Patron',
    }
    if (form.isDefault) {
      setAddresses([...addresses.map(a => ({ ...a, isDefault: false })), newAddr])
    } else {
      setAddresses([...addresses, newAddr])
    }
    setShowAddForm(false)
    toast.success('New delivery coordinates added!')
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container max-w-5xl">

        {/* ── Monograph Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08] mb-10">
          <div>
            <span className="editorial-badge editorial-badge-gold mb-2">
              <Sparkles size={11} /> PATRON DOSSIER
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl text-white font-normal">
              Delivery Coordinates
            </h1>
            <p className="font-subserif italic text-slate-400 mt-1">
              Locations registered for white-glove artisan package delivery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 text-black font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
            >
              <Plus size={14} /> New Coordinate
            </button>
            <Link
              to={ROUTES.CUSTOMER_DASHBOARD}
              className="text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft size={13} /> Dossier
            </Link>
          </div>
        </div>

        {/* ── Inline Add Form ──────────────────────────────────────── */}
        {showAddForm && (
          <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-2xl bg-[#0e1017] border border-amber-400/40 mb-10 space-y-6 animate-slide-down shadow-2xl">
            <h3 className="font-editorial text-2xl text-white font-normal">
              Register New Delivery Location
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Location Label</label>
                <input
                  type="text"
                  placeholder="e.g. Atelier Studio"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Recipient Name</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Contact Phone</label>
                <input
                  type="tel"
                  placeholder="+91 98765 00000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  required
                />
              </div>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Address Line 1</label>
                <input
                  type="text"
                  placeholder="House/Apartment/Studio Number, Street Name"
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Address Line 2 (Landmark)</label>
                <input
                  type="text"
                  placeholder="Cross Road, Stage, Landmark"
                  value={form.line2}
                  onChange={(e) => setForm({ ...form, line2: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Pincode</label>
                  <input
                    type="text"
                    placeholder="560001"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="rounded border-white/20 text-amber-400"
                />
                Set as Primary Destination Coordinate
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-lg text-xs font-mono text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-400 text-black font-mono text-xs uppercase font-semibold hover:bg-amber-300"
                >
                  Save Coordinate
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ── Address Cards Matrix ─────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`p-6 rounded-2xl bg-[#0e1017] border transition-all space-y-4 flex flex-col justify-between ${
                addr.isDefault
                  ? 'border-amber-400/50 shadow-xl shadow-amber-400/5'
                  : 'border-white/10 hover:border-white/25'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="editorial-badge editorial-badge-gold">
                    {addr.label}
                  </span>
                  {addr.isDefault ? (
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 size={12} /> Default
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-[10px] font-mono text-slate-400 hover:text-amber-300 transition-colors"
                    >
                      Make Default
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="font-editorial text-xl text-white font-normal">{addr.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans mt-1">
                    {addr.line1}, {addr.line2}<br />
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                  <p className="text-xs font-mono text-slate-500 mt-2">
                    Contact: {addr.phone}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs">
                <span className="text-slate-500 text-[11px] flex items-center gap-1">
                  <MapPin size={12} className="text-amber-400" /> Insured Delivery Zone
                </span>
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                  aria-label="Remove"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
