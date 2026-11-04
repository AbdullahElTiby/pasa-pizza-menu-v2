-- Fix all image URLs: change path from /recovered/ to /menu/
-- Also fix extension mismatches (some were .jpg/.webp but uploaded as .png)

UPDATE menu_items 
SET image_url = REPLACE(
  REPLACE(
    REPLACE(image_url, '/recovered/', '/menu/'),
    '.jpg', '.png'
  ),
  '.webp', '.png'
)
WHERE image_url IS NOT NULL 
  AND image_url != ''
  AND image_url LIKE '%lendulfwwipyybcfrkrz%';

-- Also fix the one item that still has the old image filename
-- 7dnj775eqxo_1765441156755.png doesn't exist in storage, clear it
UPDATE menu_items 
SET image_url = NULL
WHERE image_url LIKE '%7dnj775eqxo_1765441156755%';

-- Clear URLs for images that couldn't be recovered (1073 byte error files)
-- m57mf4l85tf (Fried Kibbeh) and byb6l640gr5 (Ayran) were not recovered
UPDATE menu_items 
SET image_url = NULL
WHERE image_url LIKE '%m57mf4l85tf%' 
   OR image_url LIKE '%byb6l640gr5%';
