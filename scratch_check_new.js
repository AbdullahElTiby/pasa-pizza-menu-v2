import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const newSupabase = createClient(NEW_URL, NEW_KEY);

async function check() {
  const { data: categories } = await newSupabase.from('categories').select('*');
  const { data: menuItems } = await newSupabase.from('menu_items').select('*');

  console.log(`New Supabase has ${categories?.length} categories and ${menuItems?.length} menu items!`);
  if (categories && categories.length > 0) {
    console.log('Sample category:', categories[0]);
  }
  if (menuItems && menuItems.length > 0) {
    console.log('Sample menu item:', menuItems[0]);
  }
}

check();
