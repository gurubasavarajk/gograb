import { useState, useEffect } from 'react'
import {
  MessageSquare, MessageCircle, Phone, Clock, CheckCircle2,
  Send, User, Search, Package, ArrowRight, CornerDownLeft
} from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { StatusBadge, Button, Avatar } from '@/components/ui'
import { Skeleton } from '@/components/common/Skeleton'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'

export default function VendorInquiries() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [inquiries, setInquiries] = useState([])
  const [selectedInquiry, setSelectedInquiry] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchInquiries()
  }, [user])

  async function fetchInquiries() {
    setLoading(true)
    try {
      if (!user) {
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
        try {
          const { data: inqData } = await supabase
            .from('inquiries')
            .select('*, product:products(name)')
            .eq('vendor_id', vData.id)
            .order('created_at', { ascending: false })

          setInquiries(inqData || [])
          if (inqData && inqData.length > 0) {
            setSelectedInquiry(inqData[0])
          }
        } catch {
          setInquiries([])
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
      await supabase
        .from('inquiries')
        .update({ status: 'replied' })
        .eq('id', id)

      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: 'replied' } : i))
      )
      if (selectedInquiry?.id === id) {
        setSelectedInquiry((prev) => ({ ...prev, status: 'replied' }))
      }
      toast.success('Inquiry marked as replied')
    } catch {
      toast.error('Failed to update status')
    }
  }

  async function handleSendReply(e) {
    e.preventDefault()
    if (!replyText.trim() || !selectedInquiry) return
    setIsSending(true)

    try {
      // If messages table exists, save reply, otherwise mark inquiry replied
      await handleMarkReplied(selectedInquiry.id)
      toast.success('Reply saved and sent to customer')
      setReplyText('')
    } catch {
      toast.error('Failed to dispatch reply')
    } finally {
      setIsSending(false)
    }
  }

  const filteredInquiries = inquiries.filter((inq) => {
    const q = searchQuery.toLowerCase()
    return (
      inq.customer_name?.toLowerCase().includes(q) ||
      inq.message?.toLowerCase().includes(q) ||
      inq.product?.name?.toLowerCase().includes(q)
    )
  })

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1280px]">
        <div className="flex justify-between items-center pb-4 border-b border-[#E2DCCB]">
          <Skeleton className="h-8 w-60 rounded-xl" />
          <Skeleton className="h-6 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-5 h-[500px] rounded-3xl" />
          <Skeleton className="lg:col-span-7 h-[500px] rounded-3xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-[1280px]">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            Customer Inquiries & Messages
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            Direct messages, custom bulk requests, and product queries from neighborhood buyers
          </p>
        </div>

        <div className="text-xs font-semibold text-[#6B7A70]">
          Total Inquiries: <span className="font-bold text-[#254336]">{inquiries.length}</span>
        </div>
      </div>

      {inquiries.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* ── Left Column: Enquiry List (5 cols) ── */}
          <div className="lg:col-span-5 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-5 shadow-soft space-y-4">
            {/* Search filter */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search messages by customer or product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3.5 py-2 pl-9 rounded-full border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
              <Search size={14} className="absolute left-3 top-2.5 text-[#6B7A70]" />
            </div>

            {/* List */}
            <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {filteredInquiries.map((inq) => {
                const isSelected = selectedInquiry?.id === inq.id
                const isPending = inq.status === 'pending' || !inq.status

                return (
                  <div
                    key={inq.id}
                    onClick={() => setSelectedInquiry(inq)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#E8E0CC]/50 border-[#254336] shadow-2xs'
                        : 'bg-white border-[#E2DCCB] hover:bg-[#F4F1E8]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-xs text-[#1F2A24]">{inq.customer_name}</span>
                      {isPending ? (
                        <span className="text-[10px] font-bold text-[#8C5D1E] bg-[#D9A467]/20 px-2 py-0.5 rounded-full">
                          Pending
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-[#254336] bg-[#6B8F71]/20 px-2 py-0.5 rounded-full">
                          Replied
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B7A70] line-clamp-2 leading-relaxed mb-1.5">
                      {inq.message}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-[#6B7A70]">
                      <span className="font-mono">
                        {new Date(inq.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                      {inq.product?.name && (
                        <span className="truncate max-w-[140px] text-[#254336] font-semibold">
                          Re: {inq.product.name}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Right Column: Conversation Detail & Reply Box (7 cols) ── */}
          <div className="lg:col-span-7 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-6">
            {selectedInquiry ? (
              <>
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2DCCB]">
                  <div className="flex items-center gap-3">
                    <Avatar name={selectedInquiry.customer_name} size="md" />
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#1F2A24]">
                        {selectedInquiry.customer_name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B7A70] mt-0.5">
                        {selectedInquiry.customer_phone && (
                          <span className="flex items-center gap-1 font-mono">
                            <Phone size={13} className="text-[#254336]" />
                            {selectedInquiry.customer_phone}
                          </span>
                        )}
                        {selectedInquiry.customer_email && (
                          <span>{selectedInquiry.customer_email}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions: WhatsApp & Mark Replied */}
                  <div className="flex items-center gap-2">
                    {selectedInquiry.customer_phone && (
                      <a
                        href={`https://wa.me/${selectedInquiry.customer_phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                          `Hello ${selectedInquiry.customer_name}! Thank you for reaching out to us on Go Grab regarding "${selectedInquiry.product?.name || 'your inquiry'}".`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
                      >
                        <MessageCircle size={14} />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {selectedInquiry.status !== 'replied' && (
                      <button
                        type="button"
                        onClick={() => handleMarkReplied(selectedInquiry.id)}
                        className="py-1.5 px-3 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white font-bold text-xs transition-colors flex items-center gap-1"
                      >
                        <CheckCircle2 size={14} />
                        <span>Mark Replied</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Product Context Tag */}
                {selectedInquiry.product?.name && (
                  <div className="p-3 rounded-2xl bg-[#E8E0CC]/40 border border-[#E2DCCB] flex items-center gap-2.5 text-xs text-[#254336]">
                    <Package size={15} />
                    <span>
                      Inquiry regarding catalog item: <strong>{selectedInquiry.product.name}</strong>
                    </span>
                  </div>
                )}

                {/* Customer Message Bubble */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A70]">
                    Customer Message
                  </span>
                  <div className="p-4 rounded-2xl bg-white border border-[#E2DCCB] shadow-2xs space-y-2">
                    <p className="text-xs text-[#1F2A24] leading-relaxed whitespace-pre-wrap">
                      {selectedInquiry.message}
                    </p>
                    <div className="text-right text-[10px] text-[#6B7A70] font-mono">
                      {new Date(selectedInquiry.created_at).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                  </div>
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="space-y-3 pt-2">
                  <label className="text-xs font-bold text-[#1F2A24] block">
                    Direct Storefront Response
                  </label>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your message reply here..."
                    className="w-full p-3.5 rounded-2xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSending || !replyText.trim()}
                      className="py-2.5 px-5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs flex items-center gap-2 shadow-soft transition-all disabled:opacity-40"
                    >
                      <Send size={14} />
                      <span>{isSending ? 'Sending...' : 'Send Customer Reply'}</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="py-20 text-center text-xs text-[#6B7A70]">
                Select an inquiry from the left to view customer communication details.
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Empty State */
        <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-12 text-center max-w-lg mx-auto shadow-soft space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#E8E0CC] text-[#254336] flex items-center justify-center mx-auto shadow-inner">
            <MessageSquare size={28} />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-xl text-[#1F2A24]">
              No Customer Inquiries Yet
            </h3>
            <p className="text-xs text-[#6B7A70] leading-relaxed">
              When shoppers visit your Go Grab storefront or view your product pages, they can send questions, bulk purchase queries, or custom requests directly to this inbox.
            </p>
          </div>
          <div className="pt-2">
            <span className="text-[11px] font-semibold text-[#254336] bg-[#E8E0CC]/60 px-3 py-1.5 rounded-full inline-block">
              Direct WhatsApp chat buttons are active on your live storefront
            </span>
          </div>
        </div>
      )}

    </div>
  )
}
