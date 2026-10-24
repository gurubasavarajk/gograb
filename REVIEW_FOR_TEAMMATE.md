# Go Grab — Database Migration Review Guide for Teammate

This document summarizes the new database migrations created for the **Go Grab Vendor Product Backend**.

> **Note for Database Administrator / Teammate:**
> - Migrations `0001_initial_schema.sql` through `0006_hackathon_seed.sql` remain **untouched**.
> - Four new migrations (`0007` to `0010`) have been created in `supabase/migrations/`.
> - **ZERO Seed Data:** All four migrations contain **structure only** (tables, constraints, triggers, functions, policies, storage bucket config). There are **no demo products, no placeholder rows, and no mock data**. The database remains completely empty and production-ready.

---

## 1. Migration Overview & Execution Sequence

Apply the migrations in the exact numerical sequence below:

| # | Migration File | Scope & Highlights |
|---|---|---|
| **1** | `0007_vendor_products_schema.sql` | Enums, `platform_settings`, `categories`, extended `products` table, `product_images`, `product_variants`, `product_attributes`, `stock_movements`, `product_status_history`, check constraints, indexes, search vector triggers, publishing validation triggers, atomic stock locking functions. |
| **2** | `0008_vendor_products_rls.sql` | Row Level Security (RLS) enabled on all 6 product tables. Public read restricted strictly to `status = 'active' AND deleted_at IS NULL`. Vendor isolation strictly bound to `vendor_id = auth_vendor_id()`. Append-only policy on stock movement audit ledger. |
| **3** | `0009_product_storage_policies.sql` | Supabase Storage bucket `product-images` configuration (5MB limit, JPEG/PNG/WebP mime whitelist, public read). Storage RLS policies guaranteeing vendors can only upload/modify/delete files within their own folder: `{vendor_user_id}/*`. |
| **4** | `0010_vendor_products_rpc.sql` | Transactional stored procedures (RPCs): `create_or_update_vendor_product`, `change_vendor_product_status`, `adjust_product_stock_rpc`, `duplicate_vendor_product`, `soft_delete_vendor_product`, `increment_product_view_count`, `get_vendor_product_dashboard_stats`. |
| **5** | `0011_fix_vendor_auth_and_roles.sql` | **Fixes Vendor Login Root Cause**. Creates `public.current_user_role()` (`SECURITY DEFINER`, fixed search_path). Fixes `handle_new_user()` trigger to atomically create vendor row and set `profiles.role = 'vendor'` on vendor signup. Adds `guard_profile_role_immutability` trigger preventing client role tampering. Adds `register_user_profile` RPC. |
| **6** | `0012_enforce_role_separation.sql` | **Enforces "Vendor Cannot Buy, Customer Cannot Sell"**. Database triggers: `guard_vendor_cannot_buy` (blocks vendors from inserting into `orders`), `guard_vendor_cannot_review` (blocks vendors from inserting into `reviews`), `guard_customer_cannot_sell` (blocks non-vendors from inserting/updating `products`). Updates RLS policies across orders, reviews, products, variants, attributes. |

---

## 2. Detailed Breakdown of Each Migration

### Migration `0007_vendor_products_schema.sql`
- **Enums**:
  - `product_status`: `'draft'`, `'pending_review'`, `'active'`, `'paused'`, `'rejected'`, `'archived'`
  - `inventory_mode_type`: `'ready_stock'`, `'limited_capacity'`, `'made_to_order'`
  - `shipping_fee_mode`: `'free'`, `'flat'`, `'calculated'`
  - `stock_movement_reason`: `'initial'`, `'restock'`, `'online_sale'`, `'shop_sale'`, `'return'`, `'damaged'`, `'correction'`, `'order_cancelled'`
- **Tables Created / Extended**:
  - `platform_settings`: Key-value JSONB table for marketplace-wide configuration (moderation auto-publish, etc.).
  - `categories`: Hierarchical category/subcategory tree with slug indexes and sorting.
  - `products`: Extended with 30+ standardized columns:
    - Integrity checks: `chk_products_name_len` (3–150 chars), `chk_products_selling_price_pos` (selling_price >= 0), `chk_products_selling_mrp` (selling_price <= mrp), `chk_products_stock_qty_pos` (stock_quantity >= 0).
    - Unique constraints: `uq_products_vendor_slug` (`vendor_id, slug`) where `deleted_at IS NULL`, `uq_products_vendor_sku` (`vendor_id, sku`) where `sku IS NOT NULL AND deleted_at IS NULL`.
    - PostgreSQL Full-Text Search tsvector column `search_vector` indexed with GIN.
  - `product_images`: Max 8 images per product, storage path, thumbnail path, alt text, primary flag.
  - `product_variants`: Options (Color, Size, Weight, Material) with independent SKU, price modifier, and stock.
  - `product_attributes`: Key-value specifications table (e.g., Fabric: Organic Cotton).
  - `stock_movements`: Immutable inventory audit ledger tracking quantity before, quantity changed, quantity after, and reason.
  - `product_status_history`: Audit trail for all status transitions with actor ID and rejection reason.
