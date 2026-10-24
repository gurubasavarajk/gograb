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
  description: z.string().min(10, 'Description is too short').max(2000),
  price:       z.coerce.number().positive('Price must be positive').max(999999),
  stock:       z.coerce.number().int().min(0, 'Stock cannot be negative'),
  category:    z.string().min(1, 'Category is required'),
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

