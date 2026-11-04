-- Assign remaining original restaurant photos (recovered from the owner's
-- storage backup) to menu items that lost ambiguous images in 20260902000000.
-- Each photo was visually verified to match its item and is used exactly once.
-- Files are served from Surge as /menu-images/<file>; the frontend rewrites
-- pasapizzeria.com/<file> URLs accordingly (services/dataService.ts).
UPDATE menu_items
SET image_url = CASE id
  -- Cheese-only pizza with braided cheese-stuffed crust
  WHEN 'eae6a393-9f6b-4866-8404-79e165635a08' THEN 'https://pasapizzeria.com/9frv7nth6d_1764665050473.webp'
  -- Sujuk pizza with braided cheese-stuffed crust
  WHEN '5a5ade99-38e4-4460-9df3-2eead23d933d' THEN 'https://pasapizzeria.com/p30i3guxvsk_1764671915023.webp'
  -- Vegetable pizza (mushroom, olives, tomato, pepper) with braided cheese-stuffed crust
  WHEN 'cf91e2e9-1efe-41f9-9638-511f9bbb1ddf' THEN 'https://pasapizzeria.com/cwugwr8fdne_1764615543891.webp'
  -- Mixed-meat pizza (pepperoni, sujuk, mortadella), regular thin crust
  WHEN 'a5c07a5b-e2de-44e4-9058-063bdd38eddd' THEN 'https://pasapizzeria.com/xmv7dbqdbdh_1764679203305.webp'
  -- Manakish platter with muhammara (red pepper paste) and zaatar wedges
  WHEN 'fbdbd5e7-3f1c-4700-b748-56c1b9859c49' THEN 'https://pasapizzeria.com/0efugs6ncjdt_1764683037425.webp'
END
WHERE id IN (
  'eae6a393-9f6b-4866-8404-79e165635a08',
  '5a5ade99-38e4-4460-9df3-2eead23d933d',
  'cf91e2e9-1efe-41f9-9638-511f9bbb1ddf',
  'a5c07a5b-e2de-44e4-9058-063bdd38eddd',
  'fbdbd5e7-3f1c-4700-b748-56c1b9859c49'
)
  AND image_url IS NULL;
