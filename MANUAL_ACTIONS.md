# GoGrab Production Deployment: Manual Actions Checklist

This guide outlines every manual administrative action required to take GoGrab from the clean hackathon-ready codebase to a fully active, live production deployment.

---

## 1. Supabase Project Setup & Connection

1. **Create Supabase Project:**
   - Log into [Supabase Dashboard](https://supabase.com/dashboard) and create a new project (e.g. `gograb-prod` in `ap-south-1` Mumbai region).
2. **Apply Database Migrations:**
   - Navigate to the **SQL Editor** in your Supabase dashboard.
   - Execute the migration files sequentially from `/supabase/migrations/`:
     1. `0001_initial_schema.sql` (Core tables: profiles, vendors, products, categories, cart, orders, payments, audit_logs)
     2. `0002_rls_policies.sql` (Base Row Level Security policies)
     3. `0003_storage_buckets.sql` (Storage buckets `product-images` & `vendor-assets`)
     4. `0004_fix_profile_trigger.sql` (Automated user profile sync trigger)
     5. `0005_hackathon_features.sql` (Reviews, coupons, loyalty points, shop follows, listing reports, browsing history)
   - Alternatively, if using the Supabase CLI locally:
     ```bash
     supabase link --project-ref <your-project-ref>
     supabase db push
     ```
3. **Verify Zero Rows:**
   - Run `SELECT count(*) FROM products;` — ensure count is **0**.
   - Run `SELECT count(*) FROM vendors;` — ensure count is **0**.
4. **Enable Realtime on Tables:**
   - In **Database -> Replication**, enable replication for:
     - `orders` (for live order status updates and vendor chime)
     - `products` (for live stock level monitoring)
     - `notifications`

---

## 2. Deploy Supabase Edge Functions

1. **Set Edge Function Secrets:**
   In your terminal with Supabase CLI logged in:
   ```bash
   supabase secrets set CASHFREE_APP_ID="your_cashfree_app_id"
   supabase secrets set CASHFREE_SECRET_KEY="your_cashfree_secret_key"
   supabase secrets set CASHFREE_ENV="production" # or "sandbox" for testing
   ```
2. **Deploy Functions:**
   ```bash
   supabase functions deploy create-cashfree-order --no-verify-jwt
   supabase functions deploy verify-cashfree-payment --no-verify-jwt
   supabase functions deploy cashfree-webhook --no-verify-jwt
   ```

---

## 3. Cashfree Payment Gateway Setup

1. **Sign Up / Log in to Cashfree:**
   - Access [Cashfree Merchant Dashboard](https://merchant.cashfree.com).
   - Complete KYC for merchant onboarding to accept UPI, RuPay, Cards, and Net Banking.
2. **Retrieve API Keys:**
   - In **Payment Gateway -> Developers -> API Keys**, generate your `APP ID` and `Secret Key`.
3. **Configure Webhook URL:**
   - In **Payment Gateway -> Developers -> Webhooks**, add an endpoint:
     - **URL:** `https://<your-project-ref>.supabase.co/functions/v1/cashfree-webhook`
     - **Event Subscriptions:** Check `PAYMENT_SUCCESS_WEBHOOK` and `PAYMENT_FAILED_WEBHOOK`.
     - **Version:** `2023-08-01`

---

## 4. Vercel Production Environment Variables

In your Vercel Project Settings (**Settings -> Environment Variables**), set the following keys:

| Key | Example Value | Description |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | `https://xyzcompany.supabase.co` | Your live Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Public client anon key |
| `VITE_CASHFREE_ENV` | `production` | Set to `production` for live transactions, `sandbox` for testing |
| `VITE_APP_URL` | `https://gograb.vercel.app` | Canonical production domain |

Trigger a redeployment via Vercel Git integration or CLI:
```bash
vercel --prod
```

---

## 5. Security & Authentication Hardening

1. **Enable Two-Factor Authentication (2FA) / MFA:**
   - Enable 2FA on your GitHub, Supabase, Vercel, and Cashfree merchant accounts.
2. **Email Templates in Supabase Auth:**
   - Go to **Authentication -> Email Templates**.
   - Customize the **Confirm Signup**, **Reset Password**, and **Magic Link** templates with your GoGrab brand logo and production URL.
3. **Site URL & Redirect URLs:**
   - In **Authentication -> URL Configuration**:
     - Set **Site URL** to `https://yourdomain.com`.
     - Add `https://yourdomain.com/**` and `https://localhost:5173/**` to **Redirect URLs**.
