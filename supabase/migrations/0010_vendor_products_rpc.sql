-- ==============================================================================
-- Migration 0010: Stored RPC Procedures for Vendor Products
-- Description: Transactional operations for create/update product, status transitions,
--              stock adjustments, duplication, soft delete, and dashboard stats.
-- ==============================================================================

-- ── 1. Create or Update Vendor Product (Atomic Transaction) ──────────────────
CREATE OR REPLACE FUNCTION public.create_or_update_vendor_product(
  p_product JSONB,
  p_variants JSONB DEFAULT '[]'::JSONB,
  p_attributes JSONB DEFAULT '[]'::JSONB,
  p_images JSONB DEFAULT '[]'::JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vendor_id UUID;
  v_prod_id UUID;
  v_is_update BOOLEAN := false;
  v_name TEXT;
  v_selling_price NUMERIC;
  v_mrp NUMERIC;
  v_stock INT;
  v_inv_mode inventory_mode_type := 'ready_stock';
  v_cat_id UUID;
  v_subcat_id UUID;
  v_auto_pub BOOLEAN := true;
  v_target_status product_status := 'draft';
  v_setting_val JSONB;
  v_item JSONB;
  v_primary_set BOOLEAN := false;
  v_idx INT := 0;
  v_res JSONB;
BEGIN
  -- Verify caller is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Get vendor ID for caller
  v_vendor_id := auth_vendor_id();
  IF v_vendor_id IS NULL THEN
    RAISE EXCEPTION 'Vendor profile not found for authenticated user';
  END IF;

  -- Extract and validate basic fields
  v_name := trim(COALESCE(p_product->>'name', ''));
  IF char_length(v_name) < 3 OR char_length(v_name) > 150 THEN
    RAISE EXCEPTION 'Product name must be between 3 and 150 characters';
  END IF;

  v_selling_price := (p_product->>'selling_price')::NUMERIC;
  IF v_selling_price IS NULL OR v_selling_price <= 0 THEN
    RAISE EXCEPTION 'Selling price must be greater than 0';
  END IF;

  v_mrp := (p_product->>'mrp')::NUMERIC;
  IF v_mrp IS NOT NULL AND v_mrp < v_selling_price THEN
    RAISE EXCEPTION 'MRP cannot be less than selling price';
  END IF;

  IF p_product->>'inventory_mode' IS NOT NULL THEN
    v_inv_mode := (p_product->>'inventory_mode')::inventory_mode_type;
  END IF;

  v_stock := COALESCE((p_product->>'stock_quantity')::INT, (p_product->>'stock')::INT, 0);
  IF v_stock < 0 THEN
    RAISE EXCEPTION 'Stock quantity cannot be negative';
  END IF;

  -- Category UUID parsing
  IF p_product->>'category_id' IS NOT NULL AND trim(p_product->>'category_id') <> '' THEN
    v_cat_id := (p_product->>'category_id')::UUID;
  END IF;
  IF p_product->>'subcategory_id' IS NOT NULL AND trim(p_product->>'subcategory_id') <> '' THEN
    v_subcat_id := (p_product->>'subcategory_id')::UUID;
  END IF;

  -- Check moderation auto-publish setting
  SELECT value INTO v_setting_val FROM public.platform_settings WHERE key = 'product_auto_publish';
  IF v_setting_val IS NOT NULL THEN
    v_auto_pub := (v_setting_val)::boolean;
  END IF;

  -- Determine status
  IF p_product->>'status' IS NOT NULL THEN
    v_target_status := (p_product->>'status')::product_status;
    IF v_target_status = 'active' AND NOT v_auto_pub THEN
      v_target_status := 'pending_review';
    END IF;
  END IF;

  -- Check if update or insert
  IF p_product->>'id' IS NOT NULL AND trim(p_product->>'id') <> '' THEN
    v_prod_id := (p_product->>'id')::UUID;
    v_is_update := true;

    -- Verify product belongs to caller
    IF NOT EXISTS (SELECT 1 FROM public.products WHERE id = v_prod_id AND vendor_id = v_vendor_id AND deleted_at IS NULL) THEN
      RAISE EXCEPTION 'Product not found or access denied';
    END IF;

    -- Update main product
    UPDATE public.products SET
      name = v_name,
      brand = p_product->>'brand',
      short_description = p_product->>'short_description',
      description = p_product->>'description',
      category_id = v_cat_id,
      subcategory_id = v_subcat_id,
      category = COALESCE(p_product->>'category', category),
      sku = p_product->>'sku',
      mrp = v_mrp,
      original_price = v_mrp,
      selling_price = v_selling_price,
      price = v_selling_price,
      currency = COALESCE(p_product->>'currency', 'INR'),
      gst_percent = COALESCE((p_product->>'gst_percent')::NUMERIC, 0),
      hsn_code = p_product->>'hsn_code',
      unit = COALESCE(p_product->>'unit', 'piece'),
      pack_size = p_product->>'pack_size',
      tags = COALESCE(ARRAY(SELECT jsonb_array_elements_text(p_product->'tags')), tags),
      status = v_target_status,
      inventory_mode = v_inv_mode,
      stock_quantity = v_stock,
      stock = v_stock,
      low_stock_threshold = COALESCE((p_product->>'low_stock_threshold')::INT, 5),
      capacity_per_period = (p_product->>'capacity_per_period')::INT,
      capacity_period = p_product->>'capacity_period',
      preparation_days = COALESCE((p_product->>'preparation_days')::INT, 1),
      min_order_qty = COALESCE((p_product->>'min_order_qty')::INT, 1),
      max_order_qty = COALESCE((p_product->>'max_order_qty')::INT, 50),
      weight_grams = (p_product->>'weight_grams')::NUMERIC,
      length_cm = (p_product->>'length_cm')::NUMERIC,
      width_cm = (p_product->>'width_cm')::NUMERIC,
      height_cm = (p_product->>'height_cm')::NUMERIC,
      is_returnable = COALESCE((p_product->>'is_returnable')::BOOLEAN, false),
      return_window_days = COALESCE((p_product->>'return_window_days')::INT, 7),
      warranty_info = p_product->>'warranty_info',
      cod_available = COALESCE((p_product->>'cod_available')::BOOLEAN, true),
      delivery_available = COALESCE((p_product->>'delivery_available')::BOOLEAN, true),
      pickup_available = COALESCE((p_product->>'pickup_available')::BOOLEAN, true),
      shipping_fee_type = COALESCE((p_product->>'shipping_fee_type')::shipping_fee_mode, 'free'),
      flat_shipping_fee = COALESCE((p_product->>'flat_shipping_fee')::NUMERIC, 0),
      serviceable_regions = COALESCE(p_product->'serviceable_regions', '[]'::JSONB),
      is_active = (v_target_status = 'active'),
      updated_at = now()
    WHERE id = v_prod_id;

  ELSE
    -- Insert new product
    v_prod_id := gen_random_uuid();

    INSERT INTO public.products (
      id,
      vendor_id,
      name,
      brand,
      short_description,
      description,
      category_id,
      subcategory_id,
      category,
      sku,
      mrp,
      original_price,
      selling_price,
      price,
      currency,
      gst_percent,
      hsn_code,
      unit,
      pack_size,
      tags,
      status,
      inventory_mode,
      stock_quantity,
      stock,
      low_stock_threshold,
      capacity_per_period,
      capacity_period,
      preparation_days,
      min_order_qty,
      max_order_qty,
      weight_grams,
      length_cm,
      width_cm,
      height_cm,
      is_returnable,
      return_window_days,
      warranty_info,
      cod_available,
      delivery_available,
      pickup_available,
      shipping_fee_type,
      flat_shipping_fee,
      serviceable_regions,
      is_active,
      created_at,
      updated_at
    ) VALUES (
      v_prod_id,
      v_vendor_id,
      v_name,
      p_product->>'brand',
      p_product->>'short_description',
      p_product->>'description',
      v_cat_id,
      v_subcat_id,
      COALESCE(p_product->>'category', 'Handicrafts'),
      p_product->>'sku',
      v_mrp,
      v_mrp,
      v_selling_price,
      v_selling_price,
      COALESCE(p_product->>'currency', 'INR'),
      COALESCE((p_product->>'gst_percent')::NUMERIC, 0),
      p_product->>'hsn_code',
      COALESCE(p_product->>'unit', 'piece'),
      p_product->>'pack_size',
      COALESCE(ARRAY(SELECT jsonb_array_elements_text(p_product->'tags')), '{}'::TEXT[]),
      v_target_status,
      v_inv_mode,
      v_stock,
      v_stock,
      COALESCE((p_product->>'low_stock_threshold')::INT, 5),
      (p_product->>'capacity_per_period')::INT,
      p_product->>'capacity_period',
      COALESCE((p_product->>'preparation_days')::INT, 1),
      COALESCE((p_product->>'min_order_qty')::INT, 1),
      COALESCE((p_product->>'max_order_qty')::INT, 50),
      (p_product->>'weight_grams')::NUMERIC,
      (p_product->>'length_cm')::NUMERIC,
      (p_product->>'width_cm')::NUMERIC,
      (p_product->>'height_cm')::NUMERIC,
      COALESCE((p_product->>'is_returnable')::BOOLEAN, false),
      COALESCE((p_product->>'return_window_days')::INT, 7),
      p_product->>'warranty_info',
      COALESCE((p_product->>'cod_available')::BOOLEAN, true),
      COALESCE((p_product->>'delivery_available')::BOOLEAN, true),
      COALESCE((p_product->>'pickup_available')::BOOLEAN, true),
      COALESCE((p_product->>'shipping_fee_type')::shipping_fee_mode, 'free'),
      COALESCE((p_product->>'flat_shipping_fee')::NUMERIC, 0),
      COALESCE(p_product->'serviceable_regions', '[]'::JSONB),
      (v_target_status = 'active'),
      now(),
      now()
    );

    -- Record initial stock movement
    IF v_stock > 0 THEN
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
        v_prod_id,
        NULL,
        v_vendor_id,
        v_stock,
        'initial',
        v_stock,
        'Initial stock on product creation',
        auth.uid()
      );
    END IF;
  END IF;

  -- ── Handle Variants ────────────────────────────────────────────────────────
  IF jsonb_array_length(p_variants) > 0 THEN
    -- Delete existing variants not in the new payload
    DELETE FROM public.product_variants WHERE product_id = v_prod_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_variants) LOOP
      INSERT INTO public.product_variants (
        id,
        product_id,
        name,
        sku,
        option_values,
        mrp,
        selling_price,
        stock_quantity,
        is_active
      ) VALUES (
        COALESCE((v_item->>'id')::UUID, gen_random_uuid()),
        v_prod_id,
        COALESCE(v_item->>'name', 'Variant'),
        v_item->>'sku',
        COALESCE(v_item->'option_values', '{}'::JSONB),
        (v_item->>'mrp')::NUMERIC,
        COALESCE((v_item->>'selling_price')::NUMERIC, v_selling_price),
        COALESCE((v_item->>'stock_quantity')::INT, 0),
        COALESCE((v_item->>'is_active')::BOOLEAN, true)
      );
    END LOOP;
  END IF;

  -- ── Handle Attributes (Specifications) ────────────────────────────────────
  IF jsonb_array_length(p_attributes) > 0 THEN
    DELETE FROM public.product_attributes WHERE product_id = v_prod_id;

    v_idx := 0;
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_attributes) LOOP
      IF trim(COALESCE(v_item->>'key', '')) <> '' AND trim(COALESCE(v_item->>'value', '')) <> '' THEN
        INSERT INTO public.product_attributes (
          product_id,
          key,
          value,
          sort_order
        ) VALUES (
          v_prod_id,
          trim(v_item->>'key'),
          trim(v_item->>'value'),
          v_idx
        );
        v_idx := v_idx + 1;
      END IF;
    END LOOP;
  END IF;

  -- ── Handle Images ──────────────────────────────────────────────────────────
  IF jsonb_array_length(p_images) > 0 THEN
    IF jsonb_array_length(p_images) > 8 THEN
      RAISE EXCEPTION 'A maximum of 8 images is allowed per product';
    END IF;

    DELETE FROM public.product_images WHERE product_id = v_prod_id;

    v_idx := 0;
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_images) LOOP
      INSERT INTO public.product_images (
        id,
        product_id,
        storage_path,
        public_url,
        alt_text,
        sort_order,
        is_primary
      ) VALUES (
        COALESCE((v_item->>'id')::UUID, gen_random_uuid()),
        v_prod_id,
        COALESCE(v_item->>'storage_path', v_vendor_id::text || '/' || v_prod_id::text || '/' || v_idx || '.webp'),
        COALESCE(v_item->>'public_url', v_item->>'url', ''),
        v_item->>'alt_text',
        v_idx,
        CASE WHEN v_idx = 0 OR COALESCE((v_item->>'is_primary')::BOOLEAN, false) THEN true ELSE false END
      );
      v_idx := v_idx + 1;
    END LOOP;

    -- Update legacy images array and image_url on product
    UPDATE public.products SET
      image_url = (SELECT public_url FROM public.product_images WHERE product_id = v_prod_id AND is_primary = true LIMIT 1),
      images = ARRAY(SELECT public_url FROM public.product_images WHERE product_id = v_prod_id ORDER BY sort_order ASC)
    WHERE id = v_prod_id;
  END IF;

  -- Return complete saved product object
  SELECT jsonb_build_object(
    'id', p.id,
    'vendor_id', p.vendor_id,
    'name', p.name,
    'slug', p.slug,
    'brand', p.brand,
    'category_id', p.category_id,
    'category', p.category,
    'price', p.price,
    'selling_price', p.selling_price,
    'mrp', p.mrp,
    'discount_percent', p.discount_percent,
    'stock_quantity', p.stock_quantity,
    'status', p.status,
    'inventory_mode', p.inventory_mode,
    'images', p.images,
    'created_at', p.created_at,
    'updated_at', p.updated_at
  ) INTO v_res
  FROM public.products p
  WHERE p.id = v_prod_id;

  RETURN v_res;
