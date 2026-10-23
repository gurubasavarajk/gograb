import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus, Trash2, CheckCircle2, ArrowLeft, Building, Home, User, Package, Heart } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import EmptyState from '@/components/common/EmptyState'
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
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Saved Delivery Addresses
            </h1>
            <p className="text-xs text-slate-500">Manage delivery locations and recipient details</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Add New Address</span>
          </button>
        </div>

        {/* ── Grid with Account Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Account Sidebar (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-1 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Account Navigation</p>
              <Link
                to={ROUTES.CUSTOMER_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <User size={15} />
                <span>My Profile</span>
              </Link>
              <Link
                to={ROUTES.ORDER_HISTORY}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Package size={15} />
                <span>My Orders</span>
              </Link>
              <Link
                to={ROUTES.WISHLIST}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Heart size={15} />
                <span>My Wishlist</span>
              </Link>
              <Link
                to={ROUTES.SAVED_ADDRESSES}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                <MapPin size={15} className="text-emerald-600" />
                <span>Saved Addresses</span>
              </Link>
            </div>
          </aside>

          {/* Main Content (Col 9) */}
          <main className="lg:col-span-9 space-y-6">

            {/* Add Address Form Modal / Box */}
            {showAddForm && (
              <div className="bg-white dark:bg-[#141724] border border-emerald-500/30 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add Delivery Address</h3>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="text-xs text-slate-400 hover:text-slate-600"
                  >
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">Address Label</label>
                    <select
                      value={form.label}
                      onChange={(e) => setForm({ ...form, label: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    >
                      <option value="Home">Home</option>
                      <option value="Office / Work">Office / Work</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">Recipient Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">PIN Code *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">Address Line 1 *</label>
                    <input
                      type="text"
                      required
                      placeholder="Flat / House No., Building Name, Street"
                      value={form.line1}
                      onChange={(e) => setForm({ ...form, line1: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">City *</label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300">State *</label>
                    <input
                      type="text"
                      required
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2 flex items-center justify-end gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List or Empty State */}
            {addresses.length === 0 && !showAddForm ? (
              <EmptyState
                icon={MapPin}
                title="No saved addresses yet"
                description="Save your delivery locations for faster, one-click checkout."
                actionLabel="Add New Address"
                onAction={() => setShowAddForm(true)}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`bg-white dark:bg-[#141724] border rounded-2xl p-5 shadow-xs space-y-3 ${
                      addr.isDefault ? 'border-emerald-600' : 'border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 size={13} /> Default
                        </span>
                      )}
                    </div>

                    <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                      <p className="font-bold text-slate-900 dark:text-white">{addr.name}</p>
                      <p>{addr.line1}</p>
                      <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                      <p>Phone: {addr.phone}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
                      {!addr.isDefault && (
                        <button
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-emerald-600 hover:underline font-semibold"
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(addr.id)}
                        className="text-rose-500 hover:text-rose-600 ml-auto flex items-center gap-1"
                      >
                        <Trash2 size={13} /> Delete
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
