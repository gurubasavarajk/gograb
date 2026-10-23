# GoGrab Platform Security Audit & Posture Assessment

**Document Version:** 2.0.0 (Hackathon Release)  
**Date:** October 2026  
**Auditor Role:** Full-Stack & Security Engineering  
**Scope:** Frontend (React + Vite), Backend (Supabase PostgreSQL, Edge Functions), Payment Pipeline (Cashfree PG)  
**Security Status Statement:** *In accordance with rigorous security practices, no application is ever claimed to be "fully secure". Security is a continuous process of defense-in-depth, least-privilege enforcement, proactive threat mitigation, and ongoing monitoring.*

---

## 1. Executive Summary & Threat Model

GoGrab is a multi-vendor marketplace connecting local Indian shopkeepers and retail customers. Due to the high stakes of financial transactions, customer PII, and vendor catalog data, our security posture defends against the following primary threat vectors:

1. **Insecure Direct Object Reference (IDOR):** Vendors attempting to edit/delete other vendors' products or read other vendors' orders.
2. **Client-Side Price Tampering:** Malicious clients altering cart prices, quantities, or discounts prior to payment.
3. **Payment Spoofing & Replay Attacks:** Fake payment confirmation callbacks, manipulated webhook payloads, or intercepted payment tokens.
4. **Cross-Site Scripting (Stored & DOM XSS):** Injection of malicious JavaScript into product descriptions, reviews, or shop profile fields.
5. **Privilege Escalation:** Customers accessing vendor dashboards or admin verification consoles.
6. **Denial of Service & Credential Stuffing:** Automated brute-force attacks against auth endpoints or spamming order creation.

---

## 2. Row Level Security (RLS) Policy Matrix

PostgreSQL Row Level Security (RLS) is enabled and enforced across 100% of tables in the GoGrab database. The frontend anonymous key (`anon`) can only execute queries permitted by explicit RLS policies; the service role key is reserved strictly for authenticated Edge Functions.

| Table | RLS Status | Read Policy | Insert Policy | Update Policy | Delete Policy |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `profiles` | **ENABLED** | Public read for vendor profiles; Self-only for customers | Self-only (`auth.uid() = id`) | Self-only (`auth.uid() = id`) | Disallowed |
| `vendors` | **ENABLED** | Public read for active shops | Authenticated vendor only | Self-only (`auth.uid() = user_id`) | Admin only |
| `products` | **ENABLED** | Public read (`is_active = true`) | Vendor owner only | Vendor owner only (`vendor_id IN (...)`) | Vendor owner only |
| `orders` | **ENABLED** | Customer owns order OR Vendor owns order | Edge Function / Verified checkout | Vendor updates status (`shipped`, etc.) | Disallowed |
| `order_items` | **ENABLED** | Parent order participant (Customer or Vendor) | Edge Function / Checkout | Disallowed | Disallowed |
| `cart` | **ENABLED** | Self-only (`customer_id = auth.uid()`) | Self-only | Self-only | Self-only |
| `payments` | **ENABLED** | Customer owns order OR Vendor owns order | Edge Function (Service Role) | Edge Function (Service Role) | Disallowed |
| `addresses` | **ENABLED** | Self-only (`customer_id = auth.uid()`) | Self-only | Self-only | Self-only |
| `reviews` | **ENABLED** | Public read for active reviews | Authenticated customer | Customer author only | Customer author only |
| `coupons` | **ENABLED** | Public read for active coupons | Vendor owner only | Vendor owner only | Vendor owner only |
| `loyalty_points`| **ENABLED**| Self-only (`customer_id = auth.uid()`) | System / Edge Function | System / Edge Function | Disallowed |
| `shop_follows` | **ENABLED** | Self-only (`customer_id = auth.uid()`) | Self-only | Self-only | Self-only |
| `listing_reports`|**ENABLED**| Admin only | Authenticated user | Admin only | Admin only |
| `audit_logs` | **ENABLED** | Admin only | System / Service Role | Disallowed (Append-only) | Disallowed |

