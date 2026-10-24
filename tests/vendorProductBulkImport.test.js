import { describe, it, expect, vi } from 'vitest'
import * as productsApi from '@/api/productsApi'
import { csvProductRowSchema } from '@/lib/validators'
import { supabase } from '@/lib/supabaseClient'

describe('Vendor Product Bulk CSV Import & Template Generator', () => {

  describe('1. CSV Row Schema Validation', () => {
    it('accepts valid CSV row values', () => {
      const valid = csvProductRowSchema.safeParse({
        name: 'Handcrafted Terracotta Plate',
        category: 'Pottery & Ceramics',
        selling_price: 350,
        mrp: 450,
        stock_quantity: 25,
        inventory_mode: 'ready_stock',
        sku: 'TCP-001',
      })
      expect(valid.success).toBe(true)
    })

    it('rejects row with missing title', () => {
      const invalid = csvProductRowSchema.safeParse({
        name: '',
        category: 'Pottery',
        selling_price: 200,
      })
      expect(invalid.success).toBe(false)
      expect(invalid.error.issues[0].message).toContain('Title must be at least 3 characters')
    })

    it('rejects row with non-positive selling price', () => {
      const invalid = csvProductRowSchema.safeParse({
        name: 'Clay Cup',
        category: 'Pottery',
        selling_price: -10,
      })
      expect(invalid.success).toBe(false)
      expect(invalid.error.issues[0].message).toContain('Selling price must be positive')
    })

    it('rejects row with negative stock', () => {
      const invalid = csvProductRowSchema.safeParse({
        name: 'Clay Cup',
        category: 'Pottery',
        selling_price: 100,
        stock_quantity: -5,
      })
      expect(invalid.success).toBe(false)
      expect(invalid.error.issues[0].message).toContain('Stock cannot be negative')
    })
  })

  describe('2. 200 Row Limit Enforcement', () => {
    it('rejects uploads with more than 200 product rows', async () => {
      const header = 'name,category,selling_price,stock_quantity\n'
      const rows = Array.from({ length: 201 }, (_, i) => `"Product ${i + 1}","Crafts",100,10`).join('\n')
      const csv = header + rows

      const res = await productsApi.bulkImportProducts(csv, 'vendor-uuid')

      expect(res.error).toContain('Maximum allowed per upload is 200 rows')
      expect(res.total).toBe(201)
      expect(res.created).toBe(0)
    })

    it('handles empty CSV input gracefully', async () => {
      const res = await productsApi.bulkImportProducts('', 'vendor-uuid')
      expect(res.error).toContain('empty or missing headers')
      expect(res.total).toBe(0)
    })
  })

  describe('3. Row-by-Row Reporting with Mixed Valid and Invalid Rows', () => {
    it('reports specific row numbers and field errors for invalid rows', async () => {
      vi.spyOn(supabase, 'rpc').mockResolvedValue({
        data: { success: true, id: 'mock-created-id' },
        error: null,
      })

      const csv = [
        'name,category,selling_price,mrp,stock_quantity,sku',
        '"Handmade Brass Bell","Metal Crafts",500,600,15,"BELL-01"',
        '"","Pottery",200,250,10,"BAD-TITLE"', // Row 3: empty title
        '"Copper Water Bottle","Metal Crafts",-50,800,20,"BAD-PRICE"', // Row 4: negative price
      ].join('\n')

      const res = await productsApi.bulkImportProducts(csv, 'vendor-uuid')

      expect(res.total).toBe(3)
      // Rows 3 and 4 are flagged
      expect(res.errors.length).toBe(2)
      expect(res.errors[0].row).toBe(3)
      expect(res.errors[0].error).toContain('Title must be at least 3 characters')

      expect(res.errors[1].row).toBe(4)
      expect(res.errors[1].error).toContain('Selling price must be positive')
    })
  })

})
