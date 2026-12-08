import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const newSupabase = createClient(NEW_URL, NEW_KEY);

const cacheDirs = [
  'C:\\Users\\abdul\\AppData\\Local\\Microsoft\\Edge\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\BraveSoftware\\Brave-Browser\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache\\Cache_Data'
];

const outDir = 't:\\Code\\pizza\\recovered_exact_images';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function truncateImageBuffer(buf, type) {
  if (type === 'image/png') {
    // PNG ends with IEND marker 49 45 4E 44 AE 42 60 82
    const iendIdx = buf.indexOf(Buffer.from([0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82]));
    if (iendIdx !== -1) {
      return buf.subarray(0, iendIdx + 8);
    }
  } else if (type === 'image/jpeg') {
    // JPEG ends with FF D9
    const eofIdx = buf.lastIndexOf(Buffer.from([0xFF, 0xD9]));
    if (eofIdx !== -1) {
      return buf.subarray(0, eofIdx + 2);
    }
  } else if (type === 'image/webp') {
    if (buf.length >= 8) {
      const size = buf.readUInt32LE(4);
      if (size > 0 && size + 8 <= buf.length) {
        return buf.subarray(0, size + 8);
      }
    }
  }
  return buf;
}

async function extractAndUpload() {
  const { data: menuItems, error } = await newSupabase.from('menu_items').select('*');
  if (error) {
    console.error('Error fetching menu items:', error);
    return;
  }

  const itemsWithOldImages = menuItems.filter(i => i.image_url && i.image_url.includes('adlkrhskhpvbpgptdcmd'));
  console.log(`Found ${itemsWithOldImages.length} items needing image recovery.`);

  let recoveredCount = 0;

  for (const item of itemsWithOldImages) {
    const oldUrl = item.image_url;
    const parts = oldUrl.split('/');
    const filename = parts[parts.length - 1]; // e.g. 7dnj775eqxo_1765441156755.png

    console.log(`\nSearching cache for [${item.name || item.name_ar}]: ${filename}`);

    let imageBuffer = null;
    let imageType = 'image/png';

    // Scan all cache directories and files for this filename
    for (const dir of cacheDirs) {
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir);

      for (const file of files) {
        const fullPath = path.join(dir, file);
        try {
          const buf = fs.readFileSync(fullPath);
          if (buf.includes(Buffer.from(filename))) {
            const pngIdx = buf.indexOf(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
            const jpgIdx = buf.indexOf(Buffer.from([0xFF, 0xD8, 0xFF]));
            const webpIdx = buf.indexOf(Buffer.from([0x52, 0x49, 0x46, 0x46]));

            let startIdx = -1;
            if (pngIdx !== -1) {
              startIdx = pngIdx;
              imageType = 'image/png';
            } else if (jpgIdx !== -1) {
              startIdx = jpgIdx;
              imageType = 'image/jpeg';
            } else if (webpIdx !== -1 && buf.indexOf(Buffer.from('WEBP'), webpIdx) !== -1) {
              startIdx = webpIdx;
              imageType = 'image/webp';
            }

            if (startIdx !== -1) {
              const rawBuf = buf.subarray(startIdx);
              imageBuffer = truncateImageBuffer(rawBuf, imageType);
              console.log(`  -> Extracted & truncated ${imageType} buffer (${imageBuffer.length} bytes)!`);
              break;
            }
          }
        } catch (e) {
          // ignore
        }
      }

      if (imageBuffer) break;
    }

    if (imageBuffer && imageBuffer.length > 500) {
      const localSavedPath = path.join(outDir, filename);
      fs.writeFileSync(localSavedPath, imageBuffer);
      console.log(`  -> Saved locally to ${localSavedPath}`);

      // Upload to NEW Supabase storage bucket `menu-images`
      const storagePath = `recovered/${filename}`;
      const { data: uploadData, error: uploadError } = await newSupabase.storage
        .from('menu-images')
        .upload(storagePath, imageBuffer, {
          contentType: imageType,
          upsert: true,
        });

      if (uploadError) {
        console.error(`  -> Supabase storage upload error:`, uploadError);
        continue;
      }

      const { data: { publicUrl } } = newSupabase.storage
        .from('menu-images')
        .getPublicUrl(storagePath);

      console.log(`  -> Uploaded to new Supabase: ${publicUrl}`);

      // Update database row
      const { error: updateError } = await newSupabase
        .from('menu_items')
        .update({ image_url: publicUrl })
        .eq('id', item.id);

      if (updateError) {
        console.error(`  -> DB update error:`, updateError);
      } else {
        console.log(`  -> SUCCESS! Database record updated for [${item.name || item.name_ar}]`);
        recoveredCount++;
      }
    } else {
      console.log(`  -> Could not locate binary stream in cache for ${filename}`);
    }
  }

  console.log(`\n========================================`);
  console.log(`RECOVERY COMPLETE: Successfully recovered ${recoveredCount} / ${itemsWithOldImages.length} images!`);
  console.log(`========================================`);
}

extractAndUpload();
