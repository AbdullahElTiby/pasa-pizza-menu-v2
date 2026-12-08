-- Restore secure storage policy after real-photo upload, and fix image URLs.
DROP POLICY IF EXISTS "Allow anon uploads on menu-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon update on menu-images" ON storage.objects;

CREATE POLICY "Allow authenticated uploads on menu-images"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'menu-images' AND auth.role() = 'authenticated');

UPDATE storage.buckets SET file_size_limit = 5242880 WHERE id = 'menu-images';

UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/5v0p086wl2w_1764679525021.jpg' WHERE id = 'b452561c-7c3d-432d-9413-27a4fb08559c';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/20gbilf8p5c_1764704357845.webp' WHERE id = '6a10a5fe-f642-440e-956d-6caebcc86ced';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/f9yju7vk9f7_1764676632226.jpg' WHERE id = 'f821b9b9-e654-418a-a100-4867841555a2';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/9a3s4l2nn3v_1764704632661.jpg' WHERE id = '5c6a33ba-87a9-4864-b3fb-c0060a1e7243';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/v1n13dl56sd_1764704233127.webp' WHERE id = 'da549007-9fa5-4bfe-88c1-321cabbe2e70';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/g6lhpnimvkw_1764935417816.jpg' WHERE id = 'b6adb296-d860-498b-b445-3bae25856621';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/7dnj775eqxo_1765441156755.png' WHERE id = 'e57949f9-a45a-4c5b-8e79-6cc26375e600';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/m57mf4l85tf_1764705139959.jpg' WHERE id = '194eeaec-be25-4011-9a24-9b0c1decabb2';
UPDATE menu_items SET image_url = 'https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/byb6l640gr5_1764930754597.png' WHERE id = 'cb2845b9-4b96-4252-b1cb-5bf9978f9225';
