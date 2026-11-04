-- Clear corrupted recovered image URLs from menu_items
-- Since the cached files were UI sprites rather than dish photos, 
-- setting image_url to NULL allows the app to render the clean 
-- built-in 'PASA PIZZERIA' brand placeholder on all cards 
-- until authentic photos are uploaded via the Admin Dashboard.

UPDATE menu_items
SET image_url = NULL;
