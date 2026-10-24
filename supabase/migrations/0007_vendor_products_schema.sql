-- ==============================================================================
-- Migration 0007: Vendor Product Backend Schema
-- Description: Core tables, enums, constraints, search index, audit,
--              status transition workflow, and triggers for Go Grab marketplace.
-- STRICT RULE: Structure only, ZERO seed or sample rows.
-- ==============================================================================

-- ── 1. Custom Types & Enums ──────────────────────────────────────────────────
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'product_status') THEN
    CREATE TYPE product_status AS ENUM (
      'draft',
      'pending_review',
      'active',
      'paused',
      'rejected',
      'archived'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inventory_mode_type') THEN
    CREATE TYPE inventory_mode_type AS ENUM (
      'ready_stock',
      'limited_capacity',
      'made_to_order'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'shipping_fee_mode') THEN
    CREATE TYPE shipping_fee_mode AS ENUM (
      'free',
      'flat',
      'calculated'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stock_movement_reason') THEN
    CREATE TYPE stock_movement_reason AS ENUM (
      'initial',
      'restock',
      'online_sale',
      'shop_sale',
      'return',
      'damaged',
      'correction',
      'order_cancelled'
    );
  END IF;
END $$;

-- ── 2. Platform Settings Table (Moderation & Auto-Publish) ───────────────────
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);
-- Note: Structure only, no seed rows. Trigger defaults product_auto_publish to true if table is empty.
-- ── 3. Categories Table ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON public.categories(is_active);

-- ── 4. Extend & Standardize Products Table ──────────────────────────────────
-- Ensure products table exists from Migration 0001
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS brand TEXT,
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS mrp NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS selling_price NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS gst_percent NUMERIC(4,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS hsn_code TEXT,
  ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'piece',
  ADD COLUMN IF NOT EXISTS pack_size TEXT,
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}'::TEXT[],
  ADD COLUMN IF NOT EXISTS status product_status DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS inventory_mode inventory_mode_type DEFAULT 'ready_stock',
  ADD COLUMN IF NOT EXISTS stock_quantity INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INT DEFAULT 5,
  ADD COLUMN IF NOT EXISTS capacity_per_period INT,
  ADD COLUMN IF NOT EXISTS capacity_period TEXT,
  ADD COLUMN IF NOT EXISTS preparation_days INT DEFAULT 1,
  ADD COLUMN IF NOT EXISTS min_order_qty INT DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_order_qty INT DEFAULT 50,
  ADD COLUMN IF NOT EXISTS weight_grams NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS length_cm NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS width_cm NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS height_cm NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS is_returnable BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS return_window_days INT DEFAULT 7,
  ADD COLUMN IF NOT EXISTS warranty_info TEXT,
  ADD COLUMN IF NOT EXISTS cod_available BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS delivery_available BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS pickup_available BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS shipping_fee_type shipping_fee_mode DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS flat_shipping_fee NUMERIC(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS serviceable_regions JSONB DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS average_rating NUMERIC(3,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS view_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Constraints
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_name_len') THEN
    ALTER TABLE public.products ADD CONSTRAINT chk_products_name_len CHECK (char_length(name) >= 3 AND char_length(name) <= 150);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_desc_len') THEN
    ALTER TABLE public.products ADD CONSTRAINT chk_products_desc_len CHECK (description IS NULL OR char_length(description) <= 5000);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_selling_price_pos') THEN
    ALTER TABLE public.products ADD CONSTRAINT chk_products_selling_price_pos CHECK (selling_price IS NULL OR selling_price > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_selling_mrp') THEN
    ALTER TABLE public.products ADD CONSTRAINT chk_products_selling_mrp CHECK (mrp IS NULL OR selling_price IS NULL OR selling_price <= mrp);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_stock_qty_pos') THEN
    ALTER TABLE public.products ADD CONSTRAINT chk_products_stock_qty_pos CHECK (stock_quantity IS NULL OR stock_quantity >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_products_vendor_slug') THEN
    ALTER TABLE public.products ADD CONSTRAINT uq_products_vendor_slug UNIQUE (vendor_id, slug);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_products_vendor_sku') THEN
    ALTER TABLE public.products ADD CONSTRAINT uq_products_vendor_sku UNIQUE (vendor_id, sku);
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_products_vendor_status ON public.products(vendor_id, status);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_deleted_at ON public.products(deleted_at);
CREATE INDEX IF NOT EXISTS idx_products_search_vector ON public.products USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- ── 5. Product Images Table ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text TEXT,
  sort_order INT DEFAULT 0,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_sort ON public.product_images(product_id, sort_order ASC);

-- ── 6. Product Variants Table ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  option_values JSONB NOT NULL DEFAULT '{}'::JSONB,
  mrp NUMERIC(10,2),
  selling_price NUMERIC(10,2) NOT NULL CHECK (selling_price > 0),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  image_id UUID REFERENCES public.product_images(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_sku ON public.product_variants(sku);

-- Connect foreign key from product_images to product_variants if not already present
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_product_images_variant') THEN
    ALTER TABLE public.product_images
      ADD CONSTRAINT fk_product_images_variant
      FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;
  END IF;
END $$;

-- ── 7. Product Attributes Table ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.product_attributes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_attributes_product ON public.product_attributes(product_id, sort_order ASC);

-- ── 8. Stock Movements Table (Audit & Ledger) ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  change_qty INT NOT NULL,
  reason stock_movement_reason NOT NULL,
  qty_after INT NOT NULL,
  note TEXT,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON public.stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_vendor ON public.stock_movements(vendor_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created ON public.stock_movements(created_at DESC);

-- ── 9. Product Status History Table ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.product_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_status_history_product ON public.product_status_history(product_id);

-- ── 10. Helper Functions & Triggers ─────────────────────────────────────────

-- Trigger: Ensure single primary image and enforce max 8 images per product
CREATE OR REPLACE FUNCTION public.handle_product_image_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  image_count INT;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT COUNT(*) INTO image_count FROM public.product_images WHERE product_id = NEW.product_id;
    IF image_count >= 8 THEN
      RAISE EXCEPTION 'A product can have a maximum of 8 images';
    END IF;
  END IF;

  -- If this is marked primary, unset other primaries for this product
  IF NEW.is_primary = true THEN
    UPDATE public.product_images
    SET is_primary = false
    WHERE product_id = NEW.product_id AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_image_rules ON public.product_images;
CREATE TRIGGER trg_product_image_rules
  BEFORE INSERT OR UPDATE ON public.product_images
  FOR EACH ROW EXECUTE FUNCTION public.handle_product_image_rules();

-- Trigger: Slug Generation & Price Synchronization
CREATE OR REPLACE FUNCTION public.handle_product_before_save()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  clean_slug TEXT;
  dup_count INT;
BEGIN
  -- 1. Sync legacy columns if set
  IF NEW.selling_price IS NULL AND NEW.price IS NOT NULL THEN
    NEW.selling_price := NEW.price;
  ELSIF NEW.selling_price IS NOT NULL AND NEW.price IS NULL THEN
    NEW.price := NEW.selling_price;
  END IF;

  IF NEW.stock_quantity IS NULL AND NEW.stock IS NOT NULL THEN
    NEW.stock_quantity := NEW.stock;
  ELSIF NEW.stock_quantity IS NOT NULL AND NEW.stock IS NULL THEN
    NEW.stock := NEW.stock_quantity;
  END IF;

  -- 2. Compute discount percent
  IF NEW.mrp IS NOT NULL AND NEW.mrp > 0 AND NEW.selling_price IS NOT NULL AND NEW.mrp > NEW.selling_price THEN
    NEW.discount_percent := ROUND(((NEW.mrp - NEW.selling_price) / NEW.mrp) * 100, 2);
  ELSE
    NEW.discount_percent := 0;
  END IF;

  -- 3. Auto-generate slug if missing
  IF NEW.slug IS NULL OR trim(NEW.slug) = '' THEN
    clean_slug := lower(regexp_replace(NEW.name, '[^a-zA-Z0-9]+', '-', 'g'));
    clean_slug := trim(both '-' from clean_slug);
    IF clean_slug = '' THEN
      clean_slug := 'product-' || substr(NEW.id::text, 1, 8);
    END IF;

    -- Ensure uniqueness per vendor
    SELECT COUNT(*) INTO dup_count
    FROM public.products
    WHERE vendor_id = NEW.vendor_id AND slug = clean_slug AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF dup_count > 0 THEN
      NEW.slug := clean_slug || '-' || substr(gen_random_uuid()::text, 1, 4);
    ELSE
      NEW.slug := clean_slug;
    END IF;
  END IF;

  -- 4. Update published_at when first moving to active
  IF NEW.status = 'active' AND (OLD IS NULL OR OLD.status <> 'active') AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;

  -- 5. Full text search vector generation
  NEW.search_vector := to_tsvector(
    'english',
    COALESCE(NEW.name, '') || ' ' ||
    COALESCE(NEW.brand, '') || ' ' ||
    COALESCE(array_to_string(NEW.tags, ' '), '') || ' ' ||
    COALESCE(NEW.short_description, '') || ' ' ||
    COALESCE(NEW.category, '')
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_before_save ON public.products;
CREATE TRIGGER trg_product_before_save
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_product_before_save();

-- Trigger: Status Transition & Publishing Prerequisites Validation
CREATE OR REPLACE FUNCTION public.handle_product_status_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  has_image BOOLEAN;
  auto_pub BOOLEAN := true;
  caller_role TEXT;
  setting_val JSONB;
BEGIN
  -- Check moderation auto-publish setting
  SELECT value INTO setting_val FROM public.platform_settings WHERE key = 'product_auto_publish';
  IF setting_val IS NOT NULL THEN
    auto_pub := (setting_val)::boolean;
  END IF;

  -- Get current user role
  SELECT role::text INTO caller_role FROM public.profiles WHERE id = auth.uid();

  -- If status is changing, enforce rules
  IF OLD IS NOT NULL AND OLD.status IS DISTINCT FROM NEW.status THEN

    -- Non-admin vendor validation
    IF caller_role <> 'admin' THEN
      -- Vendor cannot set rejected
      IF NEW.status = 'rejected' THEN
        RAISE EXCEPTION 'Only marketplace administrators can reject products';
      END IF;

      -- If auto_publish is false, a vendor cannot move straight to active; must go through pending_review
      IF NOT auto_pub AND NEW.status = 'active' AND OLD.status NOT IN ('active', 'paused') THEN
        NEW.status := 'pending_review';
      END IF;
    END IF;

    -- Validate publishing prerequisites when moving to active
    IF NEW.status = 'active' THEN
      -- Vendor must be verified or have a complete profile
      IF caller_role <> 'admin' THEN
        IF NOT EXISTS (
          SELECT 1 FROM public.vendors
          WHERE id = NEW.vendor_id
            AND (is_verified = true OR (business_name IS NOT NULL AND trim(business_name) <> '' AND address IS NOT NULL AND trim(address) <> ''))
        ) THEN
          RAISE EXCEPTION 'Vendor profile must be verified or complete before publishing products';
        END IF;
      END IF;

      -- Must have a category
      IF NEW.category_id IS NULL AND (NEW.category IS NULL OR trim(NEW.category) = '') THEN
        RAISE EXCEPTION 'Product must have a category before it can be published';
      END IF;

      -- Must have a price
      IF COALESCE(NEW.selling_price, NEW.price, 0) <= 0 THEN
        RAISE EXCEPTION 'Product must have a valid selling price greater than 0 before publishing';
      END IF;

      -- If ready stock, must have stock > 0
      IF NEW.inventory_mode = 'ready_stock' AND COALESCE(NEW.stock_quantity, NEW.stock, 0) <= 0 THEN
        RAISE EXCEPTION 'Ready-stock products must have an available quantity greater than 0 to be active';
      END IF;

      -- Must have at least 1 image (in product_images or images array)
      SELECT EXISTS (
        SELECT 1 FROM public.product_images WHERE product_id = NEW.id
      ) INTO has_image;

      IF NOT has_image AND (NEW.images IS NULL OR array_length(NEW.images, 1) = 0) AND (NEW.image_url IS NULL OR trim(NEW.image_url) = '') THEN
        RAISE EXCEPTION 'Product must have at least one image before it can be published';
      END IF;
    END IF;

    -- Record status transition history
    INSERT INTO public.product_status_history (
      product_id,
      from_status,
      to_status,
      changed_by,
      reason
    ) VALUES (
      NEW.id,
      OLD.status::text,
      NEW.status::text,
      auth.uid(),
      NEW.rejection_reason
    );
  END IF;

  -- Vendor immutability guard: vendor cannot manipulate metrics or feature flags
  IF caller_role <> 'admin' AND OLD IS NOT NULL THEN
    NEW.is_featured := OLD.is_featured;
    NEW.average_rating := OLD.average_rating;
    NEW.review_count := OLD.review_count;
    NEW.view_count := OLD.view_count;
    NEW.vendor_id := OLD.vendor_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_status_transition ON public.products;
CREATE TRIGGER trg_product_status_transition
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_product_status_transition();

-- Trigger: Block hard delete when product has orders
CREATE OR REPLACE FUNCTION public.handle_product_before_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.order_items WHERE product_id = OLD.id) THEN
    RAISE EXCEPTION 'Cannot delete product % because it has associated orders. Use soft delete instead.', OLD.id;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_before_delete ON public.products;
CREATE TRIGGER trg_product_before_delete
  BEFORE DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_product_before_delete();

-- ── 11. Stored Function: Public Search Products ──────────────────────────────
CREATE OR REPLACE FUNCTION public.search_marketplace_products(
  p_query TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_min_price NUMERIC DEFAULT NULL,
  p_max_price NUMERIC DEFAULT NULL,
  p_vendor_id UUID DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state TEXT DEFAULT NULL,
  p_inventory_mode TEXT DEFAULT NULL,
  p_sort TEXT DEFAULT 'newest',
  p_limit INT DEFAULT 24,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  vendor_id UUID,
  vendor_name TEXT,
  vendor_city TEXT,
  name TEXT,
  slug TEXT,
  brand TEXT,
  short_description TEXT,
  description TEXT,
  category TEXT,
  mrp NUMERIC,
  selling_price NUMERIC,
  discount_percent NUMERIC,
  stock_quantity INT,
  inventory_mode inventory_mode_type,
  images TEXT[],
  primary_image_url TEXT,
  average_rating NUMERIC,
  review_count INT,
  is_featured BOOLEAN,
  created_at TIMESTAMPTZ,
  total_count BIGINT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  WITH filtered AS (
    SELECT
      p.id,
      p.vendor_id,
      v.business_name AS vendor_name,
      v.city AS vendor_city,
      p.name,
      p.slug,
      p.brand,
      p.short_description,
      p.description,
      COALESCE(c.name, p.category) AS category,
      COALESCE(p.mrp, p.original_price) AS mrp,
      COALESCE(p.selling_price, p.price) AS selling_price,
      p.discount_percent,
      COALESCE(p.stock_quantity, p.stock) AS stock_quantity,
      p.inventory_mode,
      p.images,
      COALESCE(
        (SELECT pi.public_url FROM public.product_images pi WHERE pi.product_id = p.id AND pi.is_primary = true LIMIT 1),
        (SELECT pi.public_url FROM public.product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC LIMIT 1),
        p.image_url,
        CASE WHEN array_length(p.images, 1) > 0 THEN p.images[1] ELSE NULL END
      ) AS primary_image_url,
      p.average_rating,
      p.review_count,
      p.is_featured,
      p.created_at,
      COUNT(*) OVER() AS total_count
    FROM public.products p
    JOIN public.vendors v ON v.id = p.vendor_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    WHERE
      p.status = 'active'
      AND p.deleted_at IS NULL
      AND (p_vendor_id IS NULL OR p.vendor_id = p_vendor_id)
      AND (p_category IS NULL OR lower(COALESCE(c.name, p.category)) = lower(p_category) OR lower(COALESCE(c.slug, '')) = lower(p_category))
      AND (p_min_price IS NULL OR COALESCE(p.selling_price, p.price) >= p_min_price)
      AND (p_max_price IS NULL OR COALESCE(p.selling_price, p.price) <= p_max_price)
      AND (p_inventory_mode IS NULL OR p.inventory_mode::text = p_inventory_mode)
      AND (p_city IS NULL OR lower(v.city) = lower(p_city))
      AND (p_query IS NULL OR trim(p_query) = '' OR p.search_vector @@ plainto_tsquery('english', p_query) OR p.name ILIKE '%' || p_query || '%')
  )
  SELECT *
  FROM filtered
  ORDER BY
    CASE WHEN p_sort = 'price_asc' THEN selling_price END ASC,
    CASE WHEN p_sort = 'price_desc' THEN selling_price END DESC,
    CASE WHEN p_sort = 'popular' THEN (average_rating * 10 + review_count) END DESC,
    CASE WHEN p_sort = 'featured' THEN is_featured END DESC NULLS LAST,
    created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$;

-- ── 12. Stored Function: Atomic Order Inventory Decrement ────────────────────
CREATE OR REPLACE FUNCTION public.decrement_stock_for_order(
  p_product_id UUID,
  p_variant_id UUID,
  p_qty INT,
  p_order_id UUID,
  p_actor_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  prod_record RECORD;
  var_record RECORD;
  new_qty INT;
BEGIN
  IF p_qty <= 0 THEN
    RAISE EXCEPTION 'Quantity to deduct must be greater than 0';
  END IF;

  -- Lock product row for atomic concurrency protection
  SELECT * INTO prod_record
  FROM public.products
  WHERE id = p_product_id AND deleted_at IS NULL
  FOR UPDATE;

  IF prod_record.id IS NULL THEN
    RAISE EXCEPTION 'Product % not found', p_product_id;
  END IF;

  -- If variant is specified, lock variant row
  IF p_variant_id IS NOT NULL THEN
    SELECT * INTO var_record
    FROM public.product_variants
    WHERE id = p_variant_id AND product_id = p_product_id
    FOR UPDATE;

    IF var_record.id IS NULL THEN
      RAISE EXCEPTION 'Variant % not found for product %', p_variant_id, p_product_id;
    END IF;

    -- Check and decrement variant stock
    IF var_record.stock_quantity < p_qty THEN
      RAISE EXCEPTION 'Insufficient stock for variant % (available: %, requested: %)', var_record.name, var_record.stock_quantity, p_qty;
    END IF;

    new_qty := var_record.stock_quantity - p_qty;

    UPDATE public.product_variants
    SET stock_quantity = new_qty, updated_at = now()
    WHERE id = p_variant_id;

    -- Also record stock movement
    INSERT INTO public.stock_movements (
      product_id,
      variant_id,
      vendor_id,
      change_qty,
      reason,
      qty_after,
      note,
      actor_id
    ) VALUES (
      p_product_id,
      p_variant_id,
      prod_record.vendor_id,
      -p_qty,
      'online_sale',
      new_qty,
      'Order #' || COALESCE(p_order_id::text, 'direct'),
      p_actor_id
    );

    RETURN jsonb_build_object('success', true, 'variant_id', p_variant_id, 'new_stock', new_qty);
  ELSE
    -- Handle main product stock according to inventory mode
    IF prod_record.inventory_mode = 'ready_stock' THEN
      IF COALESCE(prod_record.stock_quantity, prod_record.stock, 0) < p_qty THEN
        RAISE EXCEPTION 'Insufficient stock for product % (available: %, requested: %)', prod_record.name, COALESCE(prod_record.stock_quantity, prod_record.stock, 0), p_qty;
      END IF;

      new_qty := COALESCE(prod_record.stock_quantity, prod_record.stock, 0) - p_qty;

      UPDATE public.products
      SET stock_quantity = new_qty, stock = new_qty, updated_at = now()
      WHERE id = p_product_id;

      INSERT INTO public.stock_movements (
        product_id,
        variant_id,
        vendor_id,
        change_qty,
        reason,
        qty_after,
        note,
        actor_id
      ) VALUES (
        p_product_id,
        NULL,
        prod_record.vendor_id,
        -p_qty,
        'online_sale',
        new_qty,
        'Order #' || COALESCE(p_order_id::text, 'direct'),
        p_actor_id
      );

      RETURN jsonb_build_object('success', true, 'product_id', p_product_id, 'new_stock', new_qty);
    ELSE
      -- Made to order / Limited capacity: record sale without strictly blocking if capacity permits
      INSERT INTO public.stock_movements (
        product_id,
        variant_id,
        vendor_id,
        change_qty,
        reason,
        qty_after,
        note,
        actor_id
      ) VALUES (
        p_product_id,
        NULL,
        prod_record.vendor_id,
        -p_qty,
        'online_sale',
        COALESCE(prod_record.stock_quantity, prod_record.stock, 0),
        'Order #' || COALESCE(p_order_id::text, 'direct') || ' (' || prod_record.inventory_mode::text || ')',
        p_actor_id
      );

      RETURN jsonb_build_object('success', true, 'product_id', p_product_id, 'mode', prod_record.inventory_mode);
    END IF;
  END IF;
END;
$$;

-- ── 13. Stored Function: Restore Stock on Order Cancellation ─────────────────
CREATE OR REPLACE FUNCTION public.restore_stock_for_cancelled_order(
  p_product_id UUID,
  p_variant_id UUID,
  p_qty INT,
  p_order_id UUID,
  p_actor_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  prod_record RECORD;
  var_record RECORD;
  new_qty INT;
BEGIN
  IF p_qty <= 0 THEN
    RAISE EXCEPTION 'Quantity to restore must be greater than 0';
  END IF;

  SELECT * INTO prod_record
  FROM public.products
  WHERE id = p_product_id
  FOR UPDATE;

  IF prod_record.id IS NULL THEN
    RAISE EXCEPTION 'Product % not found', p_product_id;
  END IF;

  IF p_variant_id IS NOT NULL THEN
    SELECT * INTO var_record
    FROM public.product_variants
    WHERE id = p_variant_id AND product_id = p_product_id
    FOR UPDATE;

    IF var_record.id IS NULL THEN
      RAISE EXCEPTION 'Variant % not found', p_variant_id;
    END IF;

    new_qty := var_record.stock_quantity + p_qty;

    UPDATE public.product_variants
    SET stock_quantity = new_qty, updated_at = now()
    WHERE id = p_variant_id;

    INSERT INTO public.stock_movements (
      product_id,
      variant_id,
      vendor_id,
      change_qty,
      reason,
      qty_after,
      note,
      actor_id
    ) VALUES (
      p_product_id,
      p_variant_id,
      prod_record.vendor_id,
      p_qty,
      'order_cancelled',
      new_qty,
      'Cancellation restoration for Order #' || COALESCE(p_order_id::text, 'direct'),
      p_actor_id
    );

    RETURN jsonb_build_object('success', true, 'variant_id', p_variant_id, 'new_stock', new_qty);
  ELSE
    IF prod_record.inventory_mode = 'ready_stock' THEN
      new_qty := COALESCE(prod_record.stock_quantity, prod_record.stock, 0) + p_qty;

      UPDATE public.products
      SET stock_quantity = new_qty, stock = new_qty, updated_at = now()
      WHERE id = p_product_id;

      INSERT INTO public.stock_movements (
        product_id,
        variant_id,
        vendor_id,
        change_qty,
        reason,
        qty_after,
        note,
        actor_id
      ) VALUES (
        p_product_id,
        NULL,
        prod_record.vendor_id,
        p_qty,
        'order_cancelled',
        new_qty,
        'Cancellation restoration for Order #' || COALESCE(p_order_id::text, 'direct'),
        p_actor_id
      );

      RETURN jsonb_build_object('success', true, 'product_id', p_product_id, 'new_stock', new_qty);
    ELSE
      INSERT INTO public.stock_movements (
        product_id,
        variant_id,
        vendor_id,
        change_qty,
        reason,
        qty_after,
        note,
        actor_id
      ) VALUES (
        p_product_id,
        NULL,
        prod_record.vendor_id,
        p_qty,
        'order_cancelled',
        COALESCE(prod_record.stock_quantity, prod_record.stock, 0),
        'Cancellation recorded for Order #' || COALESCE(p_order_id::text, 'direct') || ' (' || prod_record.inventory_mode::text || ')',
        p_actor_id
      );

      RETURN jsonb_build_object('success', true, 'product_id', p_product_id, 'mode', prod_record.inventory_mode);
    END IF;
  END IF;
END;
$$;

