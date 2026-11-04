-- Add branch_id column to categories and menu_items tables
ALTER TABLE categories ADD COLUMN IF NOT EXISTS branch_id TEXT DEFAULT 'syria';
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS branch_id TEXT DEFAULT 'syria';

CREATE INDEX IF NOT EXISTS idx_categories_branch ON categories(branch_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_branch ON menu_items(branch_id);
