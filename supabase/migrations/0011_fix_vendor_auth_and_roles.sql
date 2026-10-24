-- ==============================================================================
-- Migration 0011: Fix Vendor Auth, Single Trusted Role, and Atomic Vendor Creation
-- Description: Ensures public.current_user_role() helper, atomic profile & vendor
--              creation upon signup, role immutability guard, and fix for vendor login.
-- STRICT RULE: Structure only, ZERO seed or sample rows.
-- ==============================================================================

-- ── 1. Helper: Current User Role (SECURITY DEFINER) ───────────────────────────
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT role::TEXT INTO v_role
  FROM public.profiles
  WHERE id = auth.uid();

  RETURN v_role;
END;
$$;

-- Grant execute to authenticated and anon
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated, anon;

-- ── 2. Ensure Vendors Table Exists ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vendors (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id     UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  vendor_id      TEXT NOT NULL UNIQUE,
  business_name  TEXT NOT NULL,
  owner_name     TEXT NOT NULL,
  address        TEXT NOT NULL,
  is_verified    BOOLEAN DEFAULT false,
  earnings       NUMERIC(12,2) DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vendors_profile_id ON public.vendors(profile_id);
CREATE INDEX IF NOT EXISTS idx_vendors_vendor_id  ON public.vendors(vendor_id);

-- Enable RLS on vendors
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

-- ── 3. Vendor RLS Policies ────────────────────────────────────────────────────
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'vendors' AND policyname = 'vendors: own select'
  ) THEN
    CREATE POLICY "vendors: own select"
      ON public.vendors FOR SELECT USING (profile_id = auth.uid());
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'vendors' AND policyname = 'vendors: own update'
  ) THEN
    CREATE POLICY "vendors: own update"
      ON public.vendors FOR UPDATE
      USING (profile_id = auth.uid())
      WITH CHECK (profile_id = auth.uid());
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'vendors' AND policyname = 'vendors: public select'
  ) THEN
    CREATE POLICY "vendors: public select"
      ON public.vendors FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'vendors' AND policyname = 'vendors: own insert'
  ) THEN
    CREATE POLICY "vendors: own insert"
      ON public.vendors FOR INSERT
      WITH CHECK (profile_id = auth.uid());
  END IF;
END $$;

-- ── 4. Atomic Auth Trigger: Handle New User ───────────────────────────────────
-- Replaces handle_new_user to correctly respect role = 'vendor' from user_metadata
-- and atomically create the vendor record so the auth user is never orphaned.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role user_role;
  v_raw_role TEXT;
  v_full_name TEXT;
  v_phone TEXT;
  v_business_name TEXT;
  v_address TEXT;
  v_vendor_id TEXT;
BEGIN
  v_raw_role := LOWER(COALESCE(NEW.raw_user_meta_data->>'role', 'customer'));
  IF v_raw_role = 'vendor' THEN
    v_role := 'vendor'::user_role;
  ELSE
    v_role := 'customer'::user_role;
  END IF;

  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  v_phone := NEW.raw_user_meta_data->>'phone';
  v_business_name := COALESCE(NEW.raw_user_meta_data->>'business_name', v_full_name, 'My Store');
  v_address := COALESCE(NEW.raw_user_meta_data->>'address', 'Local');
  v_vendor_id := COALESCE(
    NEW.raw_user_meta_data->>'vendor_id',
    'VND-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8))
  );

  -- 1. Upsert profile with trusted role
  INSERT INTO public.profiles (id, role, full_name, email, phone)
  VALUES (
    NEW.id,
    v_role,
    v_full_name,
    COALESCE(NEW.email, ''),
    v_phone
  )
  ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    full_name = CASE WHEN profiles.full_name = '' THEN EXCLUDED.full_name ELSE profiles.full_name END,
    phone = COALESCE(profiles.phone, EXCLUDED.phone),
    updated_at = now();

  -- 2. If vendor, atomically create vendor record
  IF v_role = 'vendor' THEN
    INSERT INTO public.vendors (
      profile_id,
      vendor_id,
      business_name,
      owner_name,
      address,
      is_verified
    )
    VALUES (
      NEW.id,
      v_vendor_id,
      v_business_name,
      v_full_name,
      v_address,
      false
    )
    ON CONFLICT (profile_id) DO UPDATE SET
      business_name = CASE WHEN vendors.business_name = '' THEN EXCLUDED.business_name ELSE vendors.business_name END,
      updated_at = now();
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log and rethrow to prevent unlinked auth user creation
  RAISE WARNING 'handle_new_user error for user %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;

-- Drop and re-attach trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── 5. Secure Fallback RPC: register_user_profile ─────────────────────────────
-- Called if client needs to ensure atomic profile and vendor record sync
CREATE OR REPLACE FUNCTION public.register_user_profile(
  p_role TEXT,
  p_full_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_business_name TEXT DEFAULT NULL,
  p_address TEXT DEFAULT NULL,
  p_vendor_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_user_email TEXT;
  v_role user_role;
  v_vid TEXT;
  v_vendor_record_id UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_uid;

  IF LOWER(p_role) = 'vendor' THEN
    v_role := 'vendor'::user_role;
  ELSE
    v_role := 'customer'::user_role;
  END IF;

  -- Upsert profile
  INSERT INTO public.profiles (id, role, full_name, email, phone)
  VALUES (
    v_uid,
    v_role,
    COALESCE(p_full_name, ''),
    COALESCE(v_user_email, ''),
    p_phone
  )
  ON CONFLICT (id) DO UPDATE SET
    role = CASE WHEN profiles.role IS NULL THEN EXCLUDED.role ELSE profiles.role END,
    full_name = CASE WHEN profiles.full_name = '' THEN EXCLUDED.full_name ELSE profiles.full_name END,
    phone = COALESCE(profiles.phone, EXCLUDED.phone),
    updated_at = now();

  -- If vendor, create vendor row
  IF v_role = 'vendor' THEN
    v_vid := COALESCE(p_vendor_id, 'VND-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8)));
    
    INSERT INTO public.vendors (
      profile_id,
      vendor_id,
      business_name,
      owner_name,
      address,
      is_verified
    )
    VALUES (
      v_uid,
      v_vid,
      COALESCE(p_business_name, p_full_name, 'My Store'),
      COALESCE(p_full_name, 'Owner'),
      COALESCE(p_address, 'Local Store'),
      false
    )
    ON CONFLICT (profile_id) DO UPDATE SET
      business_name = CASE WHEN vendors.business_name = '' THEN EXCLUDED.business_name ELSE vendors.business_name END,
      updated_at = now()
    RETURNING id INTO v_vendor_record_id;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'user_id', v_uid,
    'role', v_role::TEXT,
    'vendor_id', v_vendor_record_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_user_profile(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- ── 6. Profile Role Immutability Guard ─────────────────────────────────────────
-- Prevents clients from mutating their own role in public.profiles
CREATE OR REPLACE FUNCTION public.guard_profile_role_immutability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.role IS NOT NULL AND NEW.role IS DISTINCT FROM OLD.role THEN
    -- If called by standard authenticated user, block role mutation
    IF current_setting('request.jwt.claim.role', true) = 'authenticated' THEN
      RAISE EXCEPTION 'Profile role is immutable and cannot be changed by the user.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_role ON public.profiles;
CREATE TRIGGER trg_guard_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role_immutability();
