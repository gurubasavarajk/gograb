import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus, Trash2, CheckCircle2, ArrowLeft, Building, Home, User, Package, Heart, X, Check } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { EmptyState } from '@/components/ui'
import toast from 'react-hot-toast'

export default function SavedAddresses() {
  const { profile } = useAuth()
  const [addresses, setAddresses] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({
    label: 'Home',
    name: profile?.full_name || '',
    phone: profile?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  })

  const handleSetDefault = (id) => {
    setAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })))
    toast.success('Default delivery address updated')
  }

  const handleDelete = (id) => {
    setAddresses(addresses.filter((a) => a.id !== id))
    toast.success('Address removed')
  }

  const handleAddAddress = (e) => {
    e.preventDefault()
    if (!form.name || !form.line1 || !form.city || !form.pincode) {
      toast.error('Please fill all required address fields')
      return
    }

    const newAddr = {
      id: `addr-${Date.now()}`,
      ...form,
      isDefault: addresses.length === 0 ? true : form.isDefault,
    }

    setAddresses([...addresses, newAddr])
    setShowAddForm(false)
    setForm({
      label: 'Home',
      name: profile?.full_name || '',
      phone: '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false,
    })
    toast.success('Address saved successfully!')
  }

  return (
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-8">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Saved Delivery Addresses
            </h1>
            <p className="text-xs text-[#6B7A70] mt-0.5">Manage delivery locations and recipient details</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Add New Address</span>
          </button>
        </div>

        {/* ── Grid with Account Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Account Sidebar (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-4 space-y-1 shadow-soft">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7A70] px-3 py-2">Account Navigation</p>
              <Link
                to={ROUTES.CUSTOMER_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
              >
                <User size={15} className="text-[#6B8F71]" />
                <span>My Profile</span>
              </Link>
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
              >
                <Package size={15} className="text-[#6B8F71]" />
                <span>My Orders</span>
              </Link>
              <Link
                to={ROUTES.WISHLIST}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
              >
                <Heart size={15} className="text-[#6B8F71]" />
                <span>My Wishlist</span>
              </Link>
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-bold bg-[#E8E0CC] text-[#254336]">
                <MapPin size={15} className="text-[#254336]" />
                <span>Addresses</span>
              </div>
            </div>
          </aside>

          {/* Main Content (Col 9) */}
          <main className="lg:col-span-9 space-y-6">

            {/* Add Address Modal / Drawer */}
            {showAddForm && (
              <div className="bg-[#FAF8F2] border border-[#254336] rounded-3xl p-6 shadow-soft space-y-4 animate-slide-down">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                  <h3 className="font-serif text-lg font-bold text-[#1F2A24]">Add Delivery Address</h3>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="p-1 rounded-full text-[#6B7A70] hover:text-[#1F2A24]"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Recipient full name"
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="10-digit number"
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-[#1F2A24] block mb-1">Street Address Line 1 *</label>
                    <input
                      type="text"
                      required
                      value={form.line1}
                      onChange={(e) => setForm({ ...form, line1: e.target.value })}
                      placeholder="Flat, House no., Building, Apartment"
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="City or Town"
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">PIN Code *</label>
                    <input
                      type="text"
                      required
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      placeholder="6-digit PIN"
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="flex-1 py-2.5 rounded-xl border border-[#E2DCCB] text-xs font-bold text-[#6B7A70] bg-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-[#254336] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              </div>
            )}

            {addresses.length === 0 && !showAddForm ? (
              <EmptyState
                icon={MapPin}
                title="No saved delivery addresses"
                description="Save your home, office or shop delivery addresses for rapid one-click checkout."
                actionLabel="Add First Address"
                onAction={() => setShowAddForm(true)}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`p-5 rounded-2xl bg-[#FAF8F2] border transition-all space-y-3 ${
                      addr.isDefault ? 'border-[#254336] shadow-soft' : 'border-[#E2DCCB]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs uppercase px-2 py-0.5 rounded-md bg-[#E8E0CC] text-[#254336]">
                        {addr.label || 'Home'}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[11px] font-bold text-[#254336] flex items-center gap-1">
                          <Check size={13} /> Default
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="font-bold text-sm text-[#1F2A24]">{addr.name}</p>
                      <p className="text-xs text-[#6B7A70] mt-1 leading-relaxed">
                        {addr.line1}, {addr.city} - {addr.pincode}
                      </p>
                      <p className="text-xs text-[#6B7A70] mt-1">Phone: {addr.phone}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E2DCCB] flex items-center justify-between">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-xs font-semibold text-[#254336] hover:underline"
                        >
                          Make Default
                        </button>
                      ) : <span />}

                      <button
                        type="button"
                        onClick={() => handleDelete(addr.id)}
                        className="text-xs text-[#C53030] hover:underline flex items-center gap-1"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </main>

        </div>

      </div>
    </div>
  )
}
