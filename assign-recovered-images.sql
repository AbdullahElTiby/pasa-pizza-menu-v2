-- Assign recovered photos to menu items that had none.
-- Source: orphaned files in the old Supabase bucket (adlkrhskhpvbpgptdcmd/menu_images),
-- converted to WebP and committed to public/menu-images/.
-- Run in the Supabase SQL editor, then redeploy so Surge serves the new files.

-- Soft drink cans (Sarıyer kola / portakal / gazoz)
UPDATE menu_items
SET image_url = 'https://pasapizzeria.com/a7emm6sqyq5_1764930804320.webp'
WHERE id = '7c75378a-0d13-47eb-8af9-c3168fc4f686';  -- مشروبات غازية

-- Baked minced meat under melted kashkaval in a clay dish
UPDATE menu_items
SET image_url = 'https://pasapizzeria.com/afhrvy8cu3c_1764704608348.webp'
WHERE id = '37742001-947d-410f-9177-a419949b11f3';  -- وجبة لحم بالفطر والقشقوان 200 غ

-- 28cm manakish with cheese, black olives, green pepper and tomato
UPDATE menu_items
SET image_url = 'https://pasapizzeria.com/z4t2gh2uw9_1764617324249.webp'
WHERE id = '481592a2-7069-45de-8e07-248ff63c9eea';  -- منقوشة زيتون 28 سم

-- Verify
SELECT id, name, name_ar, image_url
FROM menu_items
WHERE id IN ('7c75378a-0d13-47eb-8af9-c3168fc4f686',
             '37742001-947d-410f-9177-a419949b11f3',
             '481592a2-7069-45de-8e07-248ff63c9eea');
