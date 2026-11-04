-- Make the menu-images bucket public so images can be accessed via public URLs
UPDATE storage.buckets SET public = true WHERE id = 'menu-images';

-- Also ensure there's a SELECT policy for public reads
DROP POLICY IF EXISTS "Allow public read access on menu-images" ON storage.objects;
CREATE POLICY "Allow public read access on menu-images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'menu-images');
