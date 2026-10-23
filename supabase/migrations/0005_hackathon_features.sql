-- ═══════════════════════════════════════════════════════════════════════════
-- Migration 0005: Hackathon Innovation Features Schema & RLS
-- GoGrab Digital Marketplace for Small Local Enterprises
-- ═══════════════════════════════════════════════════════════════════════════

-- 1. Extend VENDORS for Hyperlocal Discovery & GST Invoicing
ALTER TABLE vendors 
  ADD COLUMN IF NOT EXISTS latitude FLOAT8,
  ADD COLUMN IF NOT EXISTS longitude FLOAT8,
  ADD COLUMN IF NOT EXISTS pincode TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS shop_description TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS gstin TEXT,
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_vendors_pincode ON vendors(pincode);
CREATE INDEX IF NOT EXISTS idx_vendors_city ON vendors(city);
CREATE INDEX IF NOT EXISTS idx_vendors_geo ON vendors(latitude, longitude);

-- 2. Extend PRODUCTS for Smart Catalog, Discounts & Low-Stock Alerts
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS original_price NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER DEFAULT 5;

CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);

-- 3. Customer Photo Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
  id                   UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id           UUID          NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  vendor_id            UUID          NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  customer_id          UUID          NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating               INTEGER       NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title                TEXT,
  comment              TEXT          NOT NULL,
  images               TEXT[]        DEFAULT '{}',
  is_verified_purchase BOOLEAN       DEFAULT false,
  created_at           TIMESTAMPTZ   DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_vendor_id ON reviews(vendor_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer_id ON reviews(customer_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read reviews"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Customers can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (
    auth.uid() = customer_id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'customer')
  );

CREATE POLICY "Customers can update their own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = customer_id);

CREATE POLICY "Customers can delete their own reviews"
  ON reviews FOR DELETE
  USING (auth.uid() = customer_id);

-- 4. Vendor Discount Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
  id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id        UUID          NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  code             TEXT          NOT NULL UNIQUE,
  discount_type    TEXT          NOT NULL CHECK (discount_type IN ('percentage', 'flat')),
  discount_value   NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  min_order_amount NUMERIC(10,2) DEFAULT 0,
  max_uses         INTEGER       DEFAULT 100,
  uses_count       INTEGER       DEFAULT 0,
  is_active        BOOLEAN       DEFAULT true,
  expires_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ   DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupons_vendor_id ON coupons(vendor_id);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active coupons"
  ON coupons FOR SELECT
  USING (is_active = true);

CREATE POLICY "Vendors can manage their own coupons"
  ON coupons FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM vendors
      WHERE vendors.id = coupons.vendor_id
        AND vendors.profile_id = auth.uid()
    )
  );

-- 5. Customer Loyalty Points Ledger Table
CREATE TABLE IF NOT EXISTS loyalty_points (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id    UUID        NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  points_balance INTEGER     NOT NULL DEFAULT 0 CHECK (points_balance >= 0),
  total_earned   INTEGER     NOT NULL DEFAULT 0,
  history        JSONB       DEFAULT '[]',
  updated_at     TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_loyalty_customer_id ON loyalty_points(customer_id);

ALTER TABLE loyalty_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their loyalty points"
  ON loyalty_points FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY "Customers can update their loyalty points"
  ON loyalty_points FOR UPDATE
  USING (auth.uid() = customer_id);

CREATE POLICY "Customers can insert their loyalty ledger"
  ON loyalty_points FOR INSERT
  WITH CHECK (auth.uid() = customer_id);

-- 6. Shop Follows Table (Customer -> Local Vendor)
CREATE TABLE IF NOT EXISTS shop_follows (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id   UUID        NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  customer_id UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(vendor_id, customer_id)
);

CREATE INDEX IF NOT EXISTS idx_shop_follows_vendor ON shop_follows(vendor_id);
CREATE INDEX IF NOT EXISTS idx_shop_follows_customer ON shop_follows(customer_id);

ALTER TABLE shop_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can see their follows"
  ON shop_follows FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY "Customers can follow shops"
  ON shop_follows FOR INSERT
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Customers can unfollow shops"
  ON shop_follows FOR DELETE
  USING (auth.uid() = customer_id);

-- 7. Listing Reports Table (Trust & Safety)
CREATE TABLE IF NOT EXISTS listing_reports (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID        NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  reporter_id UUID        REFERENCES profiles(id) ON DELETE SET NULL,
  reason      TEXT        NOT NULL,
  details     TEXT,
  status      TEXT        DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_product_id ON listing_reports(product_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON listing_reports(status);

ALTER TABLE listing_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can submit listing reports"
  ON listing_reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Reporters can view their submitted reports"
  ON listing_reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- 8. Customer Browsing History (Smart Recommendations Log)
CREATE TABLE IF NOT EXISTS customer_browsing_history (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id  UUID        NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  viewed_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(customer_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_browsing_customer ON customer_browsing_history(customer_id);
CREATE INDEX IF NOT EXISTS idx_browsing_product ON customer_browsing_history(product_id);

ALTER TABLE customer_browsing_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their browsing history"
  ON customer_browsing_history FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY "Customers can record their browsing history"
  ON customer_browsing_history FOR ALL
  USING (auth.uid() = customer_id);
