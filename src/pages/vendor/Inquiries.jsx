import { useState, useEffect } from 'react'
import {
  MessageSquare,
  MessageCircle,
  Phone,
  Clock,
  CheckCircle2,
  Send,
  User,
  Search,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import VendorSidebar from '@/components/layout/VendorSidebar'

export default function VendorInquiries() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [inquiries, setInquiries] = useState([])
  const [selectedInquiry, setSelectedInquiry] = useState(null)
  const [replyText, setReplyText] = useState('')

  useEffect(() => {
    fetchInquiries()
  }, [user])

  async function fetchInquiries() {
    setLoading(true)
    try {
      if (!supabase || !user || !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setInquiries([])
        setLoading(false)
        return
      }

      const { data: vData } = await supabase
        .from('vendors')
        .select('id')
        .eq('profile_id', user.id)
        .single()

      if (vData) {
        const { data: inqData } = await supabase
          .from('inquiries')
          .select('*, product:products(name)')
          .eq('vendor_id', vData.id)
          .order('created_at', { ascending: false })

        setInquiries(inqData || [])
        if (inqData && inqData.length > 0) {
          setSelectedInquiry(inqData[0])
        }
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleMarkReplied(id) {
    try {
      if (supabase && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase
          .from('inquiries')
          .update({ status: 'replied' })
          .eq('id', id)
      }
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: 'replied' } : i))
      )
      toast.success('Inquiry marked as replied')
    } catch {
      toast.error('Failed to update status')
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F6F2] flex">
      <VendorSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#18241E]">
            Customer Inquiries
          </h1>
          <p className="text-xs text-[#5E6E65]">
            Direct messages, bulk order queries, and product questions submitted from your storefront.
          </p>
        </div>

        {inquiries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* List (5 cols) */}
            <div className="md:col-span-5 bg-white border border-[#E2E5DF] rounded-2xl p-4 shadow-sm space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#5E6E65] px-2 mb-2">
                All Inquiries ({inquiries.length})
              </h2>
              <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
                {inquiries.map((inq) => {
                  const isSelected = selectedInquiry?.id === inq.id
                  const isPending = inq.status === 'pending'

                  return (
                    <div
                      key={inq.id}
                      onClick={() => setSelectedInquiry(inq)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#E8ECE7] border-[#254336] text-[#18241E]'
                          : 'bg-white border-[#E2E5DF] hover:bg-[#F5F6F2]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs">{inq.customer_name}</span>
                        {isPending ? (
                          <span className="text-[10px] font-semibold text-[#E5A852] bg-[#FDF5E9] px-2 py-0.5 rounded-full">
                            Pending
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-[#254336] bg-[#E8F5E9] px-2 py-0.5 rounded-full">
                            Replied
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5E6E65] line-clamp-1 mb-1">{inq.message}</p>
                      <span className="text-[10px] text-[#5E6E65] font-mono">
                        {new Date(inq.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Conversation Detail (7 cols) */}
            <div className="md:col-span-7 bg-white border border-[#E2E5DF] rounded-2xl p-6 shadow-sm space-y-4">
              {selectedInquiry ? (
                <>
                  <div className="flex items-start justify-between border-b border-[#E2E5DF] pb-4">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-[#18241E]">
                        {selectedInquiry.customer_name}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-xs text-[#5E6E65] mt-1">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-[#254336]" />
                          {selectedInquiry.customer_phone}
                        </span>
                        {selectedInquiry.customer_email && (
                          <span>{selectedInquiry.customer_email}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <a
                        href={`https://wa.me/${selectedInquiry.customer_phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                          `Hello ${selectedInquiry.customer_name}! This is regarding your inquiry on GoGrab.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary py-1.5 px-3 text-xs rounded-lg flex items-center gap-1 bg-[#25D366] text-white hover:bg-[#20ba59]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Reply on WhatsApp
                      </a>
                      {selectedInquiry.status === 'pending' && (
                        <button
                          onClick={() => handleMarkReplied(selectedInquiry.id)}
                          className="btn-secondary py-1.5 px-3 text-xs rounded-lg flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#254336]" /> Mark Done
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-[#F5F6F2] p-4 rounded-xl space-y-2">
                    <span className="text-[11px] font-bold text-[#5E6E65] uppercase tracking-wider block">
                      Message Content
                    </span>
                    <p className="text-xs text-[#18241E] leading-relaxed whitespace-pre-wrap">
                      {selectedInquiry.message}
                    </p>
                    {selectedInquiry.product?.name && (
                      <p className="text-[11px] text-[#254336] font-semibold pt-1">
                        Inquired regarding: {selectedInquiry.product.name}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-[#5E6E65] text-xs">
                  Select an inquiry from the left to view details.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white border border-[#E2E5DF] rounded-2xl p-12 text-center max-w-lg mx-auto shadow-sm">
            <div className="w-16 h-16 bg-[#F5F6F2] text-[#254336] rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="font-serif font-bold text-xl text-[#18241E] mb-2">
              No Customer Inquiries Yet
            </h3>
            <p className="text-xs text-[#5E6E65] mb-4">
              When shoppers visit your public storefront or products, they can submit direct inquiries which will arrive here in real time.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
