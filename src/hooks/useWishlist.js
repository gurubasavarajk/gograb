import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'

export function useWishlist() {
  const { user, isCustomer } = useAuth()
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(false)

  const fetchWishlist = useCallback(async () => {
    if (!user || !isCustomer) return
    setLoading(true)
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
      setItems([])
      setLoading(false)
      return
    }
    const { data, error } = await supabase
      .from('wishlist')
      .select('*, product:products(id, name, price, images, stock, is_active)')
      .eq('customer_id', user.id)
    if (!error) setItems(data ?? [])
    setLoading(false)
  }, [user, isCustomer])

  useEffect(() => { fetchWishlist() }, [fetchWishlist])

  const addToWishlist = async (productId) => {
    if (!user || !isCustomer) return { error: 'Not logged in as customer' }
    if (items.some((i) => i.product_id === productId)) return { error: null } // already in list
    const { error } = await supabase
      .from('wishlist')
      .insert({ customer_id: user.id, product_id: productId })
    if (!error) await fetchWishlist()
    return { error }
  }

  const removeFromWishlist = async (productId) => {
    const { error } = await supabase
      .from('wishlist')
      .delete()
      .eq('customer_id', user.id)
      .eq('product_id', productId)
    if (!error) await fetchWishlist()
    return { error }
  }

  const isInWishlist = (productId) => items.some((i) => i.product_id === productId)

  return {
    items,
    loading,
    itemCount: items.length,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    refetch: fetchWishlist,
  }
}
