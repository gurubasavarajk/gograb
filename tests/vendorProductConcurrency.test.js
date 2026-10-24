import { describe, it, expect } from 'vitest'

describe('Inventory Concurrency & Atomic Order Decrement', () => {

  /**
   * Simulates the exact behavior of PostgreSQL stored function decrement_stock_for_order
   * with row-level locking (FOR UPDATE)
   */
  class DatabaseSimulator {
    constructor() {
      this.products = new Map()
      this.variants = new Map()
      this.stockMovements = []
      this.rowLocks = new Set()
    }

    insertProduct(product) {
      this.products.set(product.id, { ...product })
    }

    insertVariant(variant) {
      this.variants.set(variant.id, { ...variant })
    }

    /**
     * Executes atomic stock decrement simulating decrement_stock_for_order(p_product_id, p_variant_id, p_qty, p_order_id)
     */
    async decrementStockForOrder({ productId, variantId = null, qty, orderId, actorId }) {
      if (qty <= 0) {
        throw new Error('Quantity to deduct must be greater than 0')
      }

      // Simulate waiting for row lock
      const lockKey = `product_${productId}`
      while (this.rowLocks.has(lockKey)) {
        await new Promise(r => setTimeout(r, 10))
      }

      // Acquire lock
      this.rowLocks.add(lockKey)

      try {
        const prod = this.products.get(productId)
        if (!prod || prod.deleted_at) {
          throw new Error(`Product ${productId} not found`)
        }

        if (variantId) {
          const variant = this.variants.get(variantId)
          if (!variant) {
            throw new Error(`Variant ${variantId} not found`)
          }

          if (variant.stock_quantity < qty) {
            throw new Error(`Insufficient stock for variant ${variant.name} (available: ${variant.stock_quantity}, requested: ${qty})`)
          }

          const newStock = variant.stock_quantity - qty
          variant.stock_quantity = newStock

          this.stockMovements.push({
            product_id: productId,
            variant_id: variantId,
            change_qty: -qty,
            reason: 'online_sale',
            qty_after: newStock,
            note: `Order #${orderId}`,
            actor_id: actorId,
          })

          return { success: true, variant_id: variantId, new_stock: newStock }
        } else {
          // Ready stock inventory mode requires physical units
          if (prod.inventory_mode === 'ready_stock') {
            if (prod.stock_quantity < qty) {
              throw new Error(`Insufficient stock for product ${prod.name} (available: ${prod.stock_quantity}, requested: ${qty})`)
            }

            const newStock = prod.stock_quantity - qty
            prod.stock_quantity = newStock

            this.stockMovements.push({
              product_id: productId,
              variant_id: null,
              change_qty: -qty,
              reason: 'online_sale',
              qty_after: newStock,
              note: `Order #${orderId}`,
              actor_id: actorId,
            })

            return { success: true, product_id: productId, new_stock: newStock }
          } else {
            // Made to order / Limited capacity
            this.stockMovements.push({
              product_id: productId,
              variant_id: null,
              change_qty: -qty,
              reason: 'online_sale',
              qty_after: prod.stock_quantity,
              note: `Order #${orderId} (${prod.inventory_mode})`,
              actor_id: actorId,
            })

            return { success: true, product_id: productId, mode: prod.inventory_mode }
          }
        }
      } finally {
        // Release row lock
        this.rowLocks.delete(lockKey)
      }
    }
  }

  it('guarantees that when 2 buyers place simultaneous orders for the last unit, exactly ONE succeeds', async () => {
    const db = new DatabaseSimulator()

    // 1 unit in stock
    const productId = 'prod-last-unit-uuid'
    db.insertProduct({
      id: productId,
      name: 'Rare Hand-painted Tanjore Painting',
      inventory_mode: 'ready_stock',
      stock_quantity: 1, // Only 1 left!
    })

    // Simulate Buyer 1 and Buyer 2 checking out at the exact same millisecond
    const order1Promise = db.decrementStockForOrder({
      productId,
      qty: 1,
      orderId: 'ORD-BUYER-001',
      actorId: 'user-buyer-1',
    })

    const order2Promise = db.decrementStockForOrder({
      productId,
      qty: 1,
      orderId: 'ORD-BUYER-002',
      actorId: 'user-buyer-2',
    })

    const results = await Promise.allSettled([order1Promise, order2Promise])

    const fulfilled = results.filter(r => r.status === 'fulfilled')
    const rejected = results.filter(r => r.status === 'rejected')

    // Exactly one must succeed, exactly one must be rejected
    expect(fulfilled.length).toBe(1)
    expect(rejected.length).toBe(1)

    // The successful buyer receives the new stock count of 0
    expect(fulfilled[0].value.new_stock).toBe(0)

    // The rejected buyer receives an explicit Insufficient stock error
    expect(rejected[0].reason.message).toContain('Insufficient stock for product Rare Hand-painted Tanjore Painting')

    // Remaining stock in database is exactly 0, NEVER negative
    const finalProduct = db.products.get(productId)
    expect(finalProduct.stock_quantity).toBe(0)
    expect(finalProduct.stock_quantity >= 0).toBe(true)

    // Stock movements audit log contains exactly 1 entry for the successful sale
    expect(db.stockMovements.length).toBe(1)
    expect(db.stockMovements[0].change_qty).toBe(-1)
    expect(db.stockMovements[0].qty_after).toBe(0)
    expect(db.stockMovements[0].reason).toBe('online_sale')
  })

  it('handles concurrent orders with variants correctly', async () => {
    const db = new DatabaseSimulator()

    const productId = 'prod-sari-uuid'
    const variantId = 'var-sari-red-uuid'

    db.insertProduct({
      id: productId,
      name: 'Kanjeevaram Pure Silk Sari',
      inventory_mode: 'ready_stock',
      stock_quantity: 5,
    })

    db.insertVariant({
      id: variantId,
      product_id: productId,
      name: 'Crimson Red / Gold Zari',
      stock_quantity: 1, // Only 1 left of this specific variant
    })

    const order1 = db.decrementStockForOrder({
      productId,
      variantId,
      qty: 1,
      orderId: 'ORD-SARI-A',
      actorId: 'user-a',
    })

    const order2 = db.decrementStockForOrder({
      productId,
      variantId,
      qty: 1,
      orderId: 'ORD-SARI-B',
      actorId: 'user-b',
    })

    const results = await Promise.allSettled([order1, order2])
    const fulfilled = results.filter(r => r.status === 'fulfilled')
    const rejected = results.filter(r => r.status === 'rejected')

    expect(fulfilled.length).toBe(1)
    expect(rejected.length).toBe(1)
    expect(rejected[0].reason.message).toContain('Insufficient stock for variant Crimson Red / Gold Zari')

    const finalVariant = db.variants.get(variantId)
    expect(finalVariant.stock_quantity).toBe(0)
  })

})
