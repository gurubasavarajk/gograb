import { z } from 'zod'

// ── Shared ─────────────────────────────────────────────────────────────────
const phone = z
  .string()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number')

const optionalPhone = z
  .string()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number')
  .optional()
  .or(z.literal(''))

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character')

const email = z.string().email('Enter a valid email address')

const emailOrPhone = z
  .string()
  .min(1, 'Email or mobile number is required')
  .refine(
    (val) => {
      const trimmed = (val || '').trim()
      const isEmail = z.string().email().safeParse(trimmed).success
      const digits = trimmed.replace(/[\s-]/g, '').replace(/^\+91/, '')
      const isPhone = /^[6-9]\d{9}$/.test(digits)
      return isEmail || isPhone
    },
    'Enter a valid email address or 10-digit mobile number'
  )

// ── Customer Schemas ────────────────────────────────────────────────────────
export const customerSignupSchema = z
  .object({
    full_name: z.string().min(2, 'Name must be at least 2 characters').max(80),
    email,
    phone: optionalPhone,
    password,
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

export const customerLoginSchema = z.object({
  email: emailOrPhone,
  password: z.string().min(1, 'Password is required'),
})

// ── Vendor Schemas ──────────────────────────────────────────────────────────
export const vendorSignupSchema = z
  .object({
    business_name: z.string().min(2, 'Business name is too short').max(100),
    owner_name:    z.string().min(2, 'Owner name is too short').max(80),
    email,
    phone,
    address:       z.string().min(10, 'Address is too short').max(300),
    password,
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

export const vendorLoginSchema = z.object({
  email: emailOrPhone,
  password: z.string().min(1, 'Password is required'),
})

// ── Product Schema ──────────────────────────────────────────────────────────
export const productSchema = z.object({
  name:        z.string().min(3, 'Product name is too short').max(150),
  description: z.string().min(10, 'Description is too short').max(5000),
  price:       z.coerce.number().positive('Price must be positive').max(999999),
  stock:       z.coerce.number().int().min(0, 'Stock cannot be negative'),
  category:    z.string().min(1, 'Category is required'),
})

export const productVariantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Variant name is required').max(100),
  sku: z.string().max(50).optional().or(z.literal('')),
  option_values: z.record(z.string(), z.string()).default({}),
  mrp: z.coerce.number().positive('MRP must be positive').optional().nullable(),
  selling_price: z.coerce.number().positive('Selling price must be positive'),
  stock_quantity: z.coerce.number().int().min(0, 'Stock cannot be negative').default(0),
  image_id: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
})

export const productAttributeSchema = z.object({
  key: z.string().min(1, 'Attribute key is required').max(80),
  value: z.string().min(1, 'Attribute value is required').max(300),
  sort_order: z.number().int().default(0),
})

export const detailedProductSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().min(3, 'Product title must be between 3 and 150 characters').max(150, 'Product title must be between 3 and 150 characters'),
    brand: z.string().max(100).optional().nullable().or(z.literal('')),
    category: z.string().min(1, 'Marketplace category is required'),
    subcategory: z.string().optional().nullable().or(z.literal('')),
    category_id: z.string().uuid().optional().nullable(),
    subcategory_id: z.string().uuid().optional().nullable(),
    short_description: z.string().max(300, 'Short description cannot exceed 300 characters').optional().nullable().or(z.literal('')),
    description: z.string().max(5000, 'Description cannot exceed 5000 characters').optional().nullable().or(z.literal('')),
    sku: z.string().max(50).optional().nullable().or(z.literal('')),
    selling_price: z.coerce.number().positive('Selling price must be greater than ₹0').max(999999),
    mrp: z.coerce.number().positive('MRP must be greater than ₹0').max(999999).optional().nullable(),
    gst_percent: z.coerce.number().min(0).max(40).default(0),
    hsn_code: z.string().max(20).optional().nullable().or(z.literal('')),
    unit: z.string().default('piece'),
    pack_size: z.string().max(50).optional().nullable().or(z.literal('')),
    tags: z.array(z.string().max(30)).max(20, 'Maximum 20 tags allowed').default([]),
    status: z.enum(['draft', 'pending_review', 'active', 'paused', 'rejected', 'archived']).default('draft'),
    inventory_mode: z.enum(['ready_stock', 'limited_capacity', 'made_to_order']).default('ready_stock'),
    stock_quantity: z.coerce.number().int().min(0, 'Stock cannot be negative').default(0),
    low_stock_threshold: z.coerce.number().int().min(1).default(5),
    capacity_per_period: z.coerce.number().int().positive().optional().nullable(),
    capacity_period: z.string().optional().or(z.literal('')),
    preparation_days: z.coerce.number().int().min(0).default(1),
    min_order_qty: z.coerce.number().int().min(1).default(1),
    max_order_qty: z.coerce.number().int().min(1).default(50),
    weight_grams: z.coerce.number().min(0).optional().nullable(),
    length_cm: z.coerce.number().min(0).optional().nullable(),
    width_cm: z.coerce.number().min(0).optional().nullable(),
    height_cm: z.coerce.number().min(0).optional().nullable(),
    is_returnable: z.boolean().default(false),
    return_window_days: z.coerce.number().int().min(0).default(7),
    warranty_info: z.string().max(300).optional().nullable().or(z.literal('')),
    cod_available: z.boolean().default(true),
    delivery_available: z.boolean().default(true),
    pickup_available: z.boolean().default(true),
    shipping_fee_type: z.enum(['free', 'flat', 'calculated']).default('free'),
    flat_shipping_fee: z.coerce.number().min(0).default(0),
    variants: z.array(productVariantSchema).default([]),
    attributes: z.array(productAttributeSchema).default([]),
    images: z.array(z.any()).max(8, 'Maximum 8 images allowed per product').default([]),
  })
  .refine((data) => !data.mrp || data.mrp >= data.selling_price, {
    message: 'Original MRP must be greater than or equal to selling price',
    path: ['mrp'],
  })
  .refine((data) => data.inventory_mode !== 'ready_stock' || data.stock_quantity >= 0, {
    message: 'Stock quantity cannot be negative for ready stock items',
    path: ['stock_quantity'],
  })

