/**
 * Payment Verification Tests
 * Tests payment validation logic, idempotency key generation,
 * and Cashfree webhook signature verification logic.
 * These test the pure functions — the actual Cashfree API calls
 * happen in Supabase Edge Functions.
 */
import { describe, it, expect, vi } from 'vitest'
import crypto from 'crypto'

// ── Idempotency key format ─────────────────────────────────────────────────
describe('idempotency keys', () => {
  // Simulates what the Edge Function does: UUID-based idempotency key
  const generateIdempotencyKey = () => crypto.randomUUID()

  it('generates a valid UUID format', () => {
    const key = generateIdempotencyKey()
    expect(key).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  })

  it('generates unique keys', () => {
    const keys = new Set(Array.from({ length: 100 }, generateIdempotencyKey))
    expect(keys.size).toBe(100)
  })
})

// ── Webhook signature verification ────────────────────────────────────────
describe('Cashfree webhook HMAC-SHA256 signature', () => {
  /**
   * Simulates what the Edge Function does:
   * Cashfree signs with: HMAC-SHA256(timestamp + rawBody, secret)
   */
  const verifyWebhookSignature = (timestamp, rawBody, signature, secret) => {
    const expected = crypto
      .createHmac('sha256', secret)
      .update(timestamp + rawBody)
      .digest('base64')
    // Constant-time comparison to prevent timing attacks
    try {
      return crypto.timingSafeEqual(
        Buffer.from(expected),
        Buffer.from(signature)
      )
    } catch {
      return false
    }
  }

  const SECRET = 'test-webhook-secret-key'
  const TIMESTAMP = '1700000000'
  const BODY = JSON.stringify({ order_id: 'CF123', payment_status: 'SUCCESS' })

  const computeSignature = (ts, body, secret) =>
    crypto.createHmac('sha256', secret).update(ts + body).digest('base64')

  it('verifies a valid signature', () => {
    const sig = computeSignature(TIMESTAMP, BODY, SECRET)
    expect(verifyWebhookSignature(TIMESTAMP, BODY, sig, SECRET)).toBe(true)
  })

  it('rejects a tampered body', () => {
    const sig = computeSignature(TIMESTAMP, BODY, SECRET)
    const tampered = JSON.stringify({ order_id: 'CF123', payment_status: 'FAILURE' })
    expect(verifyWebhookSignature(TIMESTAMP, tampered, sig, SECRET)).toBe(false)
  })

  it('rejects an incorrect secret', () => {
    const sig = computeSignature(TIMESTAMP, BODY, 'wrong-secret')
    expect(verifyWebhookSignature(TIMESTAMP, BODY, sig, SECRET)).toBe(false)
  })

  it('rejects a tampered timestamp', () => {
    const sig = computeSignature(TIMESTAMP, BODY, SECRET)
    expect(verifyWebhookSignature('1700000001', BODY, sig, SECRET)).toBe(false)
  })

  it('rejects an empty signature', () => {
    expect(verifyWebhookSignature(TIMESTAMP, BODY, '', SECRET)).toBe(false)
  })
})

// ── Payment status transitions ─────────────────────────────────────────────
describe('payment status state machine', () => {
  // Allowed transitions
  const TRANSITIONS = {
    pending:  ['paid', 'failed'],
    paid:     ['refunded'],
    failed:   [],
    refunded: [],
  }

  const canTransition = (from, to) => TRANSITIONS[from]?.includes(to) ?? false

  it('allows pending → paid',     () => expect(canTransition('pending', 'paid')).toBe(true))
  it('allows pending → failed',   () => expect(canTransition('pending', 'failed')).toBe(true))
  it('allows paid → refunded',    () => expect(canTransition('paid', 'refunded')).toBe(true))
  it('blocks failed → paid',      () => expect(canTransition('failed', 'paid')).toBe(false))
  it('blocks paid → pending',     () => expect(canTransition('paid', 'pending')).toBe(false))
  it('blocks refunded → pending', () => expect(canTransition('refunded', 'pending')).toBe(false))
})
