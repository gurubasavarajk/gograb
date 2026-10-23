# GoGrab Post-Hackathon Setup & Configuration Guide (SETUP_LATER.md)

This document contains a structured list of optional and post-hackathon configurations that you can complete whenever you are ready to activate external third-party services and live production credentials.

---

## 1. Supabase Backend & Production Secrets

Currently, GoGrab runs with zero database rows and placeholder environment variables in `.env`. When you are ready to connect your live Supabase cloud instance:

1. **Get Credentials:**
   - Go to your [Supabase Project Dashboard](https://supabase.com/dashboard) -> **Project Settings** -> **API**.
   - Copy `Project URL` -> set as `VITE_SUPABASE_URL`
   - Copy `anon` (public key) -> set as `VITE_SUPABASE_ANON_KEY`
   - Copy `service_role` (secret key) -> store securely in your Edge Function secrets or deployment dashboard.
2. **Apply Database Migrations:**
   - Execute all files in `supabase/migrations/` sequentially inside the Supabase SQL Editor.
   - All tables will be generated with full schema, relations, triggers, and Row Level Security (RLS) policies.
   - The database remains completely empty (zero rows) until you add your vendors or customers.

---

## 2. Cashfree Payment Gateway (Live Mode)

GoGrab is engineered to support UPI apps (GPay, PhonePe, Paytm), Credit/Debit cards, Net Banking, digital wallets, and Cash on Delivery (COD).

1. **Obtain Production Credentials:**
   - Sign up / log into [Cashfree Payments](https://www.cashfree.com/).
   - Complete KYC and business verification.
   - Under **Payment Gateway -> Developers -> API Keys**, obtain your Production `App ID` and `Secret Key`.
2. **Configure Webhook:**
   - Under **Webhooks**, add:
     `https://<your-project-ref>.supabase.co/functions/v1/cashfree-webhook`
   - Subscribe to `PAYMENT_SUCCESS_WEBHOOK` and `PAYMENT_FAILED_WEBHOOK`.
3. **Switch Environment:**
   - In production environment variables, change `VITE_CASHFREE_ENV` from `sandbox` to `production`.

---

## 3. Custom Domain & DNS on Vercel

1. In your [Vercel Dashboard](https://vercel.com/dashboard), navigate to **Project Settings -> Domains**.
2. Add your custom domain (e.g. `gograb.in` or `www.gograb.in`).
3. Configure the CNAME and A records in your DNS provider (e.g., Cloudflare, GoDaddy, Namecheap):
   - Type: `CNAME`, Host: `www`, Value: `cname.vercel-dns.com`
   - Type: `A`, Host: `@`, Value: `76.76.21.21`
4. Vercel automatically issues an SSL certificate via Let's Encrypt.

---

## 4. WhatsApp Business & SMS Notification APIs (Optional)

In Phase 3, GoGrab introduced vendor shop sharing via WhatsApp (`https://wa.me/?text=...`) and store counter QR stands. If you wish to send automated transactional WhatsApp/SMS messages (e.g. "Order Confirmed", "Out for Delivery"):
- Integrate [Gupshup](https://www.gupshup.io/) or [Twilio](https://www.twilio.com/) via a Supabase Edge Function triggered by order status changes.

---

## 5. Analytics & Monitoring (Optional)

- **PostHog / Mixpanel:** For event-based funnel tracking, drop in the PostHog snippet into `index.html`.
- **Sentry Error Tracking:** For real-time production error catching:
  ```bash
  npm install @sentry/react
  ```
  Initialize in `src/main.jsx`.