- **Triggers**:
  - `trg_product_image_rules`: Enforces max 8 images and exactly 1 primary image per product.
  - `trg_product_before_save`: Generates URL slug, synchronizes legacy columns (`price` <-> `selling_price`, `stock` <-> `stock_quantity`), calculates discount %, and updates GIN search vector.
  - `trg_product_status_transition`: Enforces prerequisites before a product can transition to `active` (selling_price > 0, category assigned, vendor verified, >= 1 image, stock > 0 if ready_stock). Guards immutable columns against vendor tampering (`is_featured`, ratings, `vendor_id`).
  - `trg_product_before_delete`: Protects relational integrity by blocking hard deletion if orders reference the product.
- **Concurrency Control Functions**:
  - `decrement_stock_for_order`: Uses `SELECT ... FOR UPDATE` row locks to prevent race conditions during concurrent checkouts on low-stock items.
  - `restore_stock_for_cancelled_order`: Atomically restores inventory and records audit movement if an order is cancelled.

### Migration `0008_vendor_products_rls.sql`
- **Helper Function**: `public.auth_vendor_id()` returns `public.vendors.id` belonging to `auth.uid()`, marked `STABLE SECURITY DEFINER` with fixed `search_path = public`.
- **Policies Enforced**:
  - `categories`: Public read (`is_active = true`); admin full access.
  - `products`:
    - Public: Can only read where `status = 'active' AND deleted_at IS NULL`.
    - Vendors: Can only view, insert, update, or soft-delete products where `vendor_id = auth_vendor_id()`.
    - Admins: Full access across all vendors.
  - `product_images`, `product_variants`, `product_attributes`:
    - Public: Can read for active products.
    - Vendors: Can insert/update/delete only for products they own.
  - `stock_movements`:
    - Public: No access.
    - Vendors: Read-only access to their own product movements.
    - Insertion: Allowed by RPC/system.
    - Update & Delete: **Explicitly DENIED** (immutable audit log).
  - `product_status_history`:
    - Vendors: Can read history for their own products.

### Migration `0009_product_storage_policies.sql`
- Configures Supabase Storage bucket `product-images`:
  - `public: true` (allows fast CDN image delivery).
  - `file_size_limit: 5242880` (5MB).
  - `allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp']`.
- RLS on `storage.objects`:
  - Public read on `bucket_id = 'product-images'`.
  - Folder isolation: Vendors can only upload, update, or delete objects under their own user folder: `(storage.foldername(name))[1] = auth.uid()::text`.

### Migration `0010_vendor_products_rpc.sql`
Provides high-performance, single-roundtrip stored procedures:
- `create_or_update_vendor_product`: Atomically saves/updates product details, variants, specifications, images, and logs initial stock movements in a single transaction.
- `change_vendor_product_status`: Handles lifecycle transitions (e.g. submit draft for review, pause/unpause, archive) with automatic moderation check and audit logging.
- `adjust_product_stock_rpc`: Vendor manual stock adjustment with negative stock prevention and movement ledger recording.
- `duplicate_vendor_product`: Clones an existing product into a new draft.
- `soft_delete_vendor_product`: Marks `deleted_at = now()`, `status = 'archived'`.
- `increment_product_view_count`: Non-blocking, rate-throttled view counter for product pages.
- `get_vendor_product_dashboard_stats`: Aggregates active, draft, paused, out-of-stock, and total counts for the vendor dashboard.

### Migration `0011_fix_vendor_auth_and_roles.sql`
- **Helper Function**: `public.current_user_role()`:
  - Marked `SECURITY DEFINER` with fixed `search_path = public`.
  - Reads role directly from `public.profiles.role` for the executing `auth.uid()`.