export const csvProductRowSchema = z.object({
  name: z.string().min(3, 'Title must be at least 3 characters').max(150),
  category: z.string().min(1, 'Category is required'),
  selling_price: z.coerce.number().positive('Selling price must be positive'),
  mrp: z.coerce.number().positive('MRP must be positive').optional().nullable(),
  stock_quantity: z.coerce.number().int().min(0, 'Stock cannot be negative').default(0),
  inventory_mode: z.enum(['ready_stock', 'limited_capacity', 'made_to_order']).default('ready_stock'),
  sku: z.string().optional().or(z.literal('')),
  brand: z.string().optional().or(z.literal('')),
  description: z.string().max(5000).optional().or(z.literal('')),
  image_url: z.string().url('Invalid image URL').optional().or(z.literal('')),
})

// ── Image Upload Schema ─────────────────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export const validateImageFile = (file) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, and WebP images are allowed'
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image must be smaller than 5 MB'
  }
  return null
}

// ── Address Schema ──────────────────────────────────────────────────────────
export const addressSchema = z.object({
  label:   z.string().min(1, 'Label is required').max(30),
  line1:   z.string().min(5, 'Address line 1 is too short').max(200),
  line2:   z.string().max(200).optional(),
  city:    z.string().min(2, 'City is required').max(60),
  state:   z.string().min(2, 'State is required').max(60),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
})

// ── Search/Filter Schema ────────────────────────────────────────────────────
export const searchSchema = z.object({
  q:        z.string().max(100).optional(),
  category: z.string().optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  sort:     z.enum(['newest', 'price_asc', 'price_desc', 'popular']).optional(),
})

// ── Forgot Password ─────────────────────────────────────────────────────────
export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({
    password,
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

// ── Review Schema ───────────────────────────────────────────────────────────
export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  body:   z.string().min(10, 'Review is too short').max(1000),
})

// ── Coupon Schema ───────────────────────────────────────────────────────────
export const couponSchema = z.object({
  code: z
    .string()
    .min(3, 'Code must be at least 3 characters')
    .max(20, 'Code must be at most 20 characters')
    .regex(/^[A-Z0-9_-]+$/, 'Coupon code can only contain uppercase letters, numbers, and dashes'),
  discount_type: z.enum(['percentage', 'flat']),
  discount_value: z.coerce.number().positive('Discount value must be greater than 0'),
  min_order_value: z.coerce.number().min(0, 'Minimum order cannot be negative').default(0),
})

// ── Listing Report Schema ───────────────────────────────────────────────────
export const reportListingSchema = z.object({
  reason: z.string().min(5, 'Reason must be at least 5 characters').max(500),
})

// ── Input Sanitization Helper ───────────────────────────────────────────────
export function sanitizeText(input = '') {
  if (typeof input !== 'string') return ''
  return input
    .replace(/<[^>]*>/g, '') // Strip full HTML tags like <script>, </script>, <div>
    .replace(/[<>]/g, '')    // Strip any remaining loose angle brackets
    .replace(/javascript:/gi, '') // Prevent JS protocol
    .trim()
}

