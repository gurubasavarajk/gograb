# GoGrab 🛍️ — Multi-Vendor Online Shopping Platform

[![Production Ready](https://img.shields.io/badge/Status-Production%20Ready-emerald.svg)](#)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%2B%20Vite%20%2B%20Tailwind%20%2B%20Supabase-blue.svg)](#)
[![Payments](https://img.shields.io/badge/Payments-Cashfree%20PG%20v3-orange.svg)](#)
[![Security](https://img.shields.io/badge/Security-RLS%20%2B%20OWASP%20Hardened-green.svg)](#)
[![Tests](https://img.shields.io/badge/Tests-48%20Passed-brightgreen.svg)](#)

A high-performance, secure, multi-vendor online shopping platform where independent vendors manage and sell products using unique **Vendor IDs** (`VND-XXXXXX`), and customers enjoy an editorial shopping experience with resilient multi-method payment verification powered by **Cashfree Payments** and **Supabase Edge Functions**.

---

## 📑 Table of Contents
1. [Key Features](#-key-features)
2. [Tech Stack](#-tech-stack)
3. [Architecture & Security](#-architecture--security)
4. [Project Structure](#-project-structure)
5. [Local Development Setup](#-local-development-setup)
6. [Supabase Setup & Migrations](#-supabase-setup--migrations)
7. [Cashfree Payments Integration](#-cashfree-payments-integration)
8. [Testing Suite](#-testing-suite)
9. [Deployment on Vercel](#-deployment-on-vercel)
10. [Environment Variables](#-environment-variables)

---

## 🌟 Key Features

### Dual Role Architecture (Strictly Segregated)
- **Separate Authentication Flows**:
  - Customer: `/customer/login`, `/customer/signup`
  - Vendor: `/vendor/login`, `/vendor/signup`
- **Auto-Generated Vendor IDs**: Vendors are automatically assigned unique identifiers in the format `VND-XXXXXX`.
- **Role-Based Access Control (RBAC)**: Customers cannot access vendor dashboards or catalog management; vendors are prevented from accessing customer checkout and private data.

### Multi-Vendor Catalog & Order Splitting
- **Vendor Dashboard**: Add, edit, and delete products (name, description, price, stock, category, images), track order fulfillment, and review earnings.
- **Customer Shopping Flow**: Dynamic catalog search, category filters, demand radar, multi-item cart, wishlist, and saved address book.
- **Order Splitting**: Multi-vendor checkout orders are automatically split per vendor into individual items, enabling independent tracking and fulfillment.

### Cashfree Payment Gateway Integration
- **Server-Side Security**: Order creation, payment session generation, and signature verification run **strictly inside Supabase Edge Functions** using the Cashfree Secret Key.
- **Multiple Payment Methods**:
  - **UPI**: Google Pay, PhonePe, Paytm, BHIM, Amazon Pay, UPI ID, and Dynamic QR code
  - **Cards**: Visa, Mastercard, RuPay (credit/debit)
  - **Net Banking**: 50+ major Indian banks
  - **Wallets & Pay Later / EMI**
  - **Cash on Delivery (COD)**: With configurable order value thresholds (up to ₹5,000)
- **Idempotency & Webhook Signature**: Cryptographic HMAC-SHA256 signature verification with 300-second anti-replay tolerance.

---

## 🛠 Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, Lucide React (vector SVG icons, zero emojis)
- **UI/UX Design System**: Generated with `ui-ux-pro-max` (`design-system/gograb/MASTER.md`) — Rubik + Nunito Sans typography, Emerald `#059669` and Orange `#EA580C` accents.
- **Backend & Database**: Supabase (PostgreSQL 15, Supabase Auth, Storage, Edge Functions, Row Level Security)
- **Payments**: Cashfree Payments PG (SDK v3 REST APIs)
- **Deployment**: Vercel (Auto-deploy with HTTPS, security headers, SPA routing)

---

## 🔒 Architecture & Security

### Row Level Security (RLS) Matrix
Row Level Security is enabled and enforced across **all 11 tables**:
1. `profiles`: Users can read and update only their own profile; the `role` column is protected against client modifications.
2. `vendors`: Read-only for customers; vendor details editable only by the registered vendor account.
3. `products`: Active products are publicly viewable; create, edit, and delete operations are restricted to the vendor whose `vendor_id` matches.
4. `cart`: Isolated strictly to `customer_id = auth.uid()`.
5. `wishlist`: Isolated strictly to `customer_id = auth.uid()`.
6. `addresses`: Isolated strictly to `customer_id = auth.uid()`.
7. `orders`: Customers view only their own orders; vendors view only orders containing their products.
8. `order_items`: Vendors can update fulfillment status only for items linked to their vendor ID.
9. `payments`: Customers view their order payment status; inserts and updates are restricted to the serverless Edge environment (`service_role`).
10. `reviews`: One review per customer per product; public read access.
11. `audit_logs`: Append-only system audit log recording logins, payment events, and product changes.

### OWASP Top 10 Mitigations
- **Broken Access Control**: Enforced at the PostgreSQL kernel level via RLS policies and JWT session claims.
- **Cryptographic Failures**: Cashfree App Secret and Supabase `SERVICE_ROLE_KEY` reside exclusively in serverless Edge Functions.
- **Injection (SQL & XSS)**: All Postgres queries are parameterized via the Supabase client. User input is sanitized with `DOMPurify`.
- **Insecure Design**: Cart prices and order totals are recalculated on the server directly from the database before initializing payment.
- **Security Headers**: HSTS, X-Content-Type-Options: nosniff, X-Frame-Options: DENY, and strict CSP configured in `vercel.json`.

---

## 📁 Project Structure

```
├── .agents/skills/ui-ux-pro-max/    # UI/UX design intelligence skill
├── design-system/gograb/            # Design system source of truth (MASTER.md)
├── public/                          # Static assets and icons
├── src/
│   ├── components/
│   │   ├── auth/                    # ProtectedRoute and RBAC guards
│   │   └── layout/                  # Navbar, Footer, VendorSidebar
│   ├── constants/                   # Routes and application constants
│   ├── context/                     # AuthContext, CartContext
│   ├── data/                        # Editorial catalog and seed collections
│   ├── hooks/                       # useCart, useWishlist
│   ├── lib/                         # Supabase client, Zod validators
│   ├── pages/
│   │   ├── Home.jsx                 # Marketplace lookbook & portals
│   │   ├── customer/                # Login, Signup, Cart, Checkout, Orders
│   │   └── vendor/                  # Login, Signup (VND-XXXXXX), Dashboard, Products, Orders
│   └── utils/                       # Currency formatting, DOMPurify sanitization
├── supabase/
│   ├── functions/                   # Deno Edge Functions
│   │   ├── create-cashfree-order/   # Validates cart, splits orders & creates CF session
│   │   ├── verify-cashfree-payment/ # Server verification of Cashfree status
│   │   └── cashfree-webhook/        # HMAC-SHA256 webhook listener
│   └── migrations/                  # 4 SQL migrations (Schema, RLS, Storage, Seeds)
├── tests/                           # Vitest automated test suite (48 tests)
├── .env.example                     # Environment variables template
├── package.json
├── vercel.json                      # Vercel security headers and rewrites
└── vite.config.js
```

---

## 🚀 Local Development Setup

### 1. Prerequisites
- Node.js >= 18.x
- Git

### 2. Clone and Install Dependencies
```bash
git clone https://github.com/gurubasavarajk/GoGrab.git
cd GoGrab
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Populate `.env` with your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_CASHFREE_ENV=sandbox
VITE_APP_URL=http://localhost:5173
```

### 4. Run the Dev Server
```bash
npm run dev
```
The application will be live at `http://localhost:5173`.

---

## 🗄️ Supabase Setup & Migrations

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard.
3. Run the migrations in sequential order from `supabase/migrations/`:
   - `0001_initial_schema.sql`: Tables, relations, triggers, updated_at handlers.
   - `0002_rls_policies.sql`: Complete Row Level Security policies.
   - `0003_storage_policies.sql`: Storage buckets for product images and avatars.
   - `0004_seed_data.sql`: Seed data containing 2 vendors, 10 products, and 1 customer.

### Deploying Edge Functions
Install the Supabase CLI and deploy the Cashfree functions:
```bash
supabase functions deploy create-cashfree-order --no-verify-jwt
supabase functions deploy verify-cashfree-payment --no-verify-jwt
supabase functions deploy cashfree-webhook --no-verify-jwt

# Set Edge Function Secrets
supabase secrets set CASHFREE_APP_ID=your_sandbox_app_id
supabase secrets set CASHFREE_SECRET_KEY=your_sandbox_secret_key
supabase secrets set CASHFREE_ENV=sandbox
```

---

## 💳 Cashfree Payments Integration

### Sandbox Credentials
1. Register at [Cashfree Merchant Dashboard](https://merchants.cashfree.com).
2. Switch to **Sandbox Mode**.
3. Generate **App ID** and **Secret Key** from `Payment Gateway > Developers > API Keys`.
4. Configure Webhooks:
   - Endpoint: `https://<your-project>.supabase.co/functions/v1/cashfree-webhook`
   - Events: `PAYMENT_SUCCESS_WEBHOOK`, `PAYMENT_FAILED_WEBHOOK`, `REFUND_WEBHOOK`

---

## 🧪 Testing Suite

Run the automated test suite powered by Vitest:
```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage Highlights (48 tests passing):
- `tests/auth.test.js`: Validates customer/vendor auth separation and password strength rules.
- `tests/roleAccess.test.js`: Verifies route protection, role spoofing defense, and IDOR prevention.
- `tests/paymentVerification.test.js`: Tests idempotency key generation, state machine transitions, and Cashfree HMAC-SHA256 webhook cryptographic verification.

---

## 🌐 Deployment on Vercel

1. Push your repository to GitHub:
   ```bash
   git push origin main
   ```
2. Log in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Select your `GoGrab` GitHub repository.
4. Configure the build settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add the Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_CASHFREE_ENV` (`production` or `sandbox`)
   - `VITE_APP_URL` (`https://your-domain.vercel.app`)
6. Click **Deploy**.

`vercel.json` automatically configures single-page application rewrites and production HTTP security headers.

---

## 📄 License
This project is licensed under the MIT License.
