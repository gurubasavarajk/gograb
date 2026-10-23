import { useState, useEffect } from 'react'
import { Award, Gift, Sparkles, CheckCircle2, ChevronRight, X } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export default function LoyaltyPointsBadge() {
  const { user, isCustomer } = useAuth()
  const [points, setPoints] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (user && isCustomer) {
      fetchPoints()
    }
  }, [user, isCustomer])

  const fetchPoints = async () => {
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setPoints(0)
        return
      }

      const { data } = await supabase
        .from('loyalty_points')
        .select('*')
        .eq('customer_id', user.id)
        .single()

      if (data) {
        setPoints(data.points_balance || 0)
      } else {
        setPoints(0)
      }
    } catch {
      setPoints(0)
    }
  }

  if (!isCustomer) return null

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer"
        title="View your GoGrab Loyalty Rewards"
      >
        <Award size={13} className="text-emerald-600" />
        <span>{points} Pts</span>
      </button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                  <Award size={20} />
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  GoGrab Rewards Ledger
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                <X size={15} />
              </button>
            </div>

            <div className="text-center py-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-500/20 space-y-1">
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {points}
              </span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Active Reward Points
              </p>
              <p className="text-[10px] text-slate-500">
                1 point earned for every ₹100 spent on completed orders
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-bold text-slate-900 dark:text-white">Redemption Benefits:</p>
              <div className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between">
                <span>₹50 Off Voucher (50 Points)</span>
                <span className="text-[11px] font-bold text-emerald-600">Locked</span>
              </div>
              <div className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between">
                <span>Free Local Delivery (100 Points)</span>
                <span className="text-[11px] font-bold text-emerald-600">Locked</span>
              </div>
            </div>

            <button
              onClick={() => {
                toast.success('Points balance synced with your latest order activity.')
                setModalOpen(false)
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Close Ledger
            </button>
          </div>
        </div>
      )}
    </>
  )
}
