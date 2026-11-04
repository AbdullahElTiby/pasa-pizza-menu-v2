-- High-confidence matches recovered by visually reviewing the unassigned files.
-- Deliberately excludes ambiguous photos so an item never receives a misleading image.
UPDATE menu_items
SET image_url = CASE id
  WHEN 'a9ec6465-6e45-4c45-85a7-b3ace4cf3af4' THEN 'https://pasapizzeria.com/0fd1f66cridb_1764615404134.png'
  WHEN 'ce85edc2-649c-4a2c-8d03-7791d46c43b5' THEN 'https://pasapizzeria.com/er0vl1bbmxs_1764611384903.jpg'
  WHEN '61a85500-03a6-45b5-8c26-e81885b37626' THEN 'https://pasapizzeria.com/d2d274sod1g_1764671384269.jpg'
  WHEN 'edaef547-79bc-4dfa-a8ef-3055ed73460a' THEN 'https://pasapizzeria.com/f3i46hnex0c_1764674538242.jpg'
END
WHERE id IN (
  'a9ec6465-6e45-4c45-85a7-b3ace4cf3af4',
  'ce85edc2-649c-4a2c-8d03-7791d46c43b5',
  '61a85500-03a6-45b5-8c26-e81885b37626',
  'edaef547-79bc-4dfa-a8ef-3055ed73460a'
);
