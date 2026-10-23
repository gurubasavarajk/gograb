-- ═══════════════════════════════════════════════════════════════════════════
-- Migration 0001: Initial Schema
-- GoGrab Multi-Vendor Platform
-- Run via: supabase db push
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Extensions ─────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Enums ───────────────────────────────────────────────────────────────────
CREATE TYPE user_role       AS ENUM ('customer', 'vendor');
CREATE TYPE order_status    AS ENUM ('pending','confirmed','processing','shipped','delivered','cancelled','refunded');
CREATE TYPE payment_status  AS ENUM ('pending','paid','failed','refunded');

-- ═══════════════════════════════════════════════════════════════════════════
-- PROFILES — extends auth.users
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        user_role   NOT NULL,
  full_name   TEXT        NOT NULL,
  email       TEXT        NOT NULL,
  phone       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- Trigger: auto-create profile on auth.users insert
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, email, phone)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'customer'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
-- VENDORS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE vendors (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id     UUID        NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  vendor_id      TEXT        NOT NULL UNIQUE,  -- e.g. VND-ABC123
  business_name  TEXT        NOT NULL,
  owner_name     TEXT        NOT NULL,
  address        TEXT        NOT NULL,
  is_verified    BOOLEAN     DEFAULT false,
  earnings       NUMERIC(12,2) DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_vendors_profile_id ON vendors(profile_id);
CREATE INDEX idx_vendors_vendor_id  ON vendors(vendor_id);

CREATE TRIGGER vendors_updated_at BEFORE UPDATE ON vendors
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
-- PRODUCTS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE products (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id    UUID         NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  name         TEXT         NOT NULL,
  description  TEXT,
  price        NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock        INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
  category     TEXT          NOT NULL,
  images       TEXT[]        DEFAULT '{}',
  is_active    BOOLEAN       DEFAULT true,
  created_at   TIMESTAMPTZ   DEFAULT now(),
  updated_at   TIMESTAMPTZ   DEFAULT now()
);

CREATE INDEX idx_products_vendor_id  ON products(vendor_id);
CREATE INDEX idx_products_category   ON products(category);
CREATE INDEX idx_products_is_active  ON products(is_active);

CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
-- CART
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE cart (
  id           UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id  UUID      NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id   UUID      NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity     INTEGER   NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE (customer_id, product_id)
);

CREATE INDEX idx_cart_customer_id ON cart(customer_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- WISHLIST
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE wishlist (
  id           UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id  UUID      NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id   UUID      NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE (customer_id, product_id)
);

CREATE INDEX idx_wishlist_customer_id ON wishlist(customer_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- ADDRESSES
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE addresses (
  id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id  UUID    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label        TEXT    NOT NULL,  -- e.g. "Home", "Office"
  line1        TEXT    NOT NULL,
  line2        TEXT,
  city         TEXT    NOT NULL,
  state        TEXT    NOT NULL,
  pincode      CHAR(6) NOT NULL,
  is_default   BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_addresses_customer_id ON addresses(customer_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- ORDERS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE orders (
  id                  UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID          NOT NULL REFERENCES profiles(id),
  vendor_id           UUID          NOT NULL REFERENCES vendors(id),
  status              order_status  NOT NULL DEFAULT 'pending',
  total_amount        NUMERIC(12,2) NOT NULL,
  delivery_address_id UUID          REFERENCES addresses(id),
  payment_method      TEXT,         -- upi, card, netbanking, cod, wallet, emi
  cod_eligible        BOOLEAN       DEFAULT false,
  notes               TEXT,
  created_at          TIMESTAMPTZ   DEFAULT now(),
  updated_at          TIMESTAMPTZ   DEFAULT now()
);

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_vendor_id   ON orders(vendor_id);
CREATE INDEX idx_orders_status      ON orders(status);

CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
-- ORDER_ITEMS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE order_items (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID          NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  UUID          NOT NULL REFERENCES products(id),
  quantity    INTEGER       NOT NULL CHECK (quantity >= 1),
  unit_price  NUMERIC(10,2) NOT NULL,  -- snapshot of price at time of purchase
  created_at  TIMESTAMPTZ   DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- PAYMENTS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE payments (
  id                 UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id           UUID           NOT NULL UNIQUE REFERENCES orders(id),
  cashfree_order_id  TEXT           UNIQUE,
  cashfree_payment_id TEXT,
  status             payment_status NOT NULL DEFAULT 'pending',
  amount             NUMERIC(12,2)  NOT NULL,
  method             TEXT,
  idempotency_key    TEXT           NOT NULL UNIQUE DEFAULT gen_random_uuid()::TEXT,
  verified_at        TIMESTAMPTZ,
  created_at         TIMESTAMPTZ    DEFAULT now(),
  updated_at         TIMESTAMPTZ    DEFAULT now()
  -- NOTE: We never store card numbers, UPI IDs, CVVs, or any PCI-scope data
);

CREATE INDEX idx_payments_order_id          ON payments(order_id);
CREATE INDEX idx_payments_cashfree_order_id ON payments(cashfree_order_id);

CREATE TRIGGER payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
-- REVIEWS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE reviews (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID    NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_id UUID    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body        TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE (product_id, customer_id)  -- one review per customer per product
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- AUDIT_LOGS
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE audit_logs (
  id            UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id      UUID    REFERENCES profiles(id) ON DELETE SET NULL,
  action        TEXT    NOT NULL,  -- e.g. 'LOGIN', 'PAYMENT_SUCCESS', 'PRODUCT_DELETE'
  resource_type TEXT,              -- e.g. 'order', 'product'
  resource_id   UUID,
  metadata      JSONB   DEFAULT '{}',  -- sanitized: no passwords, card data, etc.
  ip_address    INET,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_audit_logs_actor_id   ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_action     ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ═══════════════════════════════════════════════════════════════════════════
-- Storage buckets
-- ═══════════════════════════════════════════════════════════════════════════
-- Run these in the Supabase Dashboard → Storage OR via supabase-js admin:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);
