-- Move all image URLs from Supabase storage to Surge static hosting
-- This eliminates all Supabase Cached Egress bandwidth usage for images

-- Update all image_url values: replace the full Supabase storage prefix
-- with the Surge domain static path
UPDATE menu_items
SET image_url = CONCAT(
  'https://pasapizzeria.com/images/',
  SPLIT_PART(image_url, '/menu/', 2)
)
WHERE image_url LIKE '%lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/%';
