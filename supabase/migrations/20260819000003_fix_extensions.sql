-- Fix all image URL extensions: all uploaded files are .png regardless of original format
UPDATE menu_items
SET image_url = REGEXP_REPLACE(image_url, '\.(jpg|jpeg|webp)$', '.png')
WHERE image_url LIKE '%pasapizzeria.com/%'
  AND image_url ~ '\.(jpg|jpeg|webp)$';

-- Clear URLs for files that don't exist on Surge (were 1KB corrupted cache files)
-- These filenames have no valid file uploaded
UPDATE menu_items
SET image_url = NULL
WHERE image_url IN (
  'https://pasapizzeria.com/7dnj775eqxo_1765441156755.png',  -- Vegetable Pizza - never recovered
  'https://pasapizzeria.com/m57mf4l85tf_1764705139959.png',  -- Fried Kibbeh - not recovered
  'https://pasapizzeria.com/byb6l640gr5_1764930754597.png',  -- Ayran - not recovered
  'https://pasapizzeria.com/g75aclu43i5_1764682183793.png',  -- Potato Plate - 1KB file
  'https://pasapizzeria.com/gm1w7uzkxu7_1764667973760.png',  -- Italian Margherita - 1KB file
  'https://pasapizzeria.com/22xfcgnkfdk_1764667205465.png',  -- Pepperoni Pizza - 1KB file
  'https://pasapizzeria.com/86xxwokdiei_1764665919820.png',  -- Veg & Mushroom - 1KB file
  'https://pasapizzeria.com/9kjhfz23di5_1764673022363.png',  -- Italian Veg Pizza - 1KB file
  'https://pasapizzeria.com/agg0m6dkjcp_1764694185397.png',  -- Stuffed Crust V&M - 1KB file
  'https://pasapizzeria.com/20gbilf8p5c_1764704357845.png'   -- Mega Kova - 1KB file
);
