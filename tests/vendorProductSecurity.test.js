import { describe, it, expect } from 'vitest'
import { sanitizeProductData } from '@/api/productsApi'
import { validateProductImageFile, MAX_IMAGE_SIZE_BYTES } from '@/utils/imageCompressor'

describe('Vendor Product Security, Isolation & RLS Integrity', () => {

  describe('1. Text Sanitization & XSS Prevention', () => {
    it('strips script tags and malicious attributes from product name', () => {
      const dirty = {
        name: 'Terracotta Pot <script>alert("hacked")</script>',
        brand: 'Artisan <img src=x onerror=alert(1)>',
        short_description: '<a href="javascript:stealCookies()">Click me</a> Amazing item',
        description: 'Safe text with <b>bold</b> and <script>fetch("evil.com")</script>',
        tags: ['pottery', '<script>alert(1)</script>', 'clay'],
      }

      const clean = sanitizeProductData(dirty)

      expect(clean.name).toBe('Terracotta Pot')
      expect(clean.brand).toBe('Artisan')
      expect(clean.short_description).toBe('Click me Amazing item')
      expect(clean.description).toBe('Safe text with bold and')
      expect(clean.tags).toEqual(['pottery', 'clay'])
    })

    it('sanitizes variant names and attribute keys/values', () => {
      const dirty = {
        name: 'Brass Lamp',
        variants: [
          { name: 'Large <svg onload=alert(1)>', sku: 'SKU-01<script>' },
        ],
        attributes: [
          { key: 'Material<script>', value: 'Brass <iframe src=evil.com></iframe>' },
        ],
      }

      const clean = sanitizeProductData(dirty)

      expect(clean.variants[0].name).toBe('Large')
      expect(clean.variants[0].sku).toBe('SKU-01')
      expect(clean.attributes[0].key).toBe('Material')
      expect(clean.attributes[0].value).toBe('Brass')
    })
  })

  describe('2. Image Upload Security & 5MB File Limit', () => {
    it('rejects disallowed file MIME types like executable or SVG scripts', () => {
      const svgFile = { name: 'image.svg', type: 'image/svg+xml', size: 1024 }
      expect(validateProductImageFile(svgFile)).toContain('Invalid file type')

      const exeFile = { name: 'malware.exe', type: 'application/x-msdownload', size: 1024 }
      expect(validateProductImageFile(exeFile)).toContain('Invalid file type')

      const pdfFile = { name: 'doc.pdf', type: 'application/pdf', size: 1024 }
      expect(validateProductImageFile(pdfFile)).toContain('Invalid file type')
    })

    it('rejects files exceeding the 5 MB limit', () => {
      const oversizedFile = {
        name: 'heavy_photo.jpg',
        type: 'image/jpeg',
        size: MAX_IMAGE_SIZE_BYTES + 1024, // 5MB + 1KB
      }
      expect(validateProductImageFile(oversizedFile)).toContain('exceeds the maximum allowed limit of 5 MB')
    })

    it('accepts valid JPEG, PNG, and WebP images within 5 MB', () => {
      const validJpg = { name: 'product.jpg', type: 'image/jpeg', size: 2 * 1024 * 1024 }
      expect(validateProductImageFile(validJpg)).toBeNull()

      const validPng = { name: 'product.png', type: 'image/png', size: 3 * 1024 * 1024 }
      expect(validateProductImageFile(validPng)).toBeNull()

      const validWebp = { name: 'product.webp', type: 'image/webp', size: 1 * 1024 * 1024 }
      expect(validateProductImageFile(validWebp)).toBeNull()
    })
  })

  describe('3. RLS Policy Simulation & Cross-Vendor Isolation', () => {
    const vendorA = {
      profileId: 'usr-vendor-a-uuid',
      vendorId: 'vnd-vendor-a-uuid',
    }

    const vendorB = {
      profileId: 'usr-vendor-b-uuid',
      vendorId: 'vnd-vendor-b-uuid',
    }

    const customerUser = {
      profileId: 'usr-customer-uuid',
      role: 'customer',
    }

    const mockProducts = [
      {
        id: 'prod-001',
        vendor_id: vendorA.vendorId,
        name: "Vendor A's Live Lamp",
        status: 'active',
        is_active: true,
        deleted_at: null,
      },
      {
        id: 'prod-002',
        vendor_id: vendorA.vendorId,
        name: "Vendor A's Secret Draft",
        status: 'draft',
        is_active: false,
        deleted_at: null,
      },
      {
        id: 'prod-003',
        vendor_id: vendorA.vendorId,
        name: "Vendor A's Archived Item",
        status: 'archived',
        is_active: false,
        deleted_at: '2026-10-24T10:00:00Z',
      },
      {
        id: 'prod-004',
        vendor_id: vendorB.vendorId,
        name: "Vendor B's Silk Scarf",
        status: 'active',
        is_active: true,
        deleted_at: null,
      },
    ]

    // Simulate RLS "products: vendor own select"
    function rlsSelectForVendor(callerVendorId, rows) {
      return rows.filter(p => p.vendor_id === callerVendorId && p.deleted_at === null)
    }

    // Simulate RLS "products: public select active"
    function rlsSelectForPublic(rows) {
      return rows.filter(p => p.status === 'active' && p.deleted_at === null)
    }

    it('Vendor A sees only their own non-deleted products (active, draft, paused)', () => {
      const results = rlsSelectForVendor(vendorA.vendorId, mockProducts)
      expect(results.length).toBe(2) // prod-001 and prod-002
      expect(results.map(r => r.id)).toEqual(['prod-001', 'prod-002'])
      expect(results.some(r => r.vendor_id === vendorB.vendorId)).toBe(false)
    })

    it('Vendor B cannot read Vendor A draft products', () => {
      const results = rlsSelectForVendor(vendorB.vendorId, mockProducts)
      expect(results.length).toBe(1)
      expect(results[0].id).toBe('prod-004')
      expect(results.some(r => r.id === 'prod-002')).toBe(false)
    })

    it('Customer and signed-out guests see ONLY active, non-deleted products', () => {
      const publicView = rlsSelectForPublic(mockProducts)
      expect(publicView.length).toBe(2)
      expect(publicView.map(p => p.id)).toEqual(['prod-001', 'prod-004'])
      // Draft and archived items are completely hidden
      expect(publicView.some(p => p.status === 'draft')).toBe(false)
      expect(publicView.some(p => p.status === 'archived')).toBe(false)
    })

    it('enforces that vendor cannot mutate is_featured or average_rating', () => {
      const original = {
        id: 'prod-001',
        vendor_id: vendorA.vendorId,
        is_featured: false,
        average_rating: 0,
        review_count: 0,
      }

      // Simulated trigger: trg_product_status_transition immutability guard
      function applyVendorUpdate(oldRow, incoming, callerRole) {
        if (callerRole !== 'admin') {
          return {
            ...incoming,
            is_featured: oldRow.is_featured,
            average_rating: oldRow.average_rating,
            review_count: oldRow.review_count,
            vendor_id: oldRow.vendor_id,
          }
        }
        return incoming
      }

      const maliciousAttempt = {
        ...original,
        is_featured: true, // Attempt to feature self
        average_rating: 5.0, // Attempt to fake 5 stars
        review_count: 500, // Attempt to fake 500 reviews
        vendor_id: 'other-vendor-id', // Attempt to reassign
      }

      const protectedResult = applyVendorUpdate(original, maliciousAttempt, 'vendor')

      expect(protectedResult.is_featured).toBe(false)
      expect(protectedResult.average_rating).toBe(0)
      expect(protectedResult.review_count).toBe(0)
      expect(protectedResult.vendor_id).toBe(vendorA.vendorId)
    })
  })

})
