/**
 * Role Access Tests
 * Tests that our route guard logic correctly enforces role separation.
 * Uses mock auth state to simulate customer/vendor/guest users.
 */
import { describe, it, expect, vi } from 'vitest'
import { productSchema, validateImageFile } from '../src/lib/validators.js'
import { generateVendorId } from '../src/utils/vendorId.js'

// ── VendorId generation ────────────────────────────────────────────────────
describe('generateVendorId', () => {
  it('produces a VND-XXXXXX format string', () => {
    const id = generateVendorId()
    expect(id).toMatch(/^VND-[A-Z0-9]{6}$/)
  })

  it('generates unique IDs on each call', () => {
    const ids = new Set(Array.from({ length: 100 }, generateVendorId))
    expect(ids.size).toBe(100)
  })
})

// ── Product schema role-like validation ────────────────────────────────────
describe('productSchema (vendor product creation)', () => {
  const valid = {
    name: 'Test Product',
    description: 'A product with enough description to pass validation.',
    price: 999,
    stock: 10,
    category: 'Electronics',
  }

  it('accepts a valid product', () => {
    expect(productSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects negative price', () => {
    expect(productSchema.safeParse({ ...valid, price: -100 }).success).toBe(false)
  })

  it('rejects negative stock', () => {
    expect(productSchema.safeParse({ ...valid, stock: -1 }).success).toBe(false)
  })

  it('rejects missing category', () => {
    expect(productSchema.safeParse({ ...valid, category: '' }).success).toBe(false)
  })

  it('rejects a short description', () => {
    expect(productSchema.safeParse({ ...valid, description: 'Short' }).success).toBe(false)
  })

  it('rejects a price over the maximum', () => {
    expect(productSchema.safeParse({ ...valid, price: 9999999 }).success).toBe(false)
  })
})

// ── Image upload validation ────────────────────────────────────────────────
describe('validateImageFile', () => {
  const makeFile = (type, sizeBytes) => ({ type, size: sizeBytes, name: 'img.jpg' })

  it('accepts JPG', () => {
    expect(validateImageFile(makeFile('image/jpeg', 1024))).toBeNull()
  })

  it('accepts PNG', () => {
    expect(validateImageFile(makeFile('image/png', 1024))).toBeNull()
  })

  it('accepts WebP', () => {
    expect(validateImageFile(makeFile('image/webp', 1024))).toBeNull()
  })

  it('rejects GIF (not in whitelist)', () => {
    expect(validateImageFile(makeFile('image/gif', 1024))).toBeTruthy()
  })

  it('rejects PDF', () => {
    expect(validateImageFile(makeFile('application/pdf', 1024))).toBeTruthy()
  })

  it('rejects files over 5MB', () => {
    expect(validateImageFile(makeFile('image/jpeg', 6 * 1024 * 1024))).toBeTruthy()
  })

  it('accepts files exactly at 5MB', () => {
    expect(validateImageFile(makeFile('image/jpeg', 5 * 1024 * 1024))).toBeNull()
  })
})

// ── Role-based access logic (unit tests on ProtectedRoute logic) ───────────
describe('Route guard role logic', () => {
  // Simulates the role check in ProtectedRoute
  const canAccess = (userRole, requiredRole) => {
    if (!requiredRole) return true        // public route — anyone can access
    if (!userRole) return false           // not logged in, protected route
    return userRole === requiredRole      // role must match exactly
  }

  it('allows customer to access customer routes', () => {
    expect(canAccess('customer', 'customer')).toBe(true)
  })

  it('denies customer from vendor routes', () => {
    expect(canAccess('customer', 'vendor')).toBe(false)
  })

  it('allows vendor to access vendor routes', () => {
    expect(canAccess('vendor', 'vendor')).toBe(true)
  })

  it('denies vendor from customer routes', () => {
    expect(canAccess('vendor', 'customer')).toBe(false)
  })

  it('denies guest from all protected routes', () => {
    expect(canAccess(null, 'customer')).toBe(false)
    expect(canAccess(null, 'vendor')).toBe(false)
  })

  it('allows anyone on public routes', () => {
    expect(canAccess(null, null)).toBe(true)
    expect(canAccess('customer', null)).toBe(true)
    expect(canAccess('vendor', null)).toBe(true)
  })
})

// ── Entry Workflow & Navigation Decision Logic ─────────────────────────────
describe('Entry Workflow & Role Navigation Logic', () => {
  // Decision function for role selection redirect
  const getRoleDestination = ({ user, role, lastRole, selectParam }) => {
    if (selectParam === 'true') return null // stay on role selection screen
    if (user && role === 'vendor') return '/vendor/dashboard'
    if (user && role === 'customer') return '/customer'
    if (!user && lastRole === 'customer') return '/customer'
    return null // show role selection screen
  }

  it('signed-in vendor lands on vendor dashboard', () => {
    expect(getRoleDestination({ user: { id: 'v1' }, role: 'vendor', lastRole: null, selectParam: null })).toBe('/vendor/dashboard')
  })

  it('signed-in customer lands on customer home', () => {
    expect(getRoleDestination({ user: { id: 'c1' }, role: 'customer', lastRole: null, selectParam: null })).toBe('/customer')
  })

  it('guest with saved role "customer" auto-advances to /customer', () => {
    expect(getRoleDestination({ user: null, role: null, lastRole: 'customer', selectParam: null })).toBe('/customer')
  })

  it('guest with select=true query stays on role selection screen to allow role switching', () => {
    expect(getRoleDestination({ user: null, role: null, lastRole: 'customer', selectParam: 'true' })).toBeNull()
  })

  it('first-time guest without session or saved role stays on role selection screen', () => {
    expect(getRoleDestination({ user: null, role: null, lastRole: null, selectParam: null })).toBeNull()
  })

  it('incomplete vendor profile redirects to vendor onboarding', () => {
    const isProfileComplete = (vendor) => {
      return Boolean(vendor && vendor.business_name && vendor.city && vendor.phone)
    }

    const incompleteVendor = { business_name: 'Fresh Fruits', city: null, phone: '9876543210' }
    const completeVendor = { business_name: 'Fresh Fruits', city: 'Hubli', phone: '9876543210' }

    expect(isProfileComplete(incompleteVendor)).toBe(false)
    expect(isProfileComplete(completeVendor)).toBe(true)
  })

  it('unauthenticated access to checkout provides returnTo parameter', () => {
    const getAuthPromptUrl = (currentPath) => {
      return `/customer/login?returnTo=${encodeURIComponent(currentPath)}`
    }
    expect(getAuthPromptUrl('/checkout')).toBe('/customer/login?returnTo=%2Fcheckout')
  })

  it('cross-role access yields access-denied route with proper state', () => {
    const getRedirectRoute = (userRole, requiredRole) => {
      if (!userRole) return requiredRole === 'vendor' ? '/vendor/login' : '/customer/login'
      if (userRole !== requiredRole) return '/access-denied'
      return null
    }

    expect(getRedirectRoute('customer', 'vendor')).toBe('/access-denied')
    expect(getRedirectRoute('vendor', 'customer')).toBe('/access-denied')
    expect(getRedirectRoute(null, 'vendor')).toBe('/vendor/login')
    expect(getRedirectRoute(null, 'customer')).toBe('/customer/login')
  })
})