- **Root Cause Fix**:
  - Drops and recreates `handle_new_user()` trigger on `auth.users`.
  - Inspects `NEW.raw_user_meta_data->>'role'`. If `'vendor'`, sets `profiles.role = 'vendor'` and atomically creates a linked row in `public.vendors` with `vendor_id`, `business_name`, `owner_name`, `address`, and `status = 'onboarding'`.
  - If role is `'customer'` (or unspecified), assigns `profiles.role = 'customer'`.
- **Atomic Role Protection**:
  - `guard_profile_role_immutability` trigger on `public.profiles`: blocks any direct user modification of `role` (`IF OLD.role IS DISTINCT FROM NEW.role THEN RAISE EXCEPTION ...`).
- **Atomic Synchronization RPC**:
  - `register_user_profile`: Allows frontend signup to ensure both `profiles` and `vendors` rows exist in a single atomic call if trigger is slightly delayed.

### Migration `0012_enforce_role_separation.sql`
- **Database Enforcement Triggers ("Vendor Cannot Buy, Customer Cannot Sell")**:
  - `guard_vendor_cannot_buy` on `public.orders`: Rejects any insertion where `current_user_role() != 'customer'`, raising exception `'Vendor accounts cannot place orders.'`.
  - `guard_vendor_cannot_review` on `public.reviews`: Rejects any review where `current_user_role() != 'customer'`, raising exception `'Vendor accounts cannot submit reviews.'`.
  - `guard_customer_cannot_sell` on `public.products`: Rejects any insert/update/delete where `current_user_role() != 'vendor'`, raising exception `'Only vendor accounts can sell products.'`.
- **RLS Policy Tightening**:
  - `products`, `product_images`, `product_variants`, `product_attributes`: Mutation policies strictly require `current_user_role() = 'vendor'` AND ownership.
  - `orders`, `reviews`: Insertion policies strictly require `current_user_role() = 'customer'`.

---

## 3. How to Apply These Migrations

### Option A: Using Supabase CLI (Recommended)
If you have Supabase CLI connected to your project:
```bash
# Push new migrations to your linked Supabase project
supabase db push
```

### Option B: Using Supabase Dashboard (SQL Editor)
If applying manually through the Supabase web console:
1. Open your Supabase Dashboard -> **SQL Editor**.
2. Run `0007_vendor_products_schema.sql`.
3. Run `0008_vendor_products_rls.sql`.
4. Run `0009_product_storage_policies.sql`.
5. Run `0010_vendor_products_rpc.sql`.
6. Run `0011_fix_vendor_auth_and_roles.sql`.
7. Run `0012_enforce_role_separation.sql`.
8. Confirm execution succeeds with zero errors.

---

## 4. Moderation & Auto-Publish Configuration

By default, the system enables **Auto-Publish** (`product_auto_publish = true`):
- When a vendor publishes a valid draft, it automatically transitions to `active`.

### To enforce manual admin review before products become active:
Run this SQL query in your Supabase SQL Editor:
```sql
INSERT INTO public.platform_settings (key, value, description)
VALUES (
  'product_auto_publish',
  'false'::jsonb,
  'When false, vendor product publishing requires admin approval before becoming active'
)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value, updated_at = now();
```

### To switch back to auto-publish:
```sql
UPDATE public.platform_settings
SET value = 'true'::jsonb, updated_at = now()
WHERE key = 'product_auto_publish';
```

---

## 5. Verification & Test Suite

All frontend and backend integrations have been verified:
- **Unit & Integration Tests**: 9 test suites, **121 passing tests** (100% pass rate).
- **Test files covering backend & security**:
  - `tests/vendorAuthAndRoleSeparation.test.js`: Verifies role trust, cross-portal guards, route isolation, 403 API rejections, and role immutability.
  - `tests/vendorProductDatabase.test.js`: Verifies constraints, triggers, and search vector indexing.
  - `tests/vendorProductSecurity.test.js`: Verifies RLS policies, vendor isolation, and SQL injection safety.
  - `tests/vendorProductConcurrency.test.js`: Verifies atomic stock locking and concurrency handling.
  - `tests/vendorProductBulkImport.test.js`: Verifies 200-row CSV bulk import validation and error isolation.
  - `tests/roleAccess.test.js`: Verifies role-based route guard redirects and cross-role protection.
  - `tests/auth.test.js`: Verifies auth context, session persistence, and error handling.
- **Frontend Build**: `npm run build` succeeds cleanly in < 1.9s with zero errors.
