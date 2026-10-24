# Go Grab — Vendor Product Backend Architecture & Integration Guide

Welcome to the **Go Grab Vendor Product Backend** documentation. This backend provides multi-vendor product catalog management, transactional inventory controls, audit trails, client-side WebP compression, full-text search, and Row Level Security (RLS) for the Go Grab marketplace.

---

## 1. Data Model (Entity Relationship Diagram)

```mermaid
erDiagram
    PROFILES ||--o| VENDORS : "has profile"
    VENDORS ||--o{ PRODUCTS : "owns"
    CATEGORIES ||--o{ CATEGORIES : "parent of"
    CATEGORIES ||--o{ PRODUCTS : "categorizes"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has media (max 8)"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has options"
    PRODUCTS ||--o{ PRODUCT_ATTRIBUTES : "has specifications"
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "tracks stock"
    PRODUCTS ||--o{ PRODUCT_STATUS_HISTORY : "audits status"
    PRODUCTS ||--o{ ORDER_ITEMS : "purchased in"
    ORDERS ||--o{ ORDER_ITEMS : "contains"

    CATEGORIES {
        uuid id PK
        uuid parent_id FK
        text name
        text slug
        text icon
        int sort_order
        boolean is_active
        timestamptz created_at
    }

    PLATFORM_SETTINGS {
        text key PK
        jsonb value
        text description
        timestamptz updated_at
    }

    PRODUCTS {
        uuid id PK
        uuid vendor_id FK
        text name
        text slug
        text brand
        text short_description
        text description
        uuid category_id FK
        uuid subcategory_id FK
        text category
        text sku
        numeric selling_price
        numeric mrp
        numeric discount_percent
        text currency
        numeric gst_percent
        text hsn_code
        text unit
        text pack_size
        text_array tags
        enum status
        text rejection_reason
        enum inventory_mode
        int stock_quantity
        int low_stock_threshold
        int capacity_per_period
        text capacity_period
        int preparation_days
        int min_order_qty
        int max_order_qty
        numeric weight_grams
        numeric length_cm
        numeric width_cm
        numeric height_cm
        boolean is_returnable
        int return_window_days
        text warranty_info
        boolean cod_available
        boolean delivery_available
        boolean pickup_available
        enum shipping_fee_type
        numeric flat_shipping_fee
        jsonb serviceable_regions
        boolean is_featured
        numeric average_rating
        int review_count
        bigint view_count
        tsvector search_vector
        timestamptz published_at
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }

    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        uuid variant_id FK
        text storage_path
        text public_url
        text alt_text
        int sort_order
        boolean is_primary
        timestamptz created_at
    }

    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        text name
        text sku
        jsonb option_values
        numeric mrp
        numeric selling_price
        int stock_quantity
        uuid image_id
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    PRODUCT_ATTRIBUTES {
        uuid id PK
        uuid product_id FK
        text key
        text value
        int sort_order
        timestamptz created_at
    }

    STOCK_MOVEMENTS {
        uuid id PK
        uuid product_id FK
        uuid variant_id FK
        uuid vendor_id FK
        int change_qty
        enum reason
        int qty_after
        text note
        uuid actor_id FK
        timestamptz created_at
    }

    PRODUCT_STATUS_HISTORY {
        uuid id PK
        uuid product_id FK
        text from_status
        text to_status
        uuid changed_by FK
        text reason
        timestamptz created_at
    }
```

---

## 2. Product Lifecycle & Status Transition Workflow

Products transition through distinct states governed by database triggers (`trg_product_status_transition`):

```mermaid
stateDiagram-v2
    [*] --> Draft : Vendor creates new listing
    Draft --> Active : Auto-publish enabled (Valid product + verified vendor)
    Draft --> Pending_Review : Auto-publish disabled (Awaiting admin approval)
    Pending_Review --> Active : Admin approves product
    Pending_Review --> Rejected : Admin rejects with reason
    Rejected --> Draft : Vendor edits and resolves rejection
    Active --> Paused : Vendor temporarily hides product
    Paused --> Active : Vendor resumes listing
    Active --> Archived : Soft delete / archive
    Draft --> Archived : Soft delete / archive
    Paused --> Archived : Soft delete / archive
    Archived --> Draft : Vendor restores listing
```

### Publishing Prerequisites Checklist:
A product can **only** move to `active` status if:
1. Vendor profile is completed or marked `is_verified = true`.
2. Product title is between 3 and 150 characters.
3. Category is selected and assigned.
4. Selling price is greater than ₹0 and not greater than MRP.
5. If inventory mode is `ready_stock`, available stock must be greater than 0.
6. Product has at least 1 image uploaded or linked.

