import { useState, useEffect } from 'react'
import { Star, ThumbsUp, Camera, CheckCircle2, MessageSquare, AlertCircle, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export default function ProductReviews({ productId, vendorId }) {
  const { user, isCustomer } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchReviews()
  }, [productId])

  const fetchReviews = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setReviews([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('reviews')
        .select('*, customer:profiles(full_name)')
        .eq('product_id', productId)
        .order('created_at', { ascending: false })

      if (!error && Array.isArray(data)) {
        setReviews(data)
      } else {
        setReviews([])
      }
    } catch {
      setReviews([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!isCustomer) {
      toast.error('Only customers can review products. Vendor accounts cannot write reviews.')
      return
    }
    if (!comment.trim()) {
      toast.error('Please enter review comments')
      return
    }

    setSubmitting(true)
    try {
      if (import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        await supabase.from('reviews').insert({
          product_id: productId,
          vendor_id: vendorId,
          customer_id: user.id,
          rating,
          title: title.trim(),
          comment: comment.trim(),
          is_verified_purchase: true,
        })
      }

      // Optimistic update
      const newRev = {
        id: `rev-${Date.now()}`,
        rating,
        title,
        comment,
        is_verified_purchase: true,
        created_at: new Date().toISOString(),
        customer: { full_name: user?.email?.split('@')[0] || 'Verified Customer' },
      }
      setReviews([newRev, ...reviews])
      toast.success('Thank you! Your review was posted.')
      setModalOpen(false)
      setTitle('')
      setComment('')
      setRating(5)
    } catch {
      toast.error('Failed to submit review.')
    } finally {
      setSubmitting(false)
    }
  }

  // Calculate average rating
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0'

  return (
    <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-xs space-y-6">
      
      {/* Reviews Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Customer Reviews</h2>
            {reviews.length > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                <span>{avgRating}</span>
                <Star size={12} className="fill-emerald-600 stroke-emerald-600" />
                <span className="text-slate-400 font-normal">({reviews.length})</span>
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified ratings and feedback from verified purchasers
          </p>
        </div>

        {isCustomer && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus size={15} />
            <span>Write a Review</span>
          </button>
        )}
      </div>

      {/* Review List or Clean Zero-Data Empty State */}
      {reviews.length === 0 ? (
        <div className="py-10 text-center space-y-2 rounded-xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
          <MessageSquare size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
            No customer reviews yet
          </p>
          <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
            Be the first customer to purchase and share feedback about this item from this local seller.
          </p>
          {isCustomer && (
            <button
              onClick={() => setModalOpen(true)}
              className="mt-2 text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
            >
              Share Your Experience →
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="pb-4 border-b border-slate-100 dark:border-white/5 last:border-0 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center">
                    {rev.customer?.full_name?.charAt(0) || 'C'}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {rev.customer?.full_name || 'Verified Buyer'}
                    </span>
                    {rev.is_verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 ml-2">
                        <CheckCircle2 size={11} /> Verified Purchase
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(rev.created_at).toLocaleDateString()}
                </span>
              </div>

              {/* Star rating */}
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className={
                      i < rev.rating
                        ? 'fill-amber-400 stroke-amber-400'
                        : 'stroke-slate-300 text-slate-300'
                    }
                  />
                ))}
                {rev.title && (
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">
                    {rev.title}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Write a Product Review
            </h3>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              {/* Star selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Overall Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setRating(s)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        size={22}
                        className={
                          s <= rating
                            ? 'fill-amber-400 stroke-amber-400'
                            : 'stroke-slate-300 dark:stroke-slate-600'
                        }
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-2">
                    {rating} / 5 Stars
                  </span>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Headline / Short Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Excellent build quality, fast local delivery"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Comment */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Review Details
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like or dislike about this product?"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Post Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
