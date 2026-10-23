# GoGrab Database Import & Data Migration Guide

This guide provides instructions on how to safely import your custom datasets (via Supabase SQL Editor, CSV files, or API/CLI) into the GoGrab multi-vendor e-commerce platform.

---

## 1. Safety Principles & Constraints

1. **Schema Preservation**: Do **NOT** drop, recreate, or rename existing tables or primary keys (`id UUID DEFAULT gen_random_uuid()`).
2. **Referential Integrity**: Always import parent tables before dependent child tables.
3. **Trigger-Generated Rows**: When creating customer or vendor logins via Supabase Auth (`auth.users`), the `handle_new_user()` trigger automatically provisions rows in `public.profiles`. If bulk-inserting directly via SQL without auth accounts, follow the steps in Section 3.
4. **Row Level Security (RLS)**: RLS is enabled on all tables. Imports run via Supabase SQL Editor run with `postgres` (superuser) privileges, bypassing RLS during loading. However, your application queries will run with customer, vendor, or anonymous roles.

---

## 2. Mandatory Import Sequence (Dependency Order)

Because child tables reference foreign keys (`REFERENCES ... (id)`), you **must** import tables in this exact order:

```
Step 1: public.profiles        (Parent table: users, roles, email, phone)
            │
            ▼
Step 2: public.vendors         (References profiles.id via profile_id)
            │
            ▼
Step 3: Categories             (Optional lookup or enum column on products)
            │
            ▼
Step 4: public.products        (References vendors.id via vendor_id)
            │
            ▼
Step 5: public.orders          (References profiles.id via customer_id)
            │
            ▼
Step 6: public.order_items    (References orders.id and products.id)
```

---

## 3. Table Schema & Column Mapping Reference

### Table 1: `public.profiles`
| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key (matches `auth.users.id` if using Supabase Auth) |
| `role` | `TEXT` | No | `'customer'` | Allowed values: `'customer'`, `'vendor'`, `'admin'` |
| `full_name` | `TEXT` | Yes | `NULL` | User display or legal name |
| `email` | `TEXT` | Yes | `NULL` | User email address |
| `phone` | `TEXT` | Yes | `NULL` | Mobile / contact number |
| `avatar_url` | `TEXT` | Yes | `NULL` | Profile picture URL |
| `created_at` | `TIMESTAMPTZ`| No | `NOW()` | Timestamp |
| `updated_at` | `TIMESTAMPTZ`| No | `NOW()` | Timestamp |

### Table 2: `public.vendors`
| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key |
| `profile_id` | `UUID` | No | — | Foreign Key -> `profiles.id` (UNIQUE) |
| `vendor_id` | `TEXT` | No | — | Unique human-readable code (e.g. `VND-EL1001`) |
| `business_name`| `TEXT` | No | — | Registered store or brand name |
| `owner_name` | `TEXT` | Yes | `NULL` | Store owner / proprietor |
| `phone` | `TEXT` | Yes | `NULL` | Business contact phone |
| `address` | `TEXT` | Yes | `NULL` | Registered physical or pickup address |
| `city` | `TEXT` | Yes | `NULL` | City |
| `state` | `TEXT` | Yes | `NULL` | State |
| `pincode` | `TEXT` | Yes | `NULL` | 6-digit postal code |
| `gstin` | `TEXT` | Yes | `NULL` | GST / Tax Identification Number |
| `bank_account_no` | `TEXT` | Yes | `NULL` | Payout account number |
| `bank_ifsc` | `TEXT` | Yes | `NULL` | Bank IFSC branch code |
| `is_verified` | `BOOLEAN` | No | `false` | Verification badge flag |
| `created_at` | `TIMESTAMPTZ`| No | `NOW()` | Timestamp |

### Table 3: `public.products`
| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key |
| `vendor_id` | `UUID` | No | — | Foreign Key -> `vendors.id` |
| `name` | `TEXT` | No | — | Product title (displayed on card & detail) |
| `description` | `TEXT` | Yes | `NULL` | Full product description |
| `price` | `NUMERIC(10,2)` | No | — | Selling price in INR (e.g. `1499.00`) |
| `original_price` | `NUMERIC(10,2)` | Yes | `NULL` | Strikethrough MRP for discount calculation |
| `stock` | `INTEGER` | No | `0` | Available inventory quantity |
| `category` | `TEXT` | No | `'General'` | Main category (Electronics, Fashion, Home, etc.) |
| `images` | `TEXT[]` | Yes | `ARRAY[]::TEXT[]` | Array of image URLs (e.g. `ARRAY['https://...']`) |
| `image_url` | `TEXT` | Yes | `NULL` | Primary single image URL fallback |
| `is_active` | `BOOLEAN` | No | `true` | Visibility flag (`true` shows on storefront) |
| `specifications` | `JSONB` | Yes | `'{}'::JSONB` | Key-value technical specifications |
| `rating` | `NUMERIC(2,1)` | Yes | `4.5` | Rating out of 5.0 |
| `reviews_count` | `INTEGER` | Yes | `0` | Total review count |
| `created_at` | `TIMESTAMPTZ`| No | `NOW()` | Timestamp |

