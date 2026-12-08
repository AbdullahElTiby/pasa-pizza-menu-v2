import { createClient } from '@supabase/supabase-js';

const OLD_URL = 'https://adlkrhskhpvbpgptdcmd.supabase.co';
const OLD_KEY = 'sb_publishable_lQMC72dCKbmhHQoNTV0P2w_jzN2tknf';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const oldSupabase = createClient(OLD_URL, OLD_KEY);
const newSupabase = createClient(NEW_URL, NEW_KEY);

async function migrateImages() {
  console.log('Fetching menu items with old image URLs...');
  const { data: menuItems, error } = await newSupabase.from('menu_items').select('*');
  if (error) {
    console.error('Error fetching menu items:', error);
    return;
  }

  const itemsWithImages = menuItems.filter(i => i.image_url && i.image_url.includes('adlkrhskhpvbpgptdcmd'));
  console.log(`Found ${itemsWithImages.length} items needing image migration.`);

  let successCount = 0;
  let failCount = 0;

  for (const item of itemsWithImages) {
    const oldUrl = item.image_url;
    console.log(`\nProcessing [${item.name || item.name_ar}]: ${oldUrl}`);

    try {
      // Fetch image from old URL
      const response = await fetch(oldUrl);
      if (!response.ok) {
        // Try alternate bucket name format if 404
        const altUrl = oldUrl.replace('/menu_images/', '/menu-images/');
        console.log(`Failed to fetch from ${oldUrl} (${response.status}). Trying ${altUrl}...`);
        const altResponse = await fetch(altUrl);
        if (!altResponse.ok) {
          console.error(`  -> Could not download image from old project (Status ${altResponse.status})`);
          failCount++;
          continue;
        }
        var imageBlob = await altResponse.blob();
      } else {
        var imageBlob = await response.blob();
      }

      // Extract filename
      const urlParts = oldUrl.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const filePath = `migrated/${fileName}`;

      // Buffer conversion
      const arrayBuffer = await imageBlob.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Upload to NEW Supabase storage bucket `menu-images`
      const { data: uploadData, error: uploadError } = await newSupabase.storage
        .from('menu-images')
        .upload(filePath, buffer, {
          contentType: imageBlob.type || 'image/png',
          upsert: true,
        });

      if (uploadError) {
        console.error(`  -> Upload error to new Supabase:`, uploadError);
        failCount++;
        continue;
      }

      // Get public URL from NEW Supabase
      const { data: { publicUrl } } = newSupabase.storage
        .from('menu-images')
        .getPublicUrl(filePath);

      console.log(`  -> Uploaded successfully! New URL: ${publicUrl}`);

      // Update menu_items row with new URL
      const { error: updateError } = await newSupabase
        .from('menu_items')
        .update({ image_url: publicUrl })
        .eq('id', item.id);

      if (updateError) {
        console.error(`  -> Error updating database row:`, updateError);
      } else {
        console.log(`  -> Updated database record!`);
        successCount++;
      }
    } catch (err) {
      console.error(`  -> Exception during image processing:`, err);
      failCount++;
    }
  }

  console.log(`\n========================================`);
  console.log(`Image migration finished! Success: ${successCount}, Failed: ${failCount}`);
  console.log(`========================================`);
}

migrateImages();