---

## 3. Storage Rules & Product Images

- **Bucket**: `product-images` (public read, authenticated vendor write).
- **File Size Limit**: `5 MB` (5,242,880 bytes).
- **MIME Whitelist**: `image/jpeg`, `image/png`, `image/webp`.
- **Folder Isolation**:
  ```
  product-images/{vendor_user_id}/{product_id}/{uuid}.webp
  ```
  Vendors can upload, update, and delete **strictly** within their own `{vendor_user_id}` directory.
- **Client Compression**: Before upload, `src/utils/imageCompressor.js` uses an HTML5 Canvas pipeline to downscale large camera uploads to `<1600px` max dimension and encode to optimized WebP format at 85% quality.

---

## 4. API & Stored Procedures Reference

All privileged logic executes through `SECURITY DEFINER` stored procedures with an explicit `SET search_path = public`:

| Function / RPC | Purpose | Key Inputs | Outputs / Behavior |
| :--- | :--- | :--- | :--- |
| `create_or_update_vendor_product` | Atomic upsert of product, variants, specs, and images in 1 transaction. | `p_product (jsonb)`, `p_variants (jsonb)`, `p_attributes (jsonb)`, `p_images (jsonb)` | Returns `{ success: true, product_id: uuid }`. Writes initial stock movement if stock > 0. |
| `change_vendor_product_status` | Status transitions with audit log. | `p_product_id (uuid)`, `p_new_status (text)`, `p_reason (text)` | Checks moderation flag and records to `product_status_history`. |
| `adjust_product_stock_rpc` | Stock adjustment with audit trail. | `p_product_id (uuid)`, `p_variant_id (uuid)`, `p_change_qty (int)`, `p_reason (stock_movement_reason)`, `p_note (text)` | Updates stock atomically with row lock (`FOR UPDATE`), appends to `stock_movements`. Prevents negative stock. |
| `decrement_stock_for_order` | Concurrency-safe stock deduction on order payment. | `p_product_id (uuid)`, `p_variant_id (uuid)`, `p_qty (int)`, `p_order_id (uuid)` | Uses `FOR UPDATE` lock. Ensures two buyers cannot buy the last unit. Decrements stock and logs `online_sale`. |
| `restore_stock_for_cancelled_order` | Restores inventory on cancellation. | `p_product_id (uuid)`, `p_variant_id (uuid)`, `p_qty (int)`, `p_order_id (uuid)` | Restores stock atomically and logs `order_cancelled` movement. |
| `duplicate_vendor_product` | Clones a product into a fresh draft. | `p_product_id (uuid)` | Copies attributes and variant options as a new draft without stock or images. |
| `soft_delete_vendor_product` | Soft deletes listing. | `p_product_id (uuid)` | Sets `deleted_at = now()`, `status = 'archived'`. Trigger `trg_product_before_delete` blocks hard deletion if orders exist. |
| `increment_product_view_count` | Throttled view tracker. | `p_product_id (uuid)` | Increments view counter safely. Client throttles to 1 increment per session via `sessionStorage`. |
| `search_marketplace_products` | Full text search with filters & GIN index. | `p_query`, `p_category`, `p_min_price`, `p_max_price`, `p_city`, `p_sort`, `p_limit`, `p_offset` | Returns active, non-deleted items from verified/onboarded sellers with primary images. |
| `get_vendor_product_dashboard_stats` | Aggregated dashboard stats. | `p_vendor_id (uuid)` | Returns counts by status, low stock count, out of stock count, and top selling products from real orders. |

---

## 5. Row Level Security (RLS) & Role Separation Matrix

Role enforcement is guaranteed by both RLS policies and PostgreSQL database triggers (`current_user_role() = 'vendor'` or `'customer'`):

| Table / Action | Public / Guest | Customer | Vendor Owner | Administrator |
| :--- | :--- | :--- | :--- | :--- |
| `categories` | SELECT | SELECT | SELECT | ALL (INSERT, UPDATE, DELETE) |
| `products: SELECT` | SELECT (if `status = 'active'` & not deleted) | SELECT (if `status = 'active'` & not deleted) | SELECT (own products, all statuses) | ALL |
| `products: MUTATE` (INSERT, UPDATE, DELETE) | **DENIED** (HTTP 401/403) | **DENIED** (`guard_customer_cannot_sell`) | ALLOWED (where `vendor_id = auth_vendor_id()`) | ALL |
| `product_images`, `variants`, `attributes` | SELECT (if product is active) | SELECT (if product is active) | ALL (for own products) | ALL |
| `stock_movements` | **DENIED** | **DENIED** | SELECT (own movements), INSERT (audit). Updates/Deletes forbidden. | SELECT |
| `orders: INSERT` | **DENIED** | ALLOWED (own orders only) | **DENIED** (`guard_vendor_cannot_buy`) | SELECT, UPDATE |
| `reviews: INSERT` | **DENIED** | ALLOWED (own reviews) | **DENIED** (`guard_vendor_cannot_review`) | SELECT, DELETE |
| `cart / checkout` | Read-only | Full access | **DENIED** (Access Denied / 403) | Full access |

