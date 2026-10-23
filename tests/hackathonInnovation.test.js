import { describe, it, expect } from 'vitest'
import {
  couponSchema,
  reportListingSchema,
  reviewSchema,
  sanitizeText,
} from '@/lib/validators'

// ── Test Coupon Calculations ────────────────────────────────────────────────
function calculateDiscount(coupon, orderSubtotal) {
  if (!coupon || !coupon.is_active) return 0
  if (orderSubtotal < (coupon.min_order_value || 0)) return 0

  if (coupon.discount_type === 'percentage') {
    const rawDiscount = (orderSubtotal * coupon.discount_value) / 100
    return Math.min(rawDiscount, orderSubtotal)
  }
  if (coupon.discount_type === 'flat') {
    return Math.min(coupon.discount_value, orderSubtotal)
  }
  return 0
}

// ── Test Comparison Limit Logic ─────────────────────────────────────────────
function toggleCompare(currentList, product) {
  const exists = currentList.some((p) => p.id === product.id)
  if (exists) {
    return currentList.filter((p) => p.id !== product.id)
  }
  if (currentList.length >= 3) {
    throw new Error('You can compare a maximum of 3 products at a time.')
  }
  return [...currentList, product]
}

// ── Test Loyalty Points Calculation ─────────────────────────────────────────
function calculateLoyaltyPoints(orderAmount) {
  if (orderAmount <= 0) return 0
  // 1 point per 100 INR spent
  return Math.floor(orderAmount / 100)
}

describe('Hackathon Innovation: Coupon Discount Engine', () => {
  it('applies percentage discount correctly when above min order value', () => {
    const coupon = {
      code: 'SUMMER20',
      discount_type: 'percentage',
      discount_value: 20,
      min_order_value: 500,
      is_active: true,
    }
    const discount = calculateDiscount(coupon, 1000)
    expect(discount).toBe(200)
  })

  it('rejects discount when order value is below minimum threshold', () => {
    const coupon = {
      code: 'BIGSAVINGS',
      discount_type: 'flat',
      discount_value: 100,
      min_order_value: 999,
      is_active: true,
    }
    const discount = calculateDiscount(coupon, 500)
    expect(discount).toBe(0)
  })

  it('applies flat discount correctly without exceeding order total', () => {
    const coupon = {
      code: 'FLAT500',
      discount_type: 'flat',
      discount_value: 500,
      min_order_value: 0,
      is_active: true,
    }
    const discount = calculateDiscount(coupon, 300)
    expect(discount).toBe(300) // Cannot discount more than order total
  })

  it('validates coupon schema correctly with Zod', () => {
    const valid = couponSchema.safeParse({
      code: 'FESTIVE50',
      discount_type: 'percentage',
      discount_value: 50,
      min_order_value: 1000,
    })
    expect(valid.success).toBe(true)

    const invalid = couponSchema.safeParse({
      code: 'lowercase-bad',
      discount_type: 'invalid_type',
      discount_value: -10,
    })
    expect(invalid.success).toBe(false)
  })
})

describe('Hackathon Innovation: Product Comparison Engine', () => {
  const p1 = { id: 'p1', name: 'Artisan Shawl', price: 1200 }
  const p2 = { id: 'p2', name: 'Clay Pot', price: 400 }
  const p3 = { id: 'p3', name: 'Brass Diya', price: 850 }
  const p4 = { id: 'p4', name: 'Handmade Soap', price: 150 }

  it('adds products to comparison list up to limit of 3', () => {
    let list = []
    list = toggleCompare(list, p1)
    expect(list.length).toBe(1)
    list = toggleCompare(list, p2)
    expect(list.length).toBe(2)
    list = toggleCompare(list, p3)
    expect(list.length).toBe(3)
  })

  it('enforces hard limit of 3 products maximum', () => {
    const list = [p1, p2, p3]
    expect(() => toggleCompare(list, p4)).toThrow(
      'You can compare a maximum of 3 products at a time.'
    )
  })

  it('removes product if already in comparison list (toggle behavior)', () => {
    let list = [p1, p2]
    list = toggleCompare(list, p1)
    expect(list.length).toBe(1)
    expect(list[0].id).toBe('p2')
  })
})

describe('Hackathon Innovation: Loyalty & Customer Engagement', () => {
  it('awards 1 loyalty point per ₹100 spent', () => {
    expect(calculateLoyaltyPoints(99)).toBe(0)
    expect(calculateLoyaltyPoints(100)).toBe(1)
    expect(calculateLoyaltyPoints(1250)).toBe(12)
    expect(calculateLoyaltyPoints(5999)).toBe(59)
  })

  it('handles negative or zero order totals safely', () => {
    expect(calculateLoyaltyPoints(0)).toBe(0)
    expect(calculateLoyaltyPoints(-500)).toBe(0)
  })
})

describe('Hackathon Innovation: Content Sanitization & Input Validation', () => {
  it('strips dangerous HTML and scripts to prevent stored XSS', () => {
    const maliciousInput = '<script>alert("hacked")</script>Authentic Silk Saree'
    const sanitized = sanitizeText(maliciousInput)
    expect(sanitized).toBe('alert("hacked")Authentic Silk Saree')
    expect(sanitized).not.toContain('<script>')
  })

  it('strips javascript: protocol URI schemes', () => {
    const dirty = 'javascript:void(0)'
    expect(sanitizeText(dirty)).toBe('void(0)')
  })

  it('validates customer reviews and report listing schemas', () => {
    const goodReview = reviewSchema.safeParse({
      rating: 5,
      body: 'Excellent handcrafted product! Highly recommend this local artisan.',
    })
    expect(goodReview.success).toBe(true)

    const shortReview = reviewSchema.safeParse({
      rating: 5,
      body: 'Good',
    })
    expect(shortReview.success).toBe(false)

    const goodReport = reportListingSchema.safeParse({
      reason: 'Incorrect price listed by vendor, claims ₹0 in store window.',
    })
    expect(goodReport.success).toBe(true)
  })
})
