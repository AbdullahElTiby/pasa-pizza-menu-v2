import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const OLD_URL = 'https://adlkrhskhpvbpgptdcmd.supabase.co';
const OLD_KEY = 'sb_publishable_lQMC72dCKbmhHQoNTV0P2w_jzN2tknf';

const oldSupabase = createClient(OLD_URL, OLD_KEY);

function sqlVal(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean' || typeof v === 'number') return v;
  if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
  return `'${String(v).replace(/'/g, "''")}'`;
}

async function run() {
  const { data: categories } = await oldSupabase.from('categories').select('*');
  const { data: menuItems } = await oldSupabase.from('menu_items').select('*');

  let sql = '-- Delete placeholder data\nDELETE FROM menu_items;\nDELETE FROM categories;\n\n';

  if (categories && categories.length > 0) {
    sql += '-- Insert real Categories\n';
    for (const c of categories) {
      sql += `INSERT INTO categories (id, name, name_ar, name_tr, created_at, updated_at, emoji, sort_order, is_active, branch_id)\nVALUES (${sqlVal(c.id)}, ${sqlVal(c.name)}, ${sqlVal(c.name_ar)}, ${sqlVal(c.name_tr)}, ${sqlVal(c.created_at)}, ${sqlVal(c.updated_at)}, ${sqlVal(c.emoji)}, ${sqlVal(c.sort_order)}, ${sqlVal(c.is_active)}, ${sqlVal(c.branch_id)})\nON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, name_ar=EXCLUDED.name_ar, name_tr=EXCLUDED.name_tr, emoji=EXCLUDED.emoji, sort_order=EXCLUDED.sort_order, is_active=EXCLUDED.is_active, branch_id=EXCLUDED.branch_id;\n\n`;
    }
  }

  if (menuItems && menuItems.length > 0) {
    sql += '-- Insert real Menu Items\n';
    for (const m of menuItems) {
      sql += `INSERT INTO menu_items (id, name, description, price, discount_price, category_id, image_url, is_popular, name_ar, description_ar, name_tr, description_tr, created_at, updated_at, sub_items, is_available, sort_order, branch_id)\nVALUES (${sqlVal(m.id)}, ${sqlVal(m.name)}, ${sqlVal(m.description)}, ${sqlVal(m.price)}, ${sqlVal(m.discount_price)}, ${sqlVal(m.category_id)}, ${sqlVal(m.image_url)}, ${sqlVal(m.is_popular)}, ${sqlVal(m.name_ar)}, ${sqlVal(m.description_ar)}, ${sqlVal(m.name_tr)}, ${sqlVal(m.description_tr)}, ${sqlVal(m.created_at)}, ${sqlVal(m.updated_at)}, ${sqlVal(m.sub_items)}, ${sqlVal(m.is_available)}, ${sqlVal(m.sort_order)}, ${sqlVal(m.branch_id)})\nON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, description=EXCLUDED.description, price=EXCLUDED.price, discount_price=EXCLUDED.discount_price, category_id=EXCLUDED.category_id, image_url=EXCLUDED.image_url, is_popular=EXCLUDED.is_popular, name_ar=EXCLUDED.name_ar, description_ar=EXCLUDED.description_ar, name_tr=EXCLUDED.name_tr, description_tr=EXCLUDED.description_tr, sub_items=EXCLUDED.sub_items, is_available=EXCLUDED.is_available, sort_order=EXCLUDED.sort_order, branch_id=EXCLUDED.branch_id;\n\n`;
    }
  }

  // Delete previous conflicting filenames if present
  if (fs.existsSync('t:/Code/pizza/supabase/migrations/20260725000003_nullable_price.sql')) {
    fs.unlinkSync('t:/Code/pizza/supabase/migrations/20260725000003_nullable_price.sql');
  }
  if (fs.existsSync('t:/Code/pizza/supabase/migrations/20260725000004_real_data_import.sql')) {
    fs.unlinkSync('t:/Code/pizza/supabase/migrations/20260725000004_real_data_import.sql');
  }

  fs.writeFileSync('t:/Code/pizza/supabase/migrations/20260725000004_nullable_price.sql', 'ALTER TABLE menu_items ALTER COLUMN price DROP NOT NULL;\nALTER TABLE menu_items ALTER COLUMN description DROP NOT NULL;\n');
  fs.writeFileSync('t:/Code/pizza/supabase/migrations/20260725000005_real_data_import.sql', sql);

  console.log(`Generated migration 20260725000005_real_data_import.sql with ${categories?.length} categories and ${menuItems?.length} menu items!`);
}

run();