---

## 6. Vendor Product Editor Form Architecture

Located at `/vendor/products/new` and `/vendor/products/:id/edit`, the product editor provides:
1. **Dynamic Category Tree**:
   - Queries `public.categories` table for active hierarchical categories and subcategories.
   - **Zero-DB Fallback**: If categories table is unpopulated or missing, displays a graceful notice (`Categories are not set up yet in the database. Using default marketplace categories.`) and populates `FIXED_CATEGORIES` and `FALLBACK_SUBCATEGORIES` from code.
2. **Media Optimization**:
   - Up to 8 photos, JPG/PNG/WebP, max 5MB.
   - Client-side Canvas WebP compression with primary thumbnail selector and reordering.
   - Scoped to `{vendor_user_id}/{product_id}/` storage path.
   - At least 1 image is mandatory before publishing.
3. **Fulfillment Modes**:
   - Ready Stock (quantity & low-stock alerts), Limited Capacity (batch limits & period), Made to Order (lead time days).
4. **Specification Presets**:
   - Quick one-click chip addition for standard artisanal specifications: *Material, Colour, Ingredients, Shelf life, Country of Origin, Care instructions, Custom*.
5. **Autosave & Unsaved Changes Guard**:
   - Drafts autosave to localStorage every 1.5s.
   - `beforeunload` warning prevents accidental data loss.
6. **XSS Text Sanitization**:
   - Strips HTML tags and malicious `<script>` payloads using `sanitizePlain()` before submission.
7. **Profile Completion Prerequisite**:
   - Vendors must complete their onboarding profile (business name and store details) before listings can transition to `active`.

---

## 7. How to Set the Moderation Flag

The marketplace moderation setting controls whether newly published products go straight to storefront or require admin approval:

```sql
-- To REQUIRE admin approval for all vendor listings:
INSERT INTO public.platform_settings (key, value, description)
VALUES ('product_auto_publish', 'false'::jsonb, 'Require admin approval before publishing')
ON CONFLICT (key) DO UPDATE SET value = 'false'::jsonb, updated_at = now();

-- To ALLOW verified vendors to publish directly to active (Default):
INSERT INTO public.platform_settings (key, value, description)
VALUES ('product_auto_publish', 'true'::jsonb, 'Allow direct publishing for verified vendors')
ON CONFLICT (key) DO UPDATE SET value = 'true'::jsonb, updated_at = now();
```

---

## 8. Bulk CSV Catalog Import Format (Up to 200 Rows)

Vendors can import up to 200 products per upload from the **Products** page. All items are imported as **Drafts** for safety.

### Standard CSV Column Headers:
```csv
name,category,brand,selling_price,mrp,stock_quantity,inventory_mode,sku,description,image_url
```

### Template Example:
```csv
name,category,brand,selling_price,mrp,stock_quantity,inventory_mode,sku,description,image_url
"Handcrafted Brass Filter Coffee Dabara Set","Kitchen & Dining","Mysore Crafts",650,850,20,ready_stock,"BRS-COF-01","Traditional pure brass tumbler and dabara set for South Indian filter coffee.",""
"Organic Wood Pressed Sesame Oil 1L","Food & Spices","Pure Roots",380,450,40,ready_stock,"SES-OIL-01","Cold pressed black sesame oil using vaagai wood press.",""
```

A downloadable template can be generated directly via `downloadCsvTemplate()` in the vendor UI.

---

## 9. Limitations & Production Notes

1. **Storage Deletion**: When an image record is soft-deleted or removed from the product, the physical storage file should be cleaned up periodically via a Supabase Storage Edge Function or database webhook.
2. **Order Concurrency**: The `decrement_stock_for_order` function uses PostgreSQL `FOR UPDATE` row-level locks. For ultra-high traffic flash sales (>10,000 requests/sec on a single SKU), inventory reservations should ideally be augmented with a Redis distributed token bucket.
3. **Database State**: The database contains **ZERO seed or sample rows**. All tables and migrations are structure only.
