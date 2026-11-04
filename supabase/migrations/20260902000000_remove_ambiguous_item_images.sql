-- A menu image must represent one specific item. The restored data reused several
-- photos for unrelated dishes, which made the menu show an incorrect product.
-- Keep only one-to-one assignments; editors can add the exact photo for the
-- remaining dishes through the admin image uploader.
WITH ambiguous_images AS (
  SELECT image_url
  FROM menu_items
  WHERE image_url IS NOT NULL
    AND image_url <> ''
  GROUP BY image_url
  HAVING COUNT(*) > 1
)
UPDATE menu_items
SET image_url = NULL
WHERE image_url IN (SELECT image_url FROM ambiguous_images);
