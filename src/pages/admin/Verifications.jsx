import { useState, useEffect } from 'react'
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Store, ExternalLink, RefreshCw } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import EmptyState from '@/components/common/EmptyState'
import { TableSkeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function AdminVerifications() {
  const [vendors, setVendors] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('vendors') // 'vendors' | 'reports'

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setVendors([])
        setReports([])
        setLoading(false)
        return
      }

      const { data: vData } = await supabase
        .from('vendors')
        .select('*')
        .order('created_at', { ascending: false })

      setVendors(vData || [])

      // Also check if reports table exists
      const { data: rData } = await supabase
        .from('listing_reports')
        .select('*')
        .order('created_at', { ascending: false })

      setReports(rData || [])
    } catch {
      setVendors([])
      setReports([])
    } finally {
      setLoading(false)
    }
  }

  const toggleVerification = async (vendorId, currentStatus) => {
    const newStatus = !currentStatus
    try {
      if (import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase
          .from('vendors')
          .update({ is_verified: newStatus })
          .eq('id', vendorId)
      }
      setVendors((prev) =>
        prev.map((v) => (v.id === vendorId ? { ...v, is_verified: newStatus } : v))
      )
      toast.success(newStatus ? 'Vendor verified with official badge! 🛡️' : 'Vendor badge revoked.')
    } catch {
      toast.error('Failed to update verification status.')
    }
  }

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-[#090a0f] text-slate-900 dark:text-slate-100">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={24} />
              </span>
              <div>
                <h1 className="text-2xl font-black tracking-tight">Trust & Safety Console</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage vendor verification badges, credentials inspection, and listing reports
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={fetchData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-white dark:hover:bg-white/5 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
          <button
            onClick={() => setActiveTab('vendors')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'vendors'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Seller Verifications ({vendors.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Reported Items ({reports.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'vendors' ? (
          <div>
            {loading ? (
              <TableSkeleton rows={5} cols={5} />
            ) : vendors.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No seller verification requests"
                description="Zero pending verification requests found. As new small businesses register their store, they will appear here for review."
                actionLabel="Refresh Console"
                onAction={fetchData}
              />
            ) : (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 uppercase font-bold text-slate-500">
                      <tr>
                        <th className="py-3 px-4">Vendor ID</th>
                        <th className="py-3 px-4">Business & Owner</th>
                        <th className="py-3 px-4">City / Address</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {vendors.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {v.vendor_id || 'N/A'}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900 dark:text-white">{v.business_name}</p>
                            <p className="text-[11px] text-slate-500">{v.owner_name} • {v.phone || 'No phone'}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {v.address?.city || 'Local Shop'}, PIN {v.address?.pincode || '—'}
                          </td>
                          <td className="py-3 px-4">
                            {v.is_verified ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                                <ShieldCheck size={12} /> Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
                                <AlertTriangle size={12} /> Pending Review
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => toggleVerification(v.id, v.is_verified)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                v.is_verified
                                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                              }`}
                            >
                              {v.is_verified ? 'Revoke Badge' : 'Approve Badge'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            {loading ? (
              <TableSkeleton rows={4} cols={4} />
            ) : reports.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="No reported listings"
                description="Zero listing violations reported. The marketplace catalog is clean and compliant."
                actionLabel="Refresh Reports"
                onAction={fetchData}
              />
            ) : (
              <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs">
                {/* Reports table list */}
                <div className="space-y-3">
                  {reports.map((r) => (
                    <div key={r.id} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">Reason: {r.reason}</p>
                        <p className="text-xs text-slate-500">Reported on {new Date(r.created_at).toLocaleDateString()}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                        {r.status || 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
