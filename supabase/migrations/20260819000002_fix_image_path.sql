-- Fix image URLs: remove /images/ subdirectory, serve from root
-- Surge SPA mode (200.html) intercepts subdirectory paths, so images must be at root

UPDATE menu_items
SET image_url = REPLACE(image_url, '/images/', '/')
WHERE image_url LIKE '%pasapizzeria.com/images/%';
