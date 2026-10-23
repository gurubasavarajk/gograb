import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'

export function useCart() {
  const { user, isCustomer } = useAuth()
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!user || !isCustomer) return
    setLoading(true)
    if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
      setItems([])
      setLoading(false)
      return
    }
    const { data, error } = await supabase
      .from('cart')
      .select('*, product:products(id, name, price, images, stock, is_active, vendor:vendors(business_name))')
      .eq('customer_id', user.id)
    if (!error) setItems(data ?? [])
    setLoading(false)
  }, [user, isCustomer])

  useEffect(() => { fetchCart() }, [fetchCart])

  const addToCart = async (productId, quantity = 1) => {
    if (!user || !isCustomer) return { error: 'Not logged in as customer' }

    // Check if already in cart → increment
    const existing = items.find((i) => i.product_id === productId)
    if (existing) {
      const { error } = await supabase
        .from('cart')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id)
        .eq('customer_id', user.id)
      if (!error) await fetchCart()
      return { error }
    }

    const { error } = await supabase
      .from('cart')
      .insert({ customer_id: user.id, product_id: productId, quantity })
    if (!error) await fetchCart()
    return { error }
  }

  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity < 1) return removeFromCart(cartItemId)
    const { error } = await supabase
      .from('cart')
      .update({ quantity })
      .eq('id', cartItemId)
      .eq('customer_id', user.id)
    if (!error) await fetchCart()
    return { error }
  }

  const removeFromCart = async (cartItemId) => {
    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('id', cartItemId)
      .eq('customer_id', user.id)
    if (!error) await fetchCart()
    return { error }
  }

  const clearCart = async () => {
    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('customer_id', user.id)
    if (!error) setItems([])
    return { error }
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity, 0
  )

  return {
    items,
    loading,
    itemCount: items.reduce((n, i) => n + i.quantity, 0),
    totalAmount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refetch: fetchCart,
  }
}