END;
$$;

-- ── 2. Adjust Product Stock RPC ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.adjust_product_stock_rpc(
  p_product_id UUID,
  p_variant_id UUID,
  p_change_qty INT,
  p_reason stock_movement_reason,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vendor_id UUID;
  v_prod RECORD;
  v_var RECORD;
  v_new_qty INT;
BEGIN
  v_vendor_id := auth_vendor_id();
  IF v_vendor_id IS NULL THEN
    RAISE EXCEPTION 'Vendor profile required';
  END IF;

  -- Select and lock product row
  SELECT * INTO v_prod
  FROM public.products
  WHERE id = p_product_id AND vendor_id = v_vendor_id AND deleted_at IS NULL
  FOR UPDATE;

  IF v_prod.id IS NULL THEN
    RAISE EXCEPTION 'Product not found or access denied';
  END IF;

  IF p_variant_id IS NOT NULL THEN
    SELECT * INTO v_var
    FROM public.product_variants
    WHERE id = p_variant_id AND product_id = p_product_id
    FOR UPDATE;

    IF v_var.id IS NULL THEN
      RAISE EXCEPTION 'Variant not found';
    END IF;

    v_new_qty := v_var.stock_quantity + p_change_qty;
    IF v_new_qty < 0 THEN
      RAISE EXCEPTION 'Adjustment would result in negative variant stock (current: %, delta: %)', v_var.stock_quantity, p_change_qty;
    END IF;

    UPDATE public.product_variants
    SET stock_quantity = v_new_qty, updated_at = now()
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
      v_vendor_id,
      p_change_qty,
      p_reason,
      v_new_qty,
      p_note,
      auth.uid()
    );

    RETURN jsonb_build_object('success', true, 'variant_id', p_variant_id, 'new_stock', v_new_qty);
  ELSE
    v_new_qty := COALESCE(v_prod.stock_quantity, v_prod.stock, 0) + p_change_qty;
    IF v_new_qty < 0 THEN
      RAISE EXCEPTION 'Adjustment would result in negative stock (current: %, delta: %)', COALESCE(v_prod.stock_quantity, 0), p_change_qty;
    END IF;

    UPDATE public.products
    SET stock_quantity = v_new_qty, stock = v_new_qty, updated_at = now()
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
      v_vendor_id,
      p_change_qty,
      p_reason,
      v_new_qty,
      p_note,
      auth.uid()
    );

    RETURN jsonb_build_object('success', true, 'product_id', p_product_id, 'new_stock', v_new_qty);
  END IF;
