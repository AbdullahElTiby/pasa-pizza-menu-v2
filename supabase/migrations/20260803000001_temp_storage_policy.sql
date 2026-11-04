-- Temporarily allow anon uploads to menu-images bucket for migration
-- We'll restore the authenticated-only policy after uploading

-- Drop the existing authenticated-only upload policy
DROP POLICY IF EXISTS "Allow authenticated uploads on menu-images" ON storage.objects;

-- Create a temporary policy allowing anyone to upload
CREATE POLICY "Allow anon uploads on menu-images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'menu-images');

-- Also allow anon update (for upsert)
DROP POLICY IF EXISTS "Allow anon update on menu-images" ON storage.objects;
CREATE POLICY "Allow anon update on menu-images"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'menu-images');

-- Increase file size limit to 50MB temporarily for the oversized images
UPDATE storage.buckets SET file_size_limit = 52428800 WHERE id = 'menu-images';
