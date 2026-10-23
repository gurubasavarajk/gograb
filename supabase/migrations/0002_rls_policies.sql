-- ═══════════════════════════════════════════════════════════════════════════
-- Migration 0002: Row Level Security Policies
-- DENY-by-default: explicit ENABLE + policies required for any access
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Helper: current user's role ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION auth_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- ── Helper: current user's vendor record id ─────────────────────────────────
CREATE OR REPLACE FUNCTION auth_vendor_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT id FROM public.vendors WHERE profile_id = auth.uid();
$$;

-- ═══════════════════════════════════════════════════════════════════════════
-- PROFILES
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "profiles: own select"
  ON profiles FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile (but NOT the role column)
CREATE POLICY "profiles: own update"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT role FROM profiles WHERE id = auth.uid())  -- role immutable
  );

-- Public: anyone can read vendor names (for product pages)
CREATE POLICY "profiles: vendor name public"
  ON profiles FOR SELECT
  USING (role = 'vendor');

-- ═══════════════════════════════════════════════════════════════════════════
-- VENDORS
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;

-- Vendors can read and update their own record
CREATE POLICY "vendors: own select"
  ON vendors FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "vendors: own update"
  ON vendors FOR UPDATE
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Public: customers can read vendor info (business_name, vendor_id)
CREATE POLICY "vendors: public select"
  ON vendors FOR SELECT USING (true);

-- Vendors can insert their own record (created at signup)
CREATE POLICY "vendors: own insert"
  ON vendors FOR INSERT
  WITH CHECK (profile_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- PRODUCTS
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Public: anyone can read active products
CREATE POLICY "products: public select active"
  ON products FOR SELECT USING (is_active = true);

-- Vendors can read all their own products (including inactive)
CREATE POLICY "products: vendor own select"
  ON products FOR SELECT
  USING (vendor_id = auth_vendor_id());

-- Vendors can insert products tied to their vendor_id
CREATE POLICY "products: vendor insert"
  ON products FOR INSERT
  WITH CHECK (vendor_id = auth_vendor_id());

-- Vendors can update only their own products
CREATE POLICY "products: vendor update"
  ON products FOR UPDATE
  USING (vendor_id = auth_vendor_id())
  WITH CHECK (vendor_id = auth_vendor_id());

-- Vendors can delete only their own products
CREATE POLICY "products: vendor delete"
  ON products FOR DELETE
  USING (vendor_id = auth_vendor_id());

-- ═══════════════════════════════════════════════════════════════════════════
-- CART
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE cart ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cart: customer own"
  ON cart FOR ALL
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- WISHLIST
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "wishlist: customer own"
  ON wishlist FOR ALL
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- ADDRESSES
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "addresses: customer own"
  ON addresses FOR ALL
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- ORDERS
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Customers can read their own orders
CREATE POLICY "orders: customer own select"
  ON orders FOR SELECT USING (customer_id = auth.uid());

-- Customers can insert orders for themselves
CREATE POLICY "orders: customer insert"
  ON orders FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Vendors can read orders tied to their vendor_id
CREATE POLICY "orders: vendor own select"
  ON orders FOR SELECT
  USING (vendor_id = auth_vendor_id());

-- Vendors can update status of their own orders only
CREATE POLICY "orders: vendor status update"
  ON orders FOR UPDATE
  USING (vendor_id = auth_vendor_id())
  WITH CHECK (vendor_id = auth_vendor_id());

-- ═══════════════════════════════════════════════════════════════════════════
-- ORDER_ITEMS
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Customers can read items of their own orders
CREATE POLICY "order_items: customer select"
  ON order_items FOR SELECT
  USING (
    order_id IN (SELECT id FROM orders WHERE customer_id = auth.uid())
  );

-- Customers can insert order items for their own orders
CREATE POLICY "order_items: customer insert"
  ON order_items FOR INSERT
  WITH CHECK (
    order_id IN (SELECT id FROM orders WHERE customer_id = auth.uid())
  );

-- Vendors can read items of their own orders
CREATE POLICY "order_items: vendor select"
  ON order_items FOR SELECT
  USING (
    order_id IN (SELECT id FROM orders WHERE vendor_id = auth_vendor_id())
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- PAYMENTS
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Customers can read payment status of their own orders
CREATE POLICY "payments: customer select"
  ON payments FOR SELECT
  USING (
    order_id IN (SELECT id FROM orders WHERE customer_id = auth.uid())
  );

-- Vendors can read payment status of their vendor's orders
CREATE POLICY "payments: vendor select"
  ON payments FOR SELECT
  USING (
    order_id IN (SELECT id FROM orders WHERE vendor_id = auth_vendor_id())
  );

-- Payments are written exclusively by Edge Functions (service_role)
-- No INSERT/UPDATE policy for authenticated users.

-- ═══════════════════════════════════════════════════════════════════════════
-- REVIEWS
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public: anyone can read reviews
CREATE POLICY "reviews: public select"
  ON reviews FOR SELECT USING (true);

-- Customers can insert their own reviews
CREATE POLICY "reviews: customer insert"
  ON reviews FOR INSERT
  WITH CHECK (customer_id = auth.uid());

-- Customers can update their own reviews
CREATE POLICY "reviews: customer update"
  ON reviews FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- Customers can delete their own reviews
CREATE POLICY "reviews: customer delete"
  ON reviews FOR DELETE
  USING (customer_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- AUDIT_LOGS — no user access; written by Edge Functions only
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- No policies = no user access (service_role bypasses RLS)
