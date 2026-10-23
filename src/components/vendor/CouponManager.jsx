import { useState, useEffect } from 'react'
import { Tag, Plus, Check, Trash2, Calendar, Percent, DollarSign, X } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'

export default function CouponManager({ vendorId }) {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState('percentage')
  const [discountValue, setDiscountValue] = useState('')
  const [minOrder, setMinOrder] = useState('0')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchCoupons()
  }, [vendorId])

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setCoupons([])
        setLoading(false)
        return
      }

      const { data } = await supabase
        .from('coupons')
        .select('*')
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false })

      setCoupons(data || [])
    } catch {
      setCoupons([])
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCoupon = async (e) => {
    e.preventDefault()
    if (!code.trim() || !discountValue) {
      toast.error('Please enter coupon code and discount value')
      return
    }

    setSubmitting(true)
    try {
      const cleanCode = code.trim().toUpperCase()
      if (import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase.from('coupons').insert({
          vendor_id: vendorId,
          code: cleanCode,
          discount_type: discountType,
          discount_value: Number(discountValue),
          min_order_amount: Number(minOrder || 0),
          is_active: true,
        })
      }

      const newCoupon = {
        id: `cpn-${Date.now()}`,
        code: cleanCode,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_amount: Number(minOrder || 0),
        uses_count: 0,
        is_active: true,
      }
      setCoupons([newCoupon, ...coupons])
      toast.success(`Coupon ${cleanCode} created successfully! 🏷️`)
      setModalOpen(false)
      setCode('')
      setDiscountValue('')
      setMinOrder('0')
    } catch {
      toast.error('Failed to create coupon.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
            <Tag size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Store Discount Coupons</h3>
            <p className="text-[11px] text-slate-400">Offer promotional codes to drive repeat local purchases</p>
          </div>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>New Coupon</span>
        </button>
      </div>

      {/* Coupons List or Clean Empty State */}
      {coupons.length === 0 ? (
        <div className="py-6 text-center space-y-2 border border-dashed border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-white/5">
          <Tag size={24} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No active coupons</p>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Create discount codes (e.g. WELCOME10) to reward neighborhood shoppers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {coupons.map((c) => (
            <div key={c.id} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50/50 dark:bg-white/5">
              <div>
                <span className="font-mono font-black text-sm text-emerald-600 dark:text-emerald-400 tracking-wider">
                  {c.code}
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `₹${c.discount_value} FLAT OFF`}
                  {c.min_order_amount > 0 && ` (Min ₹${c.min_order_amount})`}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Active
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Create New Coupon</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Coupon Code</label>
                <input
                  type="text"
                  placeholder="e.g. SAVE15"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-mono uppercase font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Cash (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Value</label>
                  <input
                    type="number"
                    placeholder="10"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Min Order Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold"
                >
                  {submitting ? 'Creating...' : 'Save Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
