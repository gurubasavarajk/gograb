-- ==============================================================================
-- Migration 0008: Row Level Security Policies for Vendor Products
-- Description: Strict deny-by-default RLS for products, images, variants,
--              attributes, stock movements, status history, and categories.
-- STRICT RULE: Structure only, ZERO seed or sample rows.
-- ==============================================================================

-- ── 1. Enable RLS on all product-related tables ──────────────────────────────
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_status_history ENABLE ROW LEVEL SECURITY;

-- ── 2. Categories Policies ──────────────────────────────────────────────────
-- Public / Guests / Customers can read all active categories
DROP POLICY IF EXISTS "categories: public select active" ON public.categories;
CREATE POLICY "categories: public select active"
  ON public.categories FOR SELECT
  USING (is_active = true);

-- Admins can read all categories (including inactive)
DROP POLICY IF EXISTS "categories: admin select all" ON public.categories;
CREATE POLICY "categories: admin select all"
  ON public.categories FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Only admins can insert, update, or delete categories
DROP POLICY IF EXISTS "categories: admin insert" ON public.categories;
CREATE POLICY "categories: admin insert"
  ON public.categories FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "categories: admin update" ON public.categories;
CREATE POLICY "categories: admin update"
  ON public.categories FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "categories: admin delete" ON public.categories;
CREATE POLICY "categories: admin delete"
  ON public.categories FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ── 3. Platform Settings Policies ───────────────────────────────────────────
DROP POLICY IF EXISTS "platform_settings: public select" ON public.platform_settings;
CREATE POLICY "platform_settings: public select"
  ON public.platform_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "platform_settings: admin update" ON public.platform_settings;
CREATE POLICY "platform_settings: admin update"
  ON public.platform_settings FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ── 4. Products Table Policies ──────────────────────────────────────────────
-- Public (Guests & Customers) can view ONLY active, non-deleted products
DROP POLICY IF EXISTS "products: public select active" ON public.products;
CREATE POLICY "products: public select active"
  ON public.products FOR SELECT
  USING (
    status = 'active'
    AND deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.vendors v WHERE v.id = products.vendor_id
    )
  );

-- Vendors can view all their own products (active, draft, paused, pending_review, archived)
DROP POLICY IF EXISTS "products: vendor own select" ON public.products;
CREATE POLICY "products: vendor own select"
  ON public.products FOR SELECT
  USING (
    vendor_id = auth_vendor_id()
  );

-- Vendors can insert products strictly tied to their own vendor_id
DROP POLICY IF EXISTS "products: vendor insert" ON public.products;
CREATE POLICY "products: vendor insert"
  ON public.products FOR INSERT
  WITH CHECK (
    vendor_id = auth_vendor_id()
  );

-- Vendors can update only their own products
DROP POLICY IF EXISTS "products: vendor update" ON public.products;
CREATE POLICY "products: vendor update"
  ON public.products FOR UPDATE
  USING (
    vendor_id = auth_vendor_id()
  )
  WITH CHECK (
    vendor_id = auth_vendor_id()
  );

-- Vendors can soft delete or delete their own products (hard delete blocked if orders exist)
DROP POLICY IF EXISTS "products: vendor delete" ON public.products;
CREATE POLICY "products: vendor delete"
  ON public.products FOR DELETE
  USING (
    vendor_id = auth_vendor_id()
    AND NOT EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.product_id = products.id)
  );

-- Admins can read and update all products
DROP POLICY IF EXISTS "products: admin all" ON public.products;
CREATE POLICY "products: admin all"
  ON public.products FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ── 5. Product Images Policies ──────────────────────────────────────────────
DROP POLICY IF EXISTS "product_images: public select active" ON public.product_images;
CREATE POLICY "product_images: public select active"
  ON public.product_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.status = 'active'
        AND p.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "product_images: vendor own select" ON public.product_images;
CREATE POLICY "product_images: vendor own select"
  ON public.product_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_images: vendor insert" ON public.product_images;
CREATE POLICY "product_images: vendor insert"
  ON public.product_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_images: vendor update" ON public.product_images;
CREATE POLICY "product_images: vendor update"
  ON public.product_images FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_images: vendor delete" ON public.product_images;
CREATE POLICY "product_images: vendor delete"
  ON public.product_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

-- ── 6. Product Variants Policies ────────────────────────────────────────────
DROP POLICY IF EXISTS "product_variants: public select active" ON public.product_variants;
CREATE POLICY "product_variants: public select active"
  ON public.product_variants FOR SELECT
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id
        AND p.status = 'active'
        AND p.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "product_variants: vendor own select" ON public.product_variants;
CREATE POLICY "product_variants: vendor own select"
  ON public.product_variants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_variants: vendor insert" ON public.product_variants;
CREATE POLICY "product_variants: vendor insert"
  ON public.product_variants FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_variants: vendor update" ON public.product_variants;
CREATE POLICY "product_variants: vendor update"
  ON public.product_variants FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_variants: vendor delete" ON public.product_variants;
CREATE POLICY "product_variants: vendor delete"
  ON public.product_variants FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_variants.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

-- ── 7. Product Attributes Policies ──────────────────────────────────────────
DROP POLICY IF EXISTS "product_attributes: public select active" ON public.product_attributes;
CREATE POLICY "product_attributes: public select active"
  ON public.product_attributes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.status = 'active'
        AND p.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "product_attributes: vendor own select" ON public.product_attributes;
CREATE POLICY "product_attributes: vendor own select"
  ON public.product_attributes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_attributes: vendor insert" ON public.product_attributes;
CREATE POLICY "product_attributes: vendor insert"
  ON public.product_attributes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_attributes: vendor update" ON public.product_attributes;
CREATE POLICY "product_attributes: vendor update"
  ON public.product_attributes FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_attributes: vendor delete" ON public.product_attributes;
CREATE POLICY "product_attributes: vendor delete"
  ON public.product_attributes FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_attributes.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

-- ── 8. Stock Movements Policies (Append-Only Audit) ──────────────────────────
-- Vendor can read their own stock movements
DROP POLICY IF EXISTS "stock_movements: vendor select" ON public.stock_movements;
CREATE POLICY "stock_movements: vendor select"
  ON public.stock_movements FOR SELECT
  USING (
    vendor_id = auth_vendor_id()
  );

-- Vendor can insert stock movements for their own products
DROP POLICY IF EXISTS "stock_movements: vendor insert" ON public.stock_movements;
CREATE POLICY "stock_movements: vendor insert"
  ON public.stock_movements FOR INSERT
  WITH CHECK (
    vendor_id = auth_vendor_id()
  );

-- CRITICAL AUDIT RULE: Stock movements cannot be modified or deleted by anyone via client!
-- No UPDATE or DELETE policies are created for stock_movements.

-- ── 9. Product Status History Policies ───────────────────────────────────────
DROP POLICY IF EXISTS "product_status_history: vendor select" ON public.product_status_history;
CREATE POLICY "product_status_history: vendor select"
  ON public.product_status_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_status_history.product_id
        AND p.vendor_id = auth_vendor_id()
    )
  );

DROP POLICY IF EXISTS "product_status_history: admin select" ON public.product_status_history;
CREATE POLICY "product_status_history: admin select"
  ON public.product_status_history FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
