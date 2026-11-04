-- Assign two menu photos recovered from the restaurant's own Yemeksepeti
-- listing (its official external menu), matched by the listing's Turkish
-- product names to the DB items. Photos show the correct toppings for
-- each item; the listing's reused generic photos were deliberately not used.
UPDATE menu_items
SET image_url = CASE id
  -- "Meksikano Pizza": minced meat, green peppers, jalapeños, red onion
  WHEN '50ee5fa7-2c92-4197-8c67-1c899f06498e' THEN 'https://pasapizzeria.com/65539288.webp'
  -- "İtalyan Tavuklu Pizza": chicken pieces with green peppers
  WHEN '4e376f3d-8ef5-46b0-bb3f-bc3cefadea30' THEN 'https://pasapizzeria.com/68709116.webp'
END
WHERE id IN (
  '50ee5fa7-2c92-4197-8c67-1c899f06498e',
  '4e376f3d-8ef5-46b0-bb3f-bc3cefadea30'
)
  AND image_url IS NULL;
