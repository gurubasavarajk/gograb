-- ==============================================================================
-- Migration 0009: Product Storage Bucket & Policies
-- Description: Ensures product-images bucket is configured with public read,
--              5MB file size limit, WebP/JPEG/PNG whitelist, and strict folder isolation.
-- Path Format: {vendor_user_id}/{product_id}/{uuid}.webp
-- ==============================================================================

-- 1. Ensure bucket exists with public read and 5MB limit
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 2. Storage RLS Policies for product-images bucket
-- Anyone can view product images
DROP POLICY IF EXISTS "product-images: public read access" ON storage.objects;
CREATE POLICY "product-images: public read access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Vendor can upload only to their own folder: {vendor_user_id}/... or {vendor_id}/...
DROP POLICY IF EXISTS "product-images: vendor upload folder" ON storage.objects;
CREATE POLICY "product-images: vendor upload folder"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND auth.uid() IS NOT NULL
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR
      (storage.foldername(name))[1] = (SELECT vendor_id FROM public.vendors WHERE profile_id = auth.uid())
      OR
      (storage.foldername(name))[1] = (SELECT id::text FROM public.vendors WHERE profile_id = auth.uid())
    )
  );

-- Vendor can update only images in their own folder
DROP POLICY IF EXISTS "product-images: vendor update folder" ON storage.objects;
CREATE POLICY "product-images: vendor update folder"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images'
    AND auth.uid() IS NOT NULL
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR
      (storage.foldername(name))[1] = (SELECT vendor_id FROM public.vendors WHERE profile_id = auth.uid())
      OR
      (storage.foldername(name))[1] = (SELECT id::text FROM public.vendors WHERE profile_id = auth.uid())
    )
  );

-- Vendor can delete only images in their own folder
DROP POLICY IF EXISTS "product-images: vendor delete folder" ON storage.objects;
CREATE POLICY "product-images: vendor delete folder"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND auth.uid() IS NOT NULL
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR
      (storage.foldername(name))[1] = (SELECT vendor_id FROM public.vendors WHERE profile_id = auth.uid())
      OR
      (storage.foldername(name))[1] = (SELECT id::text FROM public.vendors WHERE profile_id = auth.uid())
    )
  );
