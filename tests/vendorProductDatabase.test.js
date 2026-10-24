import { describe, it, expect } from 'vitest'
import { detailedProductSchema, productVariantSchema, productAttributeSchema } from '@/lib/validators'

describe('Vendor Product Database Schemas, Constraints & Business Rules', () => {

  describe('1. Name and Description Length Constraints', () => {
    it('rejects product titles shorter than 3 characters', () => {
      const res = detailedProductSchema.safeParse({
        name: 'AB',
        category: 'Handicrafts',
        selling_price: 150,
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Product title must be between 3 and 150 characters')
    })

    it('rejects product titles longer than 150 characters', () => {
      const res = detailedProductSchema.safeParse({
        name: 'A'.repeat(151),
        category: 'Handicrafts',
        selling_price: 150,
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Product title must be between 3 and 150 characters')
    })

    it('rejects short descriptions longer than 300 characters', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Valid Brass Vessel',
        category: 'Handicrafts',
        selling_price: 500,
        short_description: 'A'.repeat(301),
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Short description cannot exceed 300 characters')
    })

    it('rejects descriptions longer than 5000 characters', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Valid Brass Vessel',
        category: 'Handicrafts',
        selling_price: 500,
        description: 'A'.repeat(5001),
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Description cannot exceed 5000 characters')
    })
  })

  describe('2. Pricing & MRP Constraints', () => {
    it('rejects selling price <= 0', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Ceramic Mug',
        category: 'Pottery',
        selling_price: 0,
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Selling price must be greater than ₹0')
    })

    it('rejects negative selling price', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Ceramic Mug',
        category: 'Pottery',
        selling_price: -50,
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Selling price must be greater than ₹0')
    })

    it('rejects MRP less than selling price', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Pure Honey 500g',
        category: 'Food & Spices',
        selling_price: 450,
        mrp: 350, // Invalid: MRP < selling price
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Original MRP must be greater than or equal to selling price')
    })

    it('accepts valid selling price and higher MRP', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Pure Honey 500g',
        category: 'Food & Spices',
        selling_price: 450,
        mrp: 600,
        stock_quantity: 20,
      })
      expect(res.success).toBe(true)
      expect(res.data.selling_price).toBe(450)
      expect(res.data.mrp).toBe(600)
    })
  })

  describe('3. Stock and Inventory Mode Rules', () => {
    it('rejects negative stock quantities', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Wood Carving',
        category: 'Wooden Crafts',
        selling_price: 800,
        stock_quantity: -5,
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Stock cannot be negative')
    })

    it('allows stock = 0 for out-of-stock ready_stock item', () => {
      const res = detailedProductSchema.safeParse({
        name: 'Wood Carving',
        category: 'Wooden Crafts',
        selling_price: 800,
        stock_quantity: 0,
        inventory_mode: 'ready_stock',
      })
      expect(res.success).toBe(true)
      expect(res.data.stock_quantity).toBe(0)
    })

    it('validates made_to_order and limited_capacity modes', () => {
      const mto = detailedProductSchema.safeParse({
        name: 'Custom Tailored Silk Sari',
        category: 'Clothing & Textiles',
        selling_price: 3500,
        inventory_mode: 'made_to_order',
        preparation_days: 5,
      })
      expect(mto.success).toBe(true)
      expect(mto.data.inventory_mode).toBe('made_to_order')

      const limited = detailedProductSchema.safeParse({
        name: 'Artisan Sourdough Loaf',
        category: 'Food & Spices',
        selling_price: 180,
        inventory_mode: 'limited_capacity',
        capacity_per_period: 20,
        capacity_period: 'per day',
      })
      expect(limited.success).toBe(true)
      expect(limited.data.inventory_mode).toBe('limited_capacity')
      expect(limited.data.capacity_per_period).toBe(20)
    })
  })

  describe('4. Imagery Constraints (Max 8)', () => {
    it('rejects more than 8 images per product', () => {
      const nineImages = Array.from({ length: 9 }, (_, i) => ({
        public_url: `https://images.gograb.in/img_${i}.webp`,
        is_primary: i === 0,
      }))

      const res = detailedProductSchema.safeParse({
        name: 'Terracotta Planter',
        category: 'Home & Living',
        selling_price: 250,
        images: nineImages,
      })
      expect(res.success).toBe(false)
      expect(res.error.issues[0].message).toContain('Maximum 8 images allowed per product')
    })

    it('accepts 8 images or fewer', () => {
      const eightImages = Array.from({ length: 8 }, (_, i) => ({
        public_url: `https://images.gograb.in/img_${i}.webp`,
        is_primary: i === 0,
      }))

      const res = detailedProductSchema.safeParse({
        name: 'Terracotta Planter',
        category: 'Home & Living',
        selling_price: 250,
        images: eightImages,
      })
      expect(res.success).toBe(true)
    })
  })

  describe('5. Product Variants & Specifications', () => {
    it('validates variant schema', () => {
      const variant = productVariantSchema.safeParse({
        name: 'Large - Blue',
        selling_price: 850,
        mrp: 1000,
        stock_quantity: 12,
        sku: 'V-LG-BLU',
      })
      expect(variant.success).toBe(true)
      expect(variant.data.name).toBe('Large - Blue')
    })

    it('rejects variant with negative stock', () => {
      const variant = productVariantSchema.safeParse({
        name: 'Small',
        selling_price: 500,
        stock_quantity: -1,
      })
      expect(variant.success).toBe(false)
    })

    it('validates attribute key-value pairs', () => {
      const attr = productAttributeSchema.safeParse({
        key: 'Material',
        value: '100% Solid Brass',
        sort_order: 1,
      })
      expect(attr.success).toBe(true)
    })

    it('rejects empty attribute key or value', () => {
      const emptyKey = productAttributeSchema.safeParse({ key: '', value: 'Brass' })
      expect(emptyKey.success).toBe(false)

      const emptyVal = productAttributeSchema.safeParse({ key: 'Material', value: '' })
      expect(emptyVal.success).toBe(false)
    })
  })

})
