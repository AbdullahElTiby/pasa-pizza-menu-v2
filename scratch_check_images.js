import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const newSupabase = createClient(NEW_URL, NEW_KEY);

async function checkImages() {
  const { data: menuItems, error } = await newSupabase.from('menu_items').select('id, name, name_ar, image_url');
  if (error) {
    console.error('Error fetching menu items:', error);
    return;
  }

  console.log(`Total menu items: ${menuItems?.length}`);
  const itemsWithImages = menuItems?.filter(i => i.image_url);
  console.log(`Items with image_url: ${itemsWithImages?.length}`);
  console.log('\nSample Image URLs:');
  itemsWithImages?.slice(0, 10).forEach(i => {
    console.log(`- ${i.name || i.name_ar}: ${i.image_url}`);
  });
}

checkImages();
