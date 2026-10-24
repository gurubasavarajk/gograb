-- ==============================================================================
-- Migration 0012: Enforce Strict Role Separation (Vendor Cannot Buy, Customer Cannot Sell)
-- Description: Database-level RLS policies and trigger guards ensuring vendors
--              cannot place orders, add to cart, or write reviews; customers
--              cannot create or mutate products, variants, images, or stock.
-- STRICT RULE: Structure only, ZERO seed or sample rows.
-- ==============================================================================

-- ── 1. Trigger Guards for Database-Level Enforcement ──────────────────────────

-- Guard: Vendor cannot buy or place orders
CREATE OR REPLACE FUNCTION public.guard_vendor_cannot_buy()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.current_user_role() = 'vendor' THEN
    RAISE EXCEPTION 'Vendor accounts cannot place orders.';
  END IF;
  RETURN NEW;
END;
$$;

-- Guard: Vendor cannot review products
CREATE OR REPLACE FUNCTION public.guard_vendor_cannot_review()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.current_user_role() = 'vendor' THEN
    RAISE EXCEPTION 'Vendors cannot review products.';
  END IF;
  RETURN NEW;
END;
$$;

-- Guard: Customer cannot sell or mutate products
CREATE OR REPLACE FUNCTION public.guard_customer_cannot_sell()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.current_user_role() IS DISTINCT FROM 'vendor' THEN
    RAISE EXCEPTION 'Only vendor accounts can sell products.';
  END IF;
  RETURN NEW;
END;
$$;

-- Attach triggers if tables exist
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders') THEN
    DROP TRIGGER IF EXISTS trg_guard_vendor_orders ON public.orders;
    CREATE TRIGGER trg_guard_vendor_orders
      BEFORE INSERT ON public.orders
      FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_cannot_buy();
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'reviews') THEN
    DROP TRIGGER IF EXISTS trg_guard_vendor_reviews ON public.reviews;
    CREATE TRIGGER trg_guard_vendor_reviews
      BEFORE INSERT ON public.reviews
      FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_cannot_review();
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'products') THEN
    DROP TRIGGER IF EXISTS trg_guard_customer_products ON public.products;
    CREATE TRIGGER trg_guard_customer_products
      BEFORE INSERT OR UPDATE OR DELETE ON public.products
      FOR EACH ROW EXECUTE FUNCTION public.guard_customer_cannot_sell();
  END IF;
END $$;

-- ── 2. Update RLS Policies on Products for Strict Vendor Role Check ───────────
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "products: vendor insert" ON public.products;
CREATE POLICY "products: vendor insert"
  ON public.products FOR INSERT
  WITH CHECK (
    public.current_user_role() = 'vendor'
    AND vendor_id = public.auth_vendor_id()
  );

DROP POLICY IF EXISTS "products: vendor update" ON public.products;
CREATE POLICY "products: vendor update"
  ON public.products FOR UPDATE
  USING (
    public.current_user_role() = 'vendor'
    AND vendor_id = public.auth_vendor_id()
  )
  WITH CHECK (
    public.current_user_role() = 'vendor'
    AND vendor_id = public.auth_vendor_id()
  );

DROP POLICY IF EXISTS "products: vendor delete" ON public.products;
CREATE POLICY "products: vendor delete"
  ON public.products FOR DELETE
  USING (
    public.current_user_role() = 'vendor'
    AND vendor_id = public.auth_vendor_id()
  );

-- ── 3. Update RLS Policies on Product Media & Variants ────────────────────────
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'product_images') THEN
    ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "product_images: vendor insert" ON public.product_images;
    CREATE POLICY "product_images: vendor insert"
      ON public.product_images FOR INSERT
      WITH CHECK (
        public.current_user_role() = 'vendor'
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = product_id AND p.vendor_id = public.auth_vendor_id()
        )
      );

    DROP POLICY IF EXISTS "product_images: vendor update" ON public.product_images;
    CREATE POLICY "product_images: vendor update"
      ON public.product_images FOR UPDATE
      USING (
        public.current_user_role() = 'vendor'
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = product_id AND p.vendor_id = public.auth_vendor_id()
        )
      );

    DROP POLICY IF EXISTS "product_images: vendor delete" ON public.product_images;
    CREATE POLICY "product_images: vendor delete"
      ON public.product_images FOR DELETE
      USING (
        public.current_user_role() = 'vendor'
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = product_id AND p.vendor_id = public.auth_vendor_id()
        )
      );
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'product_variants') THEN
    ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "product_variants: vendor mutate" ON public.product_variants;
    CREATE POLICY "product_variants: vendor mutate"
      ON public.product_variants FOR ALL
      USING (
        public.current_user_role() = 'vendor'
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = product_id AND p.vendor_id = public.auth_vendor_id()
        )
      );
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'product_attributes') THEN
    ALTER TABLE public.product_attributes ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "product_attributes: vendor mutate" ON public.product_attributes;
    CREATE POLICY "product_attributes: vendor mutate"
      ON public.product_attributes FOR ALL
      USING (
        public.current_user_role() = 'vendor'
        AND EXISTS (
          SELECT 1 FROM public.products p
          WHERE p.id = product_id AND p.vendor_id = public.auth_vendor_id()
        )
      );
  END IF;
END $$;

-- ── 4. Customer-Only Orders & Reviews Policies ────────────────────────────────
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders') THEN
    ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

    -- Customer insert only
    DROP POLICY IF EXISTS "orders: customer insert" ON public.orders;
    CREATE POLICY "orders: customer insert"
      ON public.orders FOR INSERT
      WITH CHECK (
        public.current_user_role() = 'customer'
        AND customer_id = auth.uid()
      );

    -- Customer own select OR Vendor select if order contains vendor's items
    DROP POLICY IF EXISTS "orders: select allowed" ON public.orders;
    CREATE POLICY "orders: select allowed"
      ON public.orders FOR SELECT
      USING (
        (public.current_user_role() = 'customer' AND customer_id = auth.uid())
        OR
        (public.current_user_role() = 'vendor' AND EXISTS (
          SELECT 1 FROM public.order_items oi
          WHERE oi.order_id = orders.id AND oi.vendor_id = public.auth_vendor_id()
        ))
      );
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'reviews') THEN
    ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "reviews: customer insert" ON public.reviews;
    CREATE POLICY "reviews: customer insert"
      ON public.reviews FOR INSERT
      WITH CHECK (
        public.current_user_role() = 'customer'
        AND user_id = auth.uid()
      );
  END IF;
END $$;
