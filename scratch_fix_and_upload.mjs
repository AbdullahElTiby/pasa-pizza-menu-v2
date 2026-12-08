import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';
const newSupabase = createClient(NEW_URL, NEW_KEY);

const srcDir = 't:\\Code\\pizza\\recovered_exact_images';
const fixedDir = 't:\\Code\\pizza\\fixed_images';
if (!fs.existsSync(fixedDir)) fs.mkdirSync(fixedDir, { recursive: true });

function extractValidImage(buf, filename) {
  // Detect format from magic bytes
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
  const isJpg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
  const isWebp = buf.length > 12 && 
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50;

  if (isPng) {
    // Find PNG IEND marker: 00 00 00 00 49 45 4E 44 AE 42 60 82
    // The IEND chunk is: length(4) + 'IEND'(4) + CRC(4) = 12 bytes
    // But we look for the 'IEND' signature followed by AE 42 60 82
    const iendMarker = Buffer.from([0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82]);
    const iendIdx = buf.indexOf(iendMarker);
    if (iendIdx !== -1) {
      // Include the IEND marker + its content
      const extracted = buf.subarray(0, iendIdx + 8);
      return { buffer: extracted, type: 'image/png', ext: '.png' };
    }
  } else if (isJpg) {
    // Find JPEG EOF marker: FF D9
    const eofMarker = Buffer.from([0xFF, 0xD9]);
    // Search from the end backwards for the last FF D9
    let lastIdx = -1;
    for (let i = buf.length - 2; i >= 0; i--) {
      if (buf[i] === 0xFF && buf[i + 1] === 0xD9) {
        lastIdx = i;
        break;
      }
    }
    if (lastIdx !== -1) {
      const extracted = buf.subarray(0, lastIdx + 2);
      return { buffer: extracted, type: 'image/jpeg', ext: '.jpg' };
    }
  } else if (isWebp) {
    // WebP: RIFF + file_size(4 bytes LE) tells us total size = file_size + 8
    const fileSize = buf.readUInt32LE(4);
    if (fileSize > 0 && fileSize + 8 <= buf.length) {
      const extracted = buf.subarray(0, fileSize + 8);
      return { buffer: extracted, type: 'image/webp', ext: '.webp' };
    }
  }

  return null;
}

async function fixAndUploadImages() {
  const files = fs.readdirSync(srcDir);
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB Supabase free tier limit
  
  let validCount = 0;
  let fixedCount = 0;
  let failedCount = 0;
  let uploadedCount = 0;
  
  const uploadResults = [];

  for (const filename of files) {
    const filePath = path.join(srcDir, filename);
    const buf = fs.readFileSync(filePath);
    
    console.log(`\nProcessing: ${filename} (${buf.length} bytes)`);
    
    // Skip tiny files (likely error responses)
    if (buf.length <= 1073) {
      console.log(`  ⏭ SKIP: Too small (${buf.length} bytes) — likely a cached error response`);
      failedCount++;
      continue;
    }
    
    let imageData;
    
    if (buf.length <= MAX_SIZE) {
      // Already valid size, just verify format
      const extracted = extractValidImage(buf, filename);
      if (extracted) {
        imageData = extracted;
        console.log(`  ✓ Valid ${extracted.type} (${extracted.buffer.length} bytes)`);
        validCount++;
      } else {
        console.log(`  ✗ Invalid format despite good size`);
        failedCount++;
        continue;
      }
    } else {
      // Oversized — try to extract valid image data
      console.log(`  ⚠ Oversized (${(buf.length / 1024 / 1024).toFixed(1)}MB), attempting extraction...`);
      const extracted = extractValidImage(buf, filename);
      if (extracted && extracted.buffer.length <= MAX_SIZE && extracted.buffer.length > 1000) {
        imageData = extracted;
        console.log(`  ✓ FIXED! Extracted ${extracted.type} (${extracted.buffer.length} bytes from ${buf.length})`);
        fixedCount++;
      } else if (extracted) {
        console.log(`  ✗ Extracted but still too large: ${extracted.buffer.length} bytes`);
        failedCount++;
        continue;
      } else {
        console.log(`  ✗ Could not extract valid image data`);
        failedCount++;
        continue;
      }
    }
    
    // Save fixed image locally
    const fixedFilename = filename.replace(/\.[^.]+$/, imageData.ext);
    const fixedPath = path.join(fixedDir, fixedFilename);
    fs.writeFileSync(fixedPath, imageData.buffer);
    
    // Upload to Supabase storage
    const storagePath = `menu/${fixedFilename}`;
    console.log(`  📤 Uploading to menu-images/${storagePath}...`);
    
    const { data: uploadData, error: uploadError } = await newSupabase.storage
      .from('menu-images')
      .upload(storagePath, imageData.buffer, {
        contentType: imageData.type,
        upsert: true,
      });
    
    if (uploadError) {
      console.error(`  ❌ Upload failed:`, uploadError.message || uploadError);
      failedCount++;
      continue;
    }
    
    const { data: { publicUrl } } = newSupabase.storage
      .from('menu-images')
      .getPublicUrl(storagePath);
    
    console.log(`  ✅ Uploaded! URL: ${publicUrl}`);
    uploadedCount++;
    
    uploadResults.push({
      originalFilename: filename,
      newUrl: publicUrl,
    });
  }
  
  // Now update database records
  console.log(`\n========================================`);
  console.log(`UPLOAD COMPLETE`);
  console.log(`  Valid: ${validCount}, Fixed: ${fixedCount}, Failed: ${failedCount}, Uploaded: ${uploadedCount}`);
  console.log(`========================================`);
  
  // Update menu_items in DB: match old recovered URLs to new URLs
  if (uploadResults.length > 0) {
    console.log(`\nUpdating database records...`);
    const { data: menuItems, error } = await newSupabase.from('menu_items').select('*');
    if (error) {
      console.error('Error fetching menu items:', error);
      return;
    }
    
    let dbUpdated = 0;
    for (const result of uploadResults) {
      // Find items whose image_url contains the original filename (without extension)
      const baseFilename = result.originalFilename;
      const matchingItems = menuItems.filter(i => 
        i.image_url && i.image_url.includes(baseFilename)
      );
      
      for (const item of matchingItems) {
        const { error: updateError } = await newSupabase
          .from('menu_items')
          .update({ image_url: result.newUrl })
          .eq('id', item.id);
        
        if (updateError) {
          console.error(`  ❌ DB update failed for [${item.name}]:`, updateError.message);
        } else {
          console.log(`  ✅ Updated [${item.name || item.name_ar}] -> ${result.newUrl.substring(0, 80)}...`);
          dbUpdated++;
        }
      }
    }
    console.log(`\nDatabase records updated: ${dbUpdated}`);
  }
}

fixAndUploadImages();
