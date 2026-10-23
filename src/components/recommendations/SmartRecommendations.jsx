import { useState, useEffect } from 'react'
import { Sparkles, ShoppingBag, MapPin, TrendingUp, Users } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import ProductCard from '@/components/common/ProductCard'
import { ProductCardSkeleton } from '@/components/common/Skeleton'

/**
 * SmartRecommendations Component
 * @param {'for_you' | 'also_bought' | 'popular_near_you'} type
 * @param {string} currentProductId (optional, for 'also_bought')
 * @param {string} category (optional, for 'also_bought')
 */
export default function SmartRecommendations({
  type = 'for_you',
  currentProductId = null,
  category = null,
  title = null,
  subtitle = null,
}) {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecommendations()
  }, [type, currentProductId, category])

  const fetchRecommendations = async () => {
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setRecommendations([])
        setLoading(false)
        return
      }

      let query = supabase
        .from('products')
        .select('*, vendor:vendors(vendor_id, business_name, owner_name, address, is_verified)')
        .eq('is_active', true)

      if (type === 'also_bought' && category) {
        query = query.eq('category', category)
        if (currentProductId) {
          query = query.neq('id', currentProductId)
        }
        query = query.limit(4)
      } else if (type === 'popular_near_you') {
        // Sort by rating or order count
        query = query.order('rating', { ascending: false }).limit(4)
      } else {
        // 'for_you' — personalized algorithm
        // Check local browsing history
        let preferredCategory = null
        try {
          const history = JSON.parse(localStorage.getItem('gograb_browsing_history') || '[]')
          if (history.length > 0 && history[0].category) {
            preferredCategory = history[0].category
          }
        } catch {}

        if (preferredCategory) {
          query = query.eq('category', preferredCategory)
        }
        query = query.order('created_at', { ascending: false }).limit(4)
      }

      const { data, error } = await query

      if (!error && Array.isArray(data)) {
        setRecommendations(data)
      } else {
        setRecommendations([])
      }
    } catch {
      setRecommendations([])
    } finally {
      setLoading(false)
    }
  }

  // Headings & Icons based on type
  const config = {
    for_you: {
      defaultTitle: 'Recommended For You',
      defaultSubtitle: 'Tailored selections based on your browsing interests and preferences',
      icon: Sparkles,
      iconColor: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950/40',
    },
    also_bought: {
      defaultTitle: 'Customers Also Bought',
      defaultSubtitle: 'Frequently paired together by shoppers in your neighborhood',
      icon: Users,
      iconColor: 'text-blue-600 bg-blue-100 dark:bg-blue-950/40',
    },
    popular_near_you: {
      defaultTitle: 'Popular in Your Area',
      defaultSubtitle: 'Trending items currently in high demand from local enterprise sellers',
      icon: TrendingUp,
      iconColor: 'text-orange-600 bg-orange-100 dark:bg-orange-950/40',
    },
  }[type] || config?.for_you

  const Icon = config.icon

  return (
    <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-white/5">
        <span className={`p-2 rounded-xl ${config.iconColor}`}>
          <Icon size={18} />
        </span>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {title || config.defaultTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {subtitle || config.defaultSubtitle}
          </p>
        </div>
      </div>

      {/* Grid or Skeletons or Clean Empty State */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-xl bg-slate-50 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10 space-y-2">
          <Sparkles size={28} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
            No recommendation data yet
          </p>
          <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
            Our recommendation algorithm learns dynamically. As you browse neighborhood shops and view products, smart suggestions will display here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {recommendations.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}
    </div>
  )
}