### Table 4: `public.orders`
| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key |
| `order_number`| `TEXT` | No | — | Unique order display number (e.g. `GGB-2026-1001`) |
| `customer_id` | `UUID` | No | — | Foreign Key -> `profiles.id` |
| `status` | `TEXT` | No | `'pending'` | `'pending'`, `'paid'`, `'processing'`, `'shipped'`, `'delivered'`, `'cancelled'` |
| `total_amount`| `NUMERIC(10,2)`| No | — | Order total in INR |
| `shipping_address` | `JSONB` | No | — | Structured recipient name, address, pincode, phone |
| `payment_id` | `TEXT` | Yes | `NULL` | Cashfree transaction / payment ID |
| `payment_status` | `TEXT` | Yes | `'pending'` | `'pending'`, `'success'`, `'failed'` |
| `created_at` | `TIMESTAMPTZ`| No | `NOW()` | Timestamp |

### Table 5: `public.order_items`
| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | No | `gen_random_uuid()` | Primary Key |
| `order_id` | `UUID` | No | — | Foreign Key -> `orders.id` (ON DELETE CASCADE) |
| `product_id` | `UUID` | No | — | Foreign Key -> `products.id` |
| `vendor_id` | `UUID` | No | — | Foreign Key -> `vendors.id` |
| `quantity` | `INTEGER` | No | `1` | Purchased quantity |
| `unit_price` | `NUMERIC(10,2)`| No | — | Unit price at time of purchase |
| `total_price`| `NUMERIC(10,2)`| No | — | `quantity * unit_price` |

---

## 4. How to Import via Supabase SQL Editor (Recommended)

The safest and most flexible method is running structured SQL scripts inside the **Supabase Dashboard -> SQL Editor**.

### Step 1: Bulk Insert Profiles
```sql
INSERT INTO public.profiles (id, role, full_name, email, phone)
VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'vendor', 'Apex Electronics Ltd', 'contact@apexelectronics.in', '+919876500001'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'vendor', 'Kavya Sarees & Handlooms', 'support@kavyasarees.in', '+919876500002'),
  ('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'customer', 'Rajesh Sharma', 'rajesh.sharma@example.com', '+919876500003')
ON CONFLICT (id) DO UPDATE
SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone;
```

### Step 2: Bulk Insert Vendors
```sql
INSERT INTO public.vendors (profile_id, vendor_id, business_name, owner_name, phone, address, city, state, pincode, is_verified)
VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'VND-APEX01', 'Apex Electronics', 'Suresh Patel', '+919876500001', '104 Tech Park, Whitefield', 'Bengaluru', 'Karnataka', '560066', true),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'VND-KAVYA02', 'Kavya Sarees', 'Kavya Sundaram', '+919876500002', '45 Silk Bazaar', 'Kanchipuram', 'Tamil Nadu', '631501', true)
ON CONFLICT (vendor_id) DO NOTHING;
```

### Step 3: Bulk Insert Products
```sql
-- Fetch the vendor primary key UUID dynamically or supply directly
WITH v_apex AS (SELECT id FROM public.vendors WHERE vendor_id = 'VND-APEX01'),
     v_kavya AS (SELECT id FROM public.vendors WHERE vendor_id = 'VND-KAVYA02')
INSERT INTO public.products (vendor_id, name, description, price, original_price, stock, category, is_active, images, image_url)
SELECT
  v_apex.id,
  'Noise Cancelling Wireless Headphones',
  'Active noise cancellation with 40-hour playback and deep bass drivers.',
  2999.00,
  4999.00,
  45,
  'Electronics',
  true,
  ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800'],
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800'
FROM v_apex
UNION ALL
SELECT
  v_kavya.id,
  'Pure Zari Kanjivaram Silk Saree',
  'Handwoven mulberry silk saree with authentic gold zari border.',
  8499.00,
  12999.00,
  20,
  'Fashion',
  true,
  ARRAY['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800'],
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800'
FROM v_kavya;
```

---

## 5. How to Import via CSV in Supabase Dashboard

1. Log into your **Supabase Dashboard** -> Project -> **Table Editor**.
2. Select target table in sequence (`profiles` -> `vendors` -> `products`).
3. Click **Insert** -> **Import data from CSV**.
4. Match your CSV headers exactly to the table column names:

### Example `products.csv` Header Format:
```csv
vendor_id,name,description,price,original_price,stock,category,is_active,image_url
"a88484e0-7c22-441f-8e2b-231a478b1234","Ergonomic Office Chair","Breathable mesh back with lumbar support",4999,6999,15,"Home & Living",true,"https://images.unsplash.com/photo-1580481077195-c22227d86f7f"
```

