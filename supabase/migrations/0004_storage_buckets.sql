-- ============================================================================
-- COREF Digital Commerce Platform — Migration 0004: Storage Buckets
-- Public read for catalogue imagery; admin-only write/update/delete.
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('products', 'products', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('categories', 'categories', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('branding', 'branding', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
ON CONFLICT (id) DO NOTHING;

-- Public read access for storefront media buckets
CREATE POLICY storage_public_read_catalogue
ON storage.objects FOR SELECT
USING (bucket_id IN ('products', 'categories', 'branding'));

-- Admin-only uploads
CREATE POLICY storage_admin_insert_catalogue
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id IN ('products', 'categories', 'branding')
  AND public.is_admin()
);

CREATE POLICY storage_admin_update_catalogue
ON storage.objects FOR UPDATE
USING (
  bucket_id IN ('products', 'categories', 'branding')
  AND public.is_admin()
);

CREATE POLICY storage_admin_delete_catalogue
ON storage.objects FOR DELETE
USING (
  bucket_id IN ('products', 'categories', 'branding')
  AND public.is_admin()
);