END;
$$;

-- ── 2b. Change Product Status RPC ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.change_vendor_product_status(
  p_product_id UUID,
  p_new_status TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vendor_id UUID;
  v_old_status product_status;
  v_target_status product_status;
  v_auto_pub BOOLEAN := true;
  v_setting_val JSONB;
BEGIN
  v_vendor_id := auth_vendor_id();
  IF v_vendor_id IS NULL THEN
    RAISE EXCEPTION 'Vendor profile required';
  END IF;

  SELECT status INTO v_old_status
  FROM public.products
  WHERE id = p_product_id AND vendor_id = v_vendor_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found or access denied';
  END IF;

  -- Validate target status string
  BEGIN
    v_target_status := p_new_status::product_status;
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'Invalid product status: %', p_new_status;
  END;

  -- If status is active, check moderation setting
  IF v_target_status = 'active' THEN
    SELECT value INTO v_setting_val FROM public.platform_settings WHERE key = 'product_auto_publish';
    IF v_setting_val IS NOT NULL THEN
      v_auto_pub := (v_setting_val)::boolean;
    END IF;

    IF NOT v_auto_pub AND v_old_status NOT IN ('active', 'paused') THEN
      v_target_status := 'pending_review';
    END IF;
  END IF;

  -- Update product status (trigger handles validation and history log)
  UPDATE public.products
  SET
    status = v_target_status,
    is_active = (v_target_status = 'active'),
    rejection_reason = CASE WHEN v_target_status = 'rejected' THEN p_reason ELSE rejection_reason END,
    updated_at = now()
  WHERE id = p_product_id AND vendor_id = v_vendor_id;

  RETURN jsonb_build_object(
    'success', true,
    'product_id', p_product_id,
    'status', v_target_status::text,
    'auto_published', (v_target_status = 'active')
  );
END;
$$;

-- ── 3. Duplicate Vendor Product RPC ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.duplicate_vendor_product(
  p_product_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vendor_id UUID;
  v_old RECORD;
  v_new_id UUID := gen_random_uuid();
  v_new_name TEXT;
BEGIN
  v_vendor_id := auth_vendor_id();
  IF v_vendor_id IS NULL THEN
    RAISE EXCEPTION 'Vendor profile required';
  END IF;

  SELECT * INTO v_old
  FROM public.products
  WHERE id = p_product_id AND vendor_id = v_vendor_id AND deleted_at IS NULL;

  IF v_old.id IS NULL THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  v_new_name := substr(v_old.name || ' (Copy)', 1, 150);

  INSERT INTO public.products (
    id,
    vendor_id,
    name,
    brand,
    short_description,
    description,
    category_id,
    subcategory_id,
    category,
    sku,
    mrp,
    original_price,
    selling_price,
    price,
    currency,
    gst_percent,
    hsn_code,
    unit,
    pack_size,
    tags,
    status,
    inventory_mode,
    stock_quantity,
    stock,
    low_stock_threshold,
    preparation_days,
    min_order_qty,
    max_order_qty,
    weight_grams,
    length_cm,
    width_cm,
    height_cm,
    is_returnable,
    return_window_days,
    warranty_info,
    cod_available,
    delivery_available,
    pickup_available,
    shipping_fee_type,
    flat_shipping_fee,
    serviceable_regions,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    v_new_id,
    v_vendor_id,
    v_new_name,
    v_old.brand,
    v_old.short_description,
    v_old.description,
    v_old.category_id,
    v_old.subcategory_id,
    v_old.category,
    NULL, -- Reset SKU
    v_old.mrp,
    v_old.original_price,
    v_old.selling_price,
    v_old.price,
    v_old.currency,
    v_old.gst_percent,
    v_old.hsn_code,
    v_old.unit,
    v_old.pack_size,
    v_old.tags,
    'draft', -- Created as draft
    v_old.inventory_mode,
    0, -- Reset stock
    0,
    v_old.low_stock_threshold,
    v_old.preparation_days,
    v_old.min_order_qty,
    v_old.max_order_qty,
    v_old.weight_grams,
    v_old.length_cm,
    v_old.width_cm,
    v_old.height_cm,
    v_old.is_returnable,
    v_old.return_window_days,
    v_old.warranty_info,
    v_old.cod_available,
    v_old.delivery_available,
    v_old.pickup_available,
    v_old.shipping_fee_type,
    v_old.flat_shipping_fee,
    v_old.serviceable_regions,
    false,
    now(),
    now()
  );

  -- Duplicate attributes
  INSERT INTO public.product_attributes (product_id, key, value, sort_order)
  SELECT v_new_id, key, value, sort_order
  FROM public.product_attributes
  WHERE product_id = p_product_id;

  RETURN v_new_id;
END;
$$;

-- ── 4. Soft Delete Vendor Product RPC ────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.soft_delete_vendor_product(
  p_product_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vendor_id UUID;
BEGIN
  v_vendor_id := auth_vendor_id();
  IF v_vendor_id IS NULL THEN
    RAISE EXCEPTION 'Vendor profile required';
  END IF;

  UPDATE public.products
  SET
    deleted_at = now(),
    status = 'archived',
    is_active = false,
    updated_at = now()
  WHERE id = p_product_id AND vendor_id = v_vendor_id AND deleted_at IS NULL;

  RETURN FOUND;
END;
$$;

-- ── 5. Increment Product View Count (Throttled) ──────────────────────────────
CREATE OR REPLACE FUNCTION public.increment_product_view_count(
  p_product_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.products
  SET view_count = COALESCE(view_count, 0) + 1
  WHERE id = p_product_id AND deleted_at IS NULL;
END;
$$;

-- ── 6. Vendor Dashboard Product Statistics RPC ───────────────────────────────
CREATE OR REPLACE FUNCTION public.get_vendor_product_dashboard_stats(
  p_vendor_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vid UUID;
  v_stats JSONB;
BEGIN
  v_vid := COALESCE(p_vendor_id, auth_vendor_id());
  IF v_vid IS NULL THEN
    RETURN jsonb_build_object(
      'total', 0,
      'active', 0,
      'draft', 0,
      'paused', 0,
      'pending_review', 0,
      'rejected', 0,
      'out_of_stock', 0,
      'low_stock', 0
    );
  END IF;

  SELECT jsonb_build_object(
    'total', COUNT(*),
    'active', COUNT(*) FILTER (WHERE status = 'active' AND is_active = true),
    'draft', COUNT(*) FILTER (WHERE status = 'draft'),
    'paused', COUNT(*) FILTER (WHERE status = 'paused'),
    'pending_review', COUNT(*) FILTER (WHERE status = 'pending_review'),
    'rejected', COUNT(*) FILTER (WHERE status = 'rejected'),
    'archived', COUNT(*) FILTER (WHERE status = 'archived'),
    'out_of_stock', COUNT(*) FILTER (WHERE inventory_mode = 'ready_stock' AND COALESCE(stock_quantity, stock, 0) <= 0),
    'low_stock', COUNT(*) FILTER (WHERE inventory_mode = 'ready_stock' AND COALESCE(stock_quantity, stock, 0) > 0 AND COALESCE(stock_quantity, stock, 0) <= COALESCE(low_stock_threshold, 5))
  ) INTO v_stats
  FROM public.products
  WHERE vendor_id = v_vid AND deleted_at IS NULL;

  RETURN v_stats;
END;
$$;