> **Tip for Postgres Arrays (`images`) in CSV**: If importing images array via CSV, format the column as `{"https://url1","https://url2"}` or use the `image_url` text column for simplicity.

---

## 6. Validating Row Level Security (RLS) Post-Import

After importing data, verify that your RLS policies are functioning correctly by running these test queries in Supabase SQL Editor:

### Test 1: Anonymous / Public Product Visibility
```sql
-- Simulate public unauthenticated visitor
SET ROLE anon;
SELECT count(*) AS visible_active_products FROM public.products WHERE is_active = true;
-- Must return all active products (count > 0).
RESET ROLE;
```

### Test 2: Inactive Product Protection
```sql
-- Simulate public unauthenticated visitor
SET ROLE anon;
SELECT count(*) AS visible_inactive_products FROM public.products WHERE is_active = false;
-- Must return 0 because anonymous users cannot view inactive draft products.
RESET ROLE;
```

### Test 3: Customer Order Isolation
```sql
-- Test that customer A cannot read customer B's orders
SET ROLE authenticated;
SET request.jwt.claim.sub = 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33'; -- Customer A
SELECT count(*) FROM public.orders WHERE customer_id = 'other-customer-uuid';
-- Must return 0 (enforced by orders_customer_select policy).
RESET ROLE;
```

### Test 4: Vendor Product Isolation
```sql
-- Test that vendor A cannot modify vendor B's inventory
SET ROLE authenticated;
SET request.jwt.claim.sub = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'; -- Vendor A profile
UPDATE public.products SET price = 1.00 WHERE vendor_id = 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
-- Must return "UPDATE 0" (enforced by products_vendor_update policy).
RESET ROLE;
```

---

## 7. Handling Different Schema Formats (Custom Mapping)

If your external database uses different table names or column names (for example, `sku`, `title`, `cost_in_cents`, `merchant_id`):

1. **Do NOT drop existing GoGrab tables.**
2. Send me your schema definition or sample CSV headers.
3. I will create a dedicated mapping migration script (e.g. `supabase/migrations/0005_map_custom_data.sql`) with a staging table and `INSERT INTO products SELECT ...` transform.

### Example Schema Mapping Template:
```sql
-- Example staging table for legacy imported data
CREATE TEMP TABLE staging_legacy_products (
  legacy_id TEXT,
  title TEXT,
  cost_in_cents INT,
  merchant_code TEXT,
  department TEXT,
  qty INT,
  photo_url TEXT
);

-- Transform and insert into production products
INSERT INTO public.products (
  vendor_id,
  name,
  price,
  stock,
  category,
  image_url,
  is_active
)
SELECT
  v.id,
  s.title,
  (s.cost_in_cents / 100.0),
  s.qty,
  COALESCE(s.department, 'General'),
  s.photo_url,
  true
FROM staging_legacy_products s
JOIN public.vendors v ON v.vendor_id = s.merchant_code;
```

---

---

## 9. Phase 3 Innovation Tables (Extended Feature Schemas)

If importing data for social commerce, reviews, promotions, or loyalty rewards, follow these schemas:

### Table 6: `public.reviews`
- `id UUID PRIMARY KEY`, `product_id UUID REFERENCES products(id)`, `customer_id UUID REFERENCES profiles(id)`
- `rating INTEGER (1-5)`, `comment TEXT`, `images TEXT[]`, `is_verified_purchase BOOLEAN`, `created_at TIMESTAMPTZ`

### Table 7: `public.coupons`
- `id UUID PRIMARY KEY`, `vendor_id UUID REFERENCES vendors(id)`
- `code TEXT UNIQUE (uppercase)`, `discount_type TEXT ('percentage' | 'flat')`, `discount_value NUMERIC`, `min_order_value NUMERIC`, `is_active BOOLEAN`

### Table 8: `public.loyalty_points`
- `id UUID PRIMARY KEY`, `customer_id UUID REFERENCES profiles(id) UNIQUE`
- `points_balance INTEGER DEFAULT 0`, `updated_at TIMESTAMPTZ`

### Table 9: `public.shop_follows`
- `customer_id UUID REFERENCES profiles(id)`, `vendor_id UUID REFERENCES vendors(id)`
- `PRIMARY KEY (customer_id, vendor_id)`

---

## 10. Summary Checklist Before Launching

- [ ] `profiles` imported with valid roles (`'customer'` or `'vendor'`).
- [ ] `vendors` mapped to corresponding `profile_id`.
- [ ] `products` populated with active prices, stocks, and category names.
- [ ] Active products display on GoGrab Home, Search, and Category pages.
- [ ] Add to Cart, Buy Now, and Cashfree payment flows verified with live products.
- [ ] RLS policies confirmed active on all tables.
- [ ] Zero rows verified prior to production launch.

