-- Remove all image URLs from menu_items so no external images are displayed
UPDATE menu_items
SET image_url = NULL;
