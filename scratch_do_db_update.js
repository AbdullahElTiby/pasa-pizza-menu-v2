import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const newSupabase = createClient(NEW_URL, NEW_KEY);

async function updateUrls() {
  const { data: menuItems, error } = await newSupabase.from('menu_items').select('*');
  if (error) {
    console.error('Error fetching menu items:', error);
    return;
  }

  let updatedCount = 0;

  for (const item of menuItems) {
    if (item.image_url && item.image_url.includes('adlkrhskhpvbpgptdcmd')) {
      const filename = item.image_url.split('/').pop();
      const newUrl = `https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/recovered/${filename}`;

      console.log(`Updating [${item.name || item.name_ar}] -> ${newUrl}`);

      const { error: updateErr } = await newSupabase
        .from('menu_items')
        .update({ image_url: newUrl })
        .eq('id', item.id);

      if (updateErr) {
        console.error(`  -> Error updating row ${item.id}:`, updateErr);
      } else {
        updatedCount++;
      }
    }
  }

  console.log(`Successfully updated ${updatedCount} menu item image URLs in database!`);
}

updateUrls();
