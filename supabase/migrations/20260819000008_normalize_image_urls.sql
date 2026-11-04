-- Normalize remaining Supabase-storage image URLs back to the static host (pasapizzeria.com)
-- These 3 items had regressed to https://lendulfwwipyybcfrkrz.supabase.co/storage/... URLs.
-- The files exist and are served on the static host (verified 200).

UPDATE menu_items SET image_url = 'https://pasapizzeria.com/g75aclu43i5_1764682183793.png' WHERE id = 'ab6d06b2-9d63-49eb-903c-f14bf1c991c5';
UPDATE menu_items SET image_url = 'https://pasapizzeria.com/qflw6r2f83g_1764672306813.png' WHERE id = 'fd1636a8-de2d-4f77-8391-faf6cd89191e';
UPDATE menu_items SET image_url = 'https://pasapizzeria.com/djml0bhykwn_1764672373474.png' WHERE id = 'bb5ca9f6-c59d-4579-abbf-a7fa149bab6b';