---

## 3. Payment Gateway Security (Cashfree PG)

### A. Zero Client-Trust Architecture
- **No Client Price Authority:** Product prices are **never** accepted from the browser during checkout. When a customer initiates payment, the `create-cashfree-order` Edge Function fetches current price and active stock directly from the database and calculates the grand total server-side.
- **Atomic Stock Validation:** Product stock is checked before payment session generation and atomically decremented upon payment verification.

### B. HMAC-SHA256 Cryptographic Webhook Verification
- Webhook endpoints (`supabase/functions/cashfree-webhook/index.ts`) enforce cryptographic validation using HMAC-SHA256 (`timestamp + rawBody` hashed with `CASHFREE_SECRET_KEY`).
- **Timing Attack Mitigation:** Constant-time signature comparison.
- **Replay Protection:** Webhooks with timestamps differing by more than 300 seconds (5 minutes) are immediately rejected with HTTP 400.

### C. Idempotency & State Reconciliation
- Every payment request generates a unique `idempotency_key`. Multiple callbacks or duplicate verification requests do not result in double order fulfillment or duplicate stock deductions.

---

## 4. Input Validation & Content Sanitization

- **Zod Schema Validation:** All forms (login, signup, address, products, reviews, coupons, reports) pass through strict Zod schemas in `src/lib/validators.js`.
- **Stored XSS Prevention:** User-generated content (reviews, shop descriptions, inquiry reasons) is filtered through `sanitizeText()` to strip dangerous HTML tags and script protocols.
- **File Upload Safeguards:**
  - MIME-type whitelisting: `image/jpeg`, `image/png`, `image/webp`.
  - Max file size ceiling: 5 MB.
  - Stored in isolated Supabase storage buckets (`vendor-assets`, `product-images`) with public read but authenticated-owner-only write policies.

---

## 5. Network, Browser & Header Security

### Content Security Policy (CSP) & HTTP Headers (`vercel.json`)
- **`Content-Security-Policy`**: Enforces strict `default-src 'self'`. Scripts restricted to self and `https://sdk.cashfree.com`. Styles restricted to self and Google Fonts. Images allowed from Supabase storage and OpenStreetMap tile servers (`https://*.tile.openstreetmap.org`). Connect-src whitelist restricted to Supabase and Cashfree endpoints.
- **`X-Frame-Options`**: `DENY` (prevents clickjacking attacks).
- **`X-Content-Type-Options`**: `nosniff` (mitigates MIME-confusion attacks).
- **`Strict-Transport-Security`**: `max-age=63072000; includeSubDomains; preload` (enforces HTTPS).
- **`Referrer-Policy`**: `strict-origin-when-cross-origin`.
- **`Permissions-Policy`**: `camera=(), microphone=(self), geolocation=(self)` (allows voice search and hyperlocal shop GPS while restricting camera access).
- **Source Maps:** Disabled in production (`build.sourcemap = false` in `vite.config.js`) to prevent reverse-engineering of client source code.

---

## 6. Dependency & Vulnerability Audit

- **`npm audit` Result:** `found 0 vulnerabilities` (0 high, 0 moderate, 0 low).
- **Secret Scanning:** All `.env` files contain mock / placeholder variables (`https://mock-gograb-project.supabase.co`). Zero production API keys or service role secrets exist in the git repository.

---

## 7. Residual Risks & Recommended Production Controls

1. **Rate Limiting at Edge:** Implement Cloudflare or Vercel Edge Middleware rate-limiting on auth endpoints (`/auth/v1/*`) to prevent brute force.
2. **Turnstile / reCAPTCHA v3:** Recommended on public signup forms prior to commercial launch.
3. **Database Backup & Point-in-Time Recovery (PITR):** Enable Supabase Pro PITR for production resilience.
4. **Periodic Penetration Testing:** Schedule third-party black-box penetration testing before processing live financial volumes.
