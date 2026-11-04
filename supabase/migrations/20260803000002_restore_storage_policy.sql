-- Restore secure storage policies after migration is complete
-- Remove temporary anon upload/update policies
DROP POLICY IF EXISTS "Allow anon uploads on menu-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon update on menu-images" ON storage.objects;

-- Restore authenticated-only upload policy
CREATE POLICY "Allow authenticated uploads on menu-images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'menu-images' AND auth.role() = 'authenticated');

-- Restore file size limit to 5MB
UPDATE storage.buckets SET file_size_limit = 5242880 WHERE id = 'menu-images';
