-- Remove AI/stock images that were never the restaurant's own photos.
-- Both files are the only two in public/menu-images/ that do not follow the
-- <token>_<timestamp> upload convention, and neither exists in the original
-- Supabase bucket backup. The image files have been deleted from the repo.
-- Run in the Supabase SQL editor, then redeploy.

UPDATE menu_items
SET image_url = NULL
WHERE id = '50ee5fa7-2c92-4197-8c67-1c899f06498e';  -- بيتزا المكسيكانو / Mexicano Pizza (was 65539288.webp)

UPDATE menu_items
SET image_url = NULL
WHERE id = '4e376f3d-8ef5-46b0-bb3f-bc3cefadea30';  -- بيتزا دجاج ايطالية / Italian Chicken Pizza (was 68709116.webp)

-- Verify: should return two rows with image_url = NULL
SELECT id, name, name_ar, image_url
FROM menu_items
WHERE id IN ('50ee5fa7-2c92-4197-8c67-1c899f06498e',
             '4e376f3d-8ef5-46b0-bb3f-bc3cefadea30');
