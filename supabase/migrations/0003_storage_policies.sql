-- ═══════════════════════════════════════════════════════════════════════════
-- Migration 0003: Storage Bucket Policies
-- product-images bucket: vendors can upload to their folder, public read
-- ═══════════════════════════════════════════════════════════════════════════

-- Create the product-images bucket (idempotent)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,                                             -- public read
  5242880,                                          -- 5 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']   -- type whitelist
)
ON CONFLICT (id) DO NOTHING;

-- ── Storage RLS policies ────────────────────────────────────────────────────

-- Public can read all product images
CREATE POLICY "product-images: public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Vendors can upload images to their own vendor_id folder only
-- Path format: product-images/{vendor_id}/{filename}
CREATE POLICY "product-images: vendor upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = (
      SELECT vendor_id FROM public.vendors WHERE profile_id = auth.uid()
    )
  );

-- Vendors can update images in their own folder
CREATE POLICY "product-images: vendor update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images'
    AND (storage.foldername(name))[1] = (
      SELECT vendor_id FROM public.vendors WHERE profile_id = auth.uid()
    )
  );

-- Vendors can delete images in their own folder
CREATE POLICY "product-images: vendor delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND (storage.foldername(name))[1] = (
      SELECT vendor_id FROM public.vendors WHERE profile_id = auth.uid()
    )
  );
