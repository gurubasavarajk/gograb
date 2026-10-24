import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'

const GUEST_CART_KEY = 'gograb_guest_cart'

export function useCart() {
  const { user, isCustomer, isVendor } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  // 1. Fetch cart: database if customer, localStorage if guest
  const fetchCart = useCallback(async () => {
    // If vendor, cart is empty
    if (isVendor) {
      setItems([])
      return
    }

    // Guest cart flow
    if (!user || !isCustomer) {
      try {
        const stored = localStorage.getItem(GUEST_CART_KEY)
        setItems(stored ? JSON.parse(stored) : [])
      } catch {
        setItems([])
      }
      return
    }

    // Authenticated customer flow
    setLoading(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setItems([])
        setLoading(false)
        return
      }

      // Check if there are guest items that need migration upon login
      const guestStored = localStorage.getItem(GUEST_CART_KEY)
      if (guestStored) {
        try {
          const guestItems = JSON.parse(guestStored)
          if (Array.isArray(guestItems) && guestItems.length > 0) {
            for (const gi of guestItems) {
              await supabase.from('cart').insert({
                customer_id: user.id,
                product_id: gi.product_id,
                quantity: gi.quantity,
              })
            }
          }
        } catch {}
        localStorage.removeItem(GUEST_CART_KEY)
      }

      const { data, error } = await supabase
        .from('cart')
        .select('*, product:products(id, name, price, images, stock, is_active, vendor:vendors(business_name))')
        .eq('customer_id', user.id)

      if (!error) setItems(data ?? [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [user, isCustomer])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  // 2. Add to cart (Guest or Logged in customer only)
  const addToCart = async (productId, quantity = 1, productData = null) => {
    // Explicitly reject vendor accounts
    if (isVendor) {
      const err = new Error('Vendor accounts cannot place orders.')
      err.status = 403
      return { error: err }
    }

    // Guest flow
    if (!user || !isCustomer) {
      try {
        const stored = localStorage.getItem(GUEST_CART_KEY)
        const currentGuestItems = stored ? JSON.parse(stored) : []
        const existingIdx = currentGuestItems.findIndex((i) => i.product_id === productId)

        let resolvedProduct = productData
        if (!resolvedProduct && import.meta.env.VITE_SUPABASE_URL && !import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
          const { data } = await supabase
            .from('products')
            .select('id, name, price, images, stock, is_active, vendor:vendors(business_name)')
            .eq('id', productId)
            .single()
          resolvedProduct = data
        }

        if (existingIdx >= 0) {
          currentGuestItems[existingIdx].quantity += quantity
        } else {
          currentGuestItems.push({
            id: `guest-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            product_id: productId,
            quantity,
            product: resolvedProduct || { id: productId, name: 'Product', price: 0 },
          })
        }

        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(currentGuestItems))
        setItems(currentGuestItems)
        return { error: null }
      } catch (err) {
        return { error: err }
      }
    }

    // Authenticated flow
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

  // 3. Update quantity
  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity < 1) return removeFromCart(cartItemId)

    // Guest flow
    if (!user || !isCustomer) {
      try {
        const stored = localStorage.getItem(GUEST_CART_KEY)
        const currentGuestItems = stored ? JSON.parse(stored) : []
        const updated = currentGuestItems.map((item) =>
          item.id === cartItemId ? { ...item, quantity } : item
        )
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updated))
        setItems(updated)
        return { error: null }
      } catch (err) {
        return { error: err }
      }
    }

    // Authenticated flow
    const { error } = await supabase
      .from('cart')
      .update({ quantity })
      .eq('id', cartItemId)
      .eq('customer_id', user.id)
    if (!error) await fetchCart()
    return { error }
  }

  // 4. Remove from cart
  const removeFromCart = async (cartItemId) => {
    // Guest flow
    if (!user || !isCustomer) {
      try {
        const stored = localStorage.getItem(GUEST_CART_KEY)
        const currentGuestItems = stored ? JSON.parse(stored) : []
        const updated = currentGuestItems.filter((item) => item.id !== cartItemId && item.product_id !== cartItemId)
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updated))
        setItems(updated)
        return { error: null }
      } catch (err) {
        return { error: err }
      }
    }

    // Authenticated flow
    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('id', cartItemId)
      .eq('customer_id', user.id)
    if (!error) await fetchCart()
    return { error }
  }

  // 5. Clear cart
  const clearCart = async () => {
    // Guest flow
    if (!user || !isCustomer) {
      localStorage.removeItem(GUEST_CART_KEY)
      setItems([])
      return { error: null }
    }

    // Authenticated flow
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
