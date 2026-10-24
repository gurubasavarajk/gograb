-- ==============================================================================
-- Migration: 0006_storefront_and_inventory.sql
-- Description: Adds Public Storefront profile, Delivery & Pickup configuration,
--              Product Variants, Inventory Logs, and Customer Inquiries with RLS.
-- STRICT RULE: Structure only, ZERO seed or placeholder rows.
-- ==============================================================================

-- 1. Extend vendors table for public storefront identity & fulfillment settings
ALTER TABLE public.vendors
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS banner_url TEXT,
  ADD COLUMN IF NOT EXISTS logo_url TEXT,
  ADD COLUMN IF NOT EXISTS about TEXT,
  ADD COLUMN IF NOT EXISTS category_tags TEXT[] DEFAULT '{}'::TEXT[],
  ADD COLUMN IF NOT EXISTS opening_hours JSONB DEFAULT '{"monday":{"open":"09:00","close":"20:00","closed":false},"tuesday":{"open":"09:00","close":"20:00","closed":false},"wednesday":{"open":"09:00","close":"20:00","closed":false},"thursday":{"open":"09:00","close":"20:00","closed":false},"friday":{"open":"09:00","close":"20:00","closed":false},"saturday":{"open":"09:00","close":"21:00","closed":false},"sunday":{"open":"10:00","close":"18:00","closed":false}}'::JSONB,
  ADD COLUMN IF NOT EXISTS contact_whatsapp TEXT,
  ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{"instagram":"","facebook":"","website":""}'::JSONB,
  ADD COLUMN IF NOT EXISTS offers_delivery BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS delivery_radius_km NUMERIC DEFAULT 10,
  ADD COLUMN IF NOT EXISTS min_delivery_order NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC DEFAULT 49,
  ADD COLUMN IF NOT EXISTS delivery_time_est TEXT DEFAULT '45-60 mins',
  ADD COLUMN IF NOT EXISTS offers_pickup BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS pickup_prep_time TEXT DEFAULT 'Ready in 30 mins';

CREATE INDEX IF NOT EXISTS idx_vendors_slug ON public.vendors(slug);

-- 2. Extend products table for variants & low-stock alerts
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INT DEFAULT 5;

-- 3. Extend orders table for fulfillment type & delivery slots
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS fulfillment_type TEXT DEFAULT 'delivery' CHECK (fulfillment_type IN ('delivery', 'pickup')),
  ADD COLUMN IF NOT EXISTS delivery_slot TEXT,
  ADD COLUMN IF NOT EXISTS gift_message TEXT;

-- 4. Create inventory_logs table for complete inventory audit trail
CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE,
  change_amount INT NOT NULL,
  previous_stock INT,
  new_stock INT,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "inventory_logs_vendor_select" ON public.inventory_logs
  FOR SELECT USING (
    auth.uid() IN (SELECT profile_id FROM public.vendors WHERE id = inventory_logs.vendor_id)
  );

CREATE POLICY "inventory_logs_vendor_insert" ON public.inventory_logs
  FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT profile_id FROM public.vendors WHERE id = inventory_logs.vendor_id)
  );

CREATE INDEX IF NOT EXISTS idx_inventory_logs_vendor ON public.inventory_logs(vendor_id);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_product ON public.inventory_logs(product_id);

-- 5. Create inquiries table for customer-seller messaging
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "inquiries_vendor_select" ON public.inquiries
  FOR SELECT USING (
    auth.uid() IN (SELECT profile_id FROM public.vendors WHERE id = inquiries.vendor_id)
  );

CREATE POLICY "inquiries_vendor_update" ON public.inquiries
  FOR UPDATE USING (
    auth.uid() IN (SELECT profile_id FROM public.vendors WHERE id = inquiries.vendor_id)
  );

CREATE POLICY "inquiries_customer_insert" ON public.inquiries
  FOR INSERT WITH CHECK (true);

CREATE POLICY "inquiries_customer_select" ON public.inquiries
  FOR SELECT USING (
    auth.uid() = customer_id
  );

CREATE INDEX IF NOT EXISTS idx_inquiries_vendor ON public.inquiries(vendor_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_customer ON public.inquiries(customer_id);
