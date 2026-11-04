-- TEMPORARY: allow anon uploads to menu-images bucket to restore real photos.
-- Reverted by 20260803000006_restore_policy_and_fix_urls.sql after uploads.

DROP POLICY IF EXISTS "Allow authenticated uploads on menu-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon uploads on menu-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon update on menu-images" ON storage.objects;

CREATE POLICY "Allow anon uploads on menu-images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'menu-images');

CREATE POLICY "Allow anon update on menu-images"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'menu-images');

UPDATE storage.buckets SET file_size_limit = 52428800 WHERE id = 'menu-images';
