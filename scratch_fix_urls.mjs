import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

async function fixUrls() {
  const { data: items, error } = await supabase
    .from('menu_items')
    .select('id, name, image_url')
    .not('image_url', 'is', null);

  if (error) { console.error('Error:', error); return; }

  // Also list what's actually in storage
  const { data: storageFiles } = await supabase.storage.from('menu-images').list('menu');
  const storedFilenames = new Set(storageFiles.map(f => f.name));
  console.log(`Files in storage: ${storedFilenames.size}`);

  let fixed = 0;
  let notFound = 0;

  for (const item of items) {
    if (!item.image_url || item.image_url.trim() === '') continue;

    // Extract just the filename from the URL
    const urlParts = item.image_url.split('/');
    const filename = urlParts[urlParts.length - 1];
    
    // Check if this file exists in the menu/ folder (it might have a different extension now)
    const baseName = filename.replace(/\.[^.]+$/, '');
    
    // Find matching file in storage (could be .png even if original was .jpg/.webp)
    let matchedFile = null;
    for (const sf of storedFilenames) {
      if (sf.startsWith(baseName)) {
        matchedFile = sf;
        break;
      }
    }

    if (matchedFile) {
      const newUrl = `https://lendulfwwipyybcfrkrz.supabase.co/storage/v1/object/public/menu-images/menu/${matchedFile}`;
      
      if (newUrl !== item.image_url) {
        const { error: updateError } = await supabase
          .from('menu_items')
          .update({ image_url: newUrl })
          .eq('id', item.id);

        if (updateError) {
          console.error(`❌ Failed to update [${item.name}]:`, updateError.message);
        } else {
          console.log(`✅ Fixed [${item.name}]: ${filename} -> menu/${matchedFile}`);
          fixed++;
        }
      } else {
        console.log(`✓ Already correct [${item.name}]`);
      }
    } else {
      console.log(`⚠ No storage file found for [${item.name}]: ${filename}`);
      notFound++;
    }
  }

  console.log(`\n=== DONE: Fixed ${fixed}, Not found ${notFound} ===`);

  // Verify a sample URL
  if (fixed > 0) {
    const { data: sample } = await supabase
      .from('menu_items')
      .select('name, image_url')
      .not('image_url', 'is', null)
      .neq('image_url', '')
      .limit(3);
    console.log('\nSample updated URLs:');
    sample.forEach(i => console.log(`  ${i.name}: ${i.image_url}`));
  }
}

fixUrls();
