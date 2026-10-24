/**
 * Auth Flow Tests
 * Tests Zod validation schemas for both customer and vendor auth forms.
 * Full integration tests (Supabase interactions) require a live project.
 */
import { describe, it, expect } from 'vitest'
import {
  customerSignupSchema,
  customerLoginSchema,
  vendorSignupSchema,
  vendorLoginSchema,
  forgotPasswordSchema,
} from '../src/lib/validators.js'

// ── Customer Signup ─────────────────────────────────────────────────────────
describe('customerSignupSchema', () => {
  const valid = {
    full_name: 'Amit Kumar',
    email: 'amit@example.com',
    phone: '9876543210',
    password: 'SecureP@ss1',
    confirm_password: 'SecureP@ss1',
  }

  it('accepts valid data', () => {
    expect(customerSignupSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects short name', () => {
    const result = customerSignupSchema.safeParse({ ...valid, full_name: 'A' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = customerSignupSchema.safeParse({ ...valid, email: 'not-an-email' })
    expect(result.success).toBe(false)
  })

  it('rejects non-Indian phone format', () => {
    const result = customerSignupSchema.safeParse({ ...valid, phone: '1234567890' })
    expect(result.success).toBe(false)
  })

  it('rejects weak password (no uppercase)', () => {
    const result = customerSignupSchema.safeParse({ ...valid, password: 'weakpassword1@', confirm_password: 'weakpassword1@' })
    expect(result.success).toBe(false)
  })

  it('rejects password mismatch', () => {
    const result = customerSignupSchema.safeParse({ ...valid, confirm_password: 'Different1@' })
    expect(result.success).toBe(false)
  })

  it('accepts customer signup when phone is omitted or empty', () => {
    expect(customerSignupSchema.safeParse({ ...valid, phone: '' }).success).toBe(true)
    const { phone: _, ...withoutPhone } = valid
    expect(customerSignupSchema.safeParse(withoutPhone).success).toBe(true)
  })
})

// ── Customer Login ──────────────────────────────────────────────────────────
describe('customerLoginSchema', () => {
  it('accepts valid credentials with email', () => {
    expect(customerLoginSchema.safeParse({ email: 'amit@example.com', password: 'anything' }).success).toBe(true)
  })

  it('accepts valid credentials with Indian phone number', () => {
    expect(customerLoginSchema.safeParse({ email: '9876543210', password: 'anything' }).success).toBe(true)
    expect(customerLoginSchema.safeParse({ email: '+919876543210', password: 'anything' }).success).toBe(true)
  })

  it('rejects invalid email or phone', () => {
    expect(customerLoginSchema.safeParse({ email: 'not-email', password: 'pw' }).success).toBe(false)
  })

  it('rejects empty password', () => {
    expect(customerLoginSchema.safeParse({ email: 'amit@example.com', password: '' }).success).toBe(false)
  })
})

// ── Vendor Signup ───────────────────────────────────────────────────────────
describe('vendorSignupSchema', () => {
  const valid = {
    business_name: 'Ravi Electronics',
    owner_name: 'Ravi Shankar',
    email: 'ravi@elec.com',
    phone: '9876543210',
    address: '42 MG Road, Bengaluru, Karnataka 560001',
    password: 'VendorP@ss1',
    confirm_password: 'VendorP@ss1',
  }

  it('accepts valid data', () => {
    expect(vendorSignupSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects short address', () => {
    const result = vendorSignupSchema.safeParse({ ...valid, address: 'Too short' })
    expect(result.success).toBe(false)
  })

  it('rejects short business name', () => {
    const result = vendorSignupSchema.safeParse({ ...valid, business_name: 'X' })
    expect(result.success).toBe(false)
  })
})

// ── Forgot Password ─────────────────────────────────────────────────────────
describe('forgotPasswordSchema', () => {
  it('accepts valid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'user@example.com' }).success).toBe(true)
  })
  it('rejects invalid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'not-valid' }).success).toBe(false)
  })
})
