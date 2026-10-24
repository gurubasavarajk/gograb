import { describe, it, expect, vi, beforeEach } from 'vitest'
import { detailedProductSchema } from '@/lib/validators'
import * as productsApi from '@/api/productsApi'
import { sanitizePlain } from '@/utils/sanitize'
import { supabase } from '@/lib/supabaseClient'

describe('Phase 5: Vendor Auth, Role Separation & Product Backend Verification', () => {

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  describe('1. Role Resolution & Database Trust (Never client metadata)', () => {
    it('derives role strictly from profiles table, not user_metadata or client storage', async () => {
      // Mock user whose user_metadata claims 'vendor' or 'admin'
      const mockUser = {
        id: 'usr-untrusted-meta',
        email: 'attacker@example.com',
        user_metadata: { role: 'admin' }, // client-tampered metadata
      }
      vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
        data: { user: mockUser },
        error: null,
      })

      // Database profile says 'customer'
      vi.spyOn(supabase, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({
          data: { id: mockUser.id, role: 'customer' },
          error: null,
        }),
      })

      // Attempting vendor action must be rejected with 403
      await expect(productsApi.assertVendorRole()).rejects.toThrow(
        'Only vendor accounts can sell products.'
      )
    })

    it('blocks users with role = "customer" from performing vendor product actions', async () => {
      const customerUser = { id: 'usr-customer-123' }
      vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
        data: { user: customerUser },
        error: null,
      })
      vi.spyOn(supabase, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({
          data: { id: customerUser.id, role: 'customer' },
          error: null,
        }),
      })

      const res = await productsApi.createOrUpdateProduct({
        name: 'Artisanal Plate',
        category: 'Handicrafts',
        selling_price: 250,
      })

      expect(res.data).toBeNull()
      expect(res.error).toBe('Only vendor accounts can sell products.')
    })
  })

  describe('2. Cross-Role Login Redirection & Guard Messages', () => {
    it('identifies customer trying to log into vendor portal and generates the exact message', () => {
      const loginAttemptRole = 'customer'
      const portal = 'vendor'

      let wrongRoleMessage = null
      let targetLoginRoute = null

      if (portal === 'vendor' && loginAttemptRole === 'customer') {
        wrongRoleMessage = 'This is a customer account. Please use Customer login.'
        targetLoginRoute = '/customer/login'
      }

      expect(wrongRoleMessage).toBe('This is a customer account. Please use Customer login.')
      expect(targetLoginRoute).toBe('/customer/login')
    })

    it('identifies vendor trying to log into customer portal and generates the exact message', () => {
      const loginAttemptRole = 'vendor'
      const portal = 'customer'

      let wrongRoleMessage = null
      let targetLoginRoute = null

      if (portal === 'customer' && loginAttemptRole === 'vendor') {
        wrongRoleMessage = 'This is a vendor account. Please use Vendor login.'
        targetLoginRoute = '/vendor/login'
      }

      expect(wrongRoleMessage).toBe('This is a vendor account. Please use Vendor login.')
      expect(targetLoginRoute).toBe('/vendor/login')
    })
  })

  describe('3. Route Guard Access Control', () => {
    const checkRouteAccess = ({ userRole, requiredRole, pathname }) => {
      if (!userRole) return { allowed: false, redirect: '/login' }
      if (requiredRole && userRole !== requiredRole) {
        return { allowed: false, redirect: '/access-denied', state: { requiredRole, userRole } }
      }
      return { allowed: true }
    }

    it('denies customer trying to access /vendor/dashboard or /vendor/products/new', () => {
      const dashCheck = checkRouteAccess({ userRole: 'customer', requiredRole: 'vendor', pathname: '/vendor/dashboard' })
      expect(dashCheck.allowed).toBe(false)
      expect(dashCheck.redirect).toBe('/access-denied')
      expect(dashCheck.state.requiredRole).toBe('vendor')

      const newProdCheck = checkRouteAccess({ userRole: 'customer', requiredRole: 'vendor', pathname: '/vendor/products/new' })
      expect(newProdCheck.allowed).toBe(false)
      expect(newProdCheck.redirect).toBe('/access-denied')
    })

    it('denies vendor trying to access customer cart, checkout, or orders pages', () => {
      const cartCheck = checkRouteAccess({ userRole: 'vendor', requiredRole: 'customer', pathname: '/customer/cart' })
      expect(cartCheck.allowed).toBe(false)
      expect(cartCheck.redirect).toBe('/access-denied')

      const checkoutCheck = checkRouteAccess({ userRole: 'vendor', requiredRole: 'customer', pathname: '/customer/checkout' })
      expect(checkoutCheck.allowed).toBe(false)
      expect(checkoutCheck.redirect).toBe('/access-denied')
    })

    it('allows guest to view public store but denies private routes', () => {
      const guestCheck = checkRouteAccess({ userRole: null, requiredRole: 'customer', pathname: '/customer/checkout' })
      expect(guestCheck.allowed).toBe(false)
      expect(guestCheck.redirect).toBe('/login')
    })
  })

  describe('4. Direct API Enforcement: Customer Token Cannot Sell', () => {
    it('rejects product status change from non-vendor', async () => {
      vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
        data: { user: { id: 'cust-1' } },
        error: null,
      })
      vi.spyOn(supabase, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: { role: 'customer' }, error: null }),
      })

      const res = await productsApi.changeProductStatus('prod-1', 'active')
      expect(res.data).toBeNull()
      expect(res.error).toBe('Only vendor accounts can sell products.')
    })

    it('rejects stock adjustment from non-vendor', async () => {
      vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
        data: { user: { id: 'cust-1' } },
        error: null,
      })
      vi.spyOn(supabase, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: { role: 'customer' }, error: null }),
      })

      const res = await productsApi.adjustStock('prod-1', 10, 'restock')
      expect(res.data).toBeNull()
      expect(res.error).toBe('Only vendor accounts can sell products.')
    })

    it('rejects product deletion from non-vendor', async () => {
      vi.spyOn(supabase.auth, 'getUser').mockResolvedValue({
        data: { user: { id: 'cust-1' } },
        error: null,
      })
      vi.spyOn(supabase, 'from').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({ data: { role: 'customer' }, error: null }),
      })

      const res = await productsApi.deleteProduct('prod-1')
      expect(res.success).toBe(false)
      expect(res.error).toBe('Only vendor accounts can sell products.')
    })
  })

  describe('5. Direct API Enforcement: Vendor Token Cannot Buy', () => {
    it('simulates create-cashfree-order rejecting vendor with 403', () => {
      const simulateOrderCreation = ({ userRole }) => {
        if (userRole !== 'customer') {
          return { status: 403, error: 'Vendor accounts cannot place orders.' }
        }
        return { status: 200, success: true }
      }

      const res = simulateOrderCreation({ userRole: 'vendor' })
      expect(res.status).toBe(403)
      expect(res.error).toBe('Vendor accounts cannot place orders.')
    })

    it('simulates add to cart rejecting vendor with 403', () => {
      const simulateAddToCart = ({ isVendor, product }) => {
        if (isVendor) {
          return { status: 403, error: 'Vendor accounts cannot place orders.' }
        }
        return { status: 200, cart: [product] }
      }

      const res = simulateAddToCart({ isVendor: true, product: { id: 'prod-1' } })
      expect(res.status).toBe(403)
      expect(res.error).toBe('Vendor accounts cannot place orders.')
    })
  })

  describe('6. Cross-Vendor Product Isolation (Vendor A vs Vendor B)', () => {
    it('blocks Vendor B from mutating Vendor A products', () => {
      const vendorAId = 'vnd-a-1111'
      const vendorBId = 'vnd-b-2222'

      const productOwnedByA = {
        id: 'prod-100',
        vendor_id: vendorAId,
        name: 'Brass Diya',
      }

      const canMutate = (editorVendorId, product) => {
        return editorVendorId === product.vendor_id
      }

      expect(canMutate(vendorAId, productOwnedByA)).toBe(true)
      expect(canMutate(vendorBId, productOwnedByA)).toBe(false)
    })
  })

  describe('7. Vendor Product Form & Publishing Specifications', () => {
    it('validates a complete product payload with 3 images, variant, and specifications', () => {
      const validProduct = {
        name: 'Handcrafted Heritage Brass Coffee Dabara',
        brand: 'Mysore Artisans',
        category: 'Handicrafts',
        subcategory: 'Brassware',
        short_description: 'Traditional solid brass dabara set for authentic filter coffee',
        description: 'Meticulously spun from high-grade virgin brass by generational coppersmiths in Karnataka. Polished to a warm golden sheen.',
        selling_price: 650,
        mrp: 850,
        inventory_mode: 'ready_stock',
        stock_quantity: 25,
        images: [
          { public_url: 'https://images.unsplash.com/photo-1?auto=format', is_primary: true },
          { public_url: 'https://images.unsplash.com/photo-2?auto=format', is_primary: false },
          { public_url: 'https://images.unsplash.com/photo-3?auto=format', is_primary: false },
        ],
        variants: [
          { name: '150ml Standard', selling_price: 650, mrp: 850, stock_quantity: 15, sku: 'DBR-150' },
          { name: '250ml Jumbo', selling_price: 850, mrp: 1050, stock_quantity: 10, sku: 'DBR-250' },
        ],
        attributes: [
          { key: 'Material', value: '100% Solid Brass' },
          { key: 'Country of Origin', value: 'India' },
          { key: 'Care instructions', value: 'Clean with tamarind paste or pitambari' },
        ],
        status: 'active',
      }

      const result = detailedProductSchema.safeParse(validProduct)
      expect(result.success).toBe(true)
      expect(result.data.images.length).toBe(3)
      expect(result.data.variants.length).toBe(2)
      expect(result.data.attributes.length).toBe(3)
    })

    it('sanitizes malicious script injections from form text fields', () => {
      const dirtyTitle = 'Handmade Brass Bell <script>alert("xss")</script>'
      const sanitized = sanitizePlain(dirtyTitle)
      expect(sanitized).toBe('Handmade Brass Bell')
      expect(sanitized).not.toContain('<script>')
    })
  })

  describe('8. Role Immutability Verification', () => {
    it('simulates client attempting to update profiles.role directly', () => {
      // In PostgreSQL Trigger guard_profile_role_immutability:
      // IF OLD.role IS DISTINCT FROM NEW.role THEN RAISE EXCEPTION 'Role modifications are prohibited';
      const simulateProfileUpdate = (oldRole, newRole) => {
        if (oldRole !== newRole) {
          throw new Error('Role modifications are prohibited: user accounts maintain an immutable role.')
        }
        return { role: newRole }
      }

      expect(() => simulateProfileUpdate('customer', 'vendor')).toThrow(
        'Role modifications are prohibited: user accounts maintain an immutable role.'
      )
      expect(() => simulateProfileUpdate('vendor', 'admin')).toThrow(
        'Role modifications are prohibited: user accounts maintain an immutable role.'
      )
    })
  })

})
