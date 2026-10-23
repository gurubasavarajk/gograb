-- ═══════════════════════════════════════════════════════════════════════════
-- Migration 0004: Seed Data
-- 2 Vendors, 10 Products, 1 Customer
-- ═══════════════════════════════════════════════════════════════════════════
-- NOTE: These are placeholder UUIDs for local dev/testing.
-- Replace with real auth.users IDs after creating accounts via Supabase Auth.
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Seed Profiles ──────────────────────────────────────────────────────────
-- (In real usage these are created by the auth trigger; this is for SQL seed only)

DO $$
DECLARE
  vendor1_profile_id  UUID := '11111111-1111-1111-1111-111111111111';
  vendor2_profile_id  UUID := '22222222-2222-2222-2222-222222222222';
  customer_profile_id UUID := '33333333-3333-3333-3333-333333333333';
  vendor1_id          UUID;
  vendor2_id          UUID;
BEGIN

  -- Profiles (these would normally be created by the trigger)
  INSERT INTO profiles (id, role, full_name, email, phone) VALUES
    (vendor1_profile_id,  'vendor',   'Ravi Electronics Store',  'ravi@elec.com',    '9876543210'),
    (vendor2_profile_id,  'vendor',   'Priya Fashion House',     'priya@fashion.com', '9876543211'),
    (customer_profile_id, 'customer', 'Amit Kumar',              'amit@customer.com', '9876543212')
  ON CONFLICT DO NOTHING;

  -- Vendors
  INSERT INTO vendors (profile_id, vendor_id, business_name, owner_name, address, is_verified) VALUES
    (vendor1_profile_id, 'VND-RV1234', 'Ravi Electronics', 'Ravi Shankar', '42 MG Road, Bengaluru, Karnataka 560001', true),
    (vendor2_profile_id, 'VND-PF5678', 'Priya Fashion', 'Priya Menon', '18 Anna Nagar, Chennai, Tamil Nadu 600040', true)
  ON CONFLICT DO NOTHING;

  SELECT id INTO vendor1_id FROM vendors WHERE vendor_id = 'VND-RV1234';
  SELECT id INTO vendor2_id FROM vendors WHERE vendor_id = 'VND-PF5678';

  -- Products (5 per vendor)
  INSERT INTO products (vendor_id, name, description, price, stock, category, is_active) VALUES
    -- Ravi Electronics
    (vendor1_id, 'Wireless Bluetooth Earbuds Pro', 'Premium noise-cancelling earbuds with 30hr battery life, IPX5 water resistance, and fast charging case.', 1999, 50, 'Electronics', true),
    (vendor1_id, 'Smart LED Desk Lamp', 'Touch-control desk lamp with adjustable color temperature (2700K–6500K), USB-C charging port, and auto-dimming.', 849, 30, 'Electronics', true),
    (vendor1_id, 'Mechanical Keyboard Compact 75%', 'Backlit mechanical keyboard with tactile blue switches, aluminum frame, and USB-C detachable cable.', 3499, 20, 'Electronics', true),
    (vendor1_id, 'USB-C Hub 7-in-1', 'Multiport hub with 4K HDMI, 3×USB-A, SD/MicroSD, and 100W PD charging pass-through.', 1299, 45, 'Electronics', true),
    (vendor1_id, 'Portable Power Bank 20000mAh', 'Fast-charge 20W power bank with dual USB-A + USB-C output, LED display, and airline-safe capacity.', 1599, 60, 'Electronics', true),

    -- Priya Fashion
    (vendor2_id, 'Cotton Kurta Set (Floral)', 'Comfortable pure cotton kurta with palazzo pants. Available in M/L/XL/XXL. Machine washable.', 699, 100, 'Fashion', true),
    (vendor2_id, 'Handloom Silk Dupatta', 'Authentic handloom Kanjivaram silk dupatta with zari border. 2.5m length.', 1299, 35, 'Fashion', true),
    (vendor2_id, 'Leather Handbag (Tan)', 'Genuine leather tote bag with zip closure, 3 internal pockets, and adjustable shoulder strap.', 2199, 25, 'Fashion', true),
    (vendor2_id, 'Men''s Formal Shirt (White)', '100% Egyptian cotton formal shirt, slim fit, double-button cuffs. Available S to XXL.', 899, 80, 'Fashion', true),
    (vendor2_id, 'Ethnic Embroidered Clutch', 'Hand-embroidered evening clutch with magnetic snap closure. Perfect for weddings.', 549, 40, 'Fashion', true)
  ON CONFLICT DO NOTHING;

END $$;
