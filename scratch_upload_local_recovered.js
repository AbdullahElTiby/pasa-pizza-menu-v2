import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const newSupabase = createClient(NEW_URL, NEW_KEY);
const localDir = 't:\\Code\\pizza\\recovered_exact_images';

async function uploadRecoveredImages() {
  const { data: menuItems, error } = await newSupabase.from('menu_items').select('*');
  if (error) {
    console.error('Error fetching menu items:', error);
    return;
  }

  const files = fs.readdirSync(localDir);
  console.log(`Found ${files.length} recovered image files locally in ${localDir}`);

  let successCount = 0;

  for (const filename of files) {
    const localPath = path.join(localDir, filename);
    const buffer = fs.readFileSync(localPath);

    let contentType = 'image/png';
    if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) contentType = 'image/jpeg';
    if (filename.endsWith('.webp')) contentType = 'image/webp';

    const storagePath = `recovered/${filename}`;
    console.log(`Uploading ${filename} (${buffer.length} bytes)...`);

    const { data: uploadData, error: uploadError } = await newSupabase.storage
      .from('menu-images')
      .upload(storagePath, buffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error(`  -> Upload error for ${filename}:`, uploadError);
      continue;
    }

    const { data: { publicUrl } } = newSupabase.storage
      .from('menu-images')
      .getPublicUrl(storagePath);

    console.log(`  -> Uploaded! New URL: ${publicUrl}`);

    // Find all menu items whose old image_url contained filename
    const matchingItems = menuItems.filter(i => i.image_url && i.image_url.includes(filename));
    for (const item of matchingItems) {
      const { error: updateError } = await newSupabase
        .from('menu_items')
        .update({ image_url: publicUrl })
        .eq('id', item.id);

      if (updateError) {
        console.error(`  -> DB update error for ${item.name}:`, updateError);
      } else {
        console.log(`  -> SUCCESS! Database record updated for [${item.name || item.name_ar}]`);
        successCount++;
      }
    }
  }

  console.log(`\n========================================`);
  console.log(`SUCCESSFULLY RESTORED ${successCount} MENU ITEM IMAGES TO NEW SUPABASE!`);
  console.log(`========================================`);
}

uploadRecoveredImages();
