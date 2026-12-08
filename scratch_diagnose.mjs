import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';
const newSupa = createClient(NEW_URL, NEW_KEY);

// Get all menu items to find old image URLs
const {data: items} = await newSupa.from('menu_items').select('*');

// Find items still pointing to old Supabase
const oldUrlItems = items.filter(i => i.image_url && i.image_url.includes('adlkrhskhpvbpgptdcmd'));
console.log(`Items still pointing to OLD supabase: ${oldUrlItems.length}`);
oldUrlItems.forEach(i => console.log(`  ${i.name}: ${i.image_url}`));

// Find items with recovered URLs
const recoveredItems = items.filter(i => i.image_url && i.image_url.includes('recovered'));
console.log(`\nItems pointing to recovered/ path: ${recoveredItems.length}`);

// Find items with NO image
const noImgItems = items.filter(i => !i.image_url);
console.log(`Items with NO image: ${noImgItems.length}`);
noImgItems.forEach(i => console.log(`  ${i.name || i.name_ar}`));

// Try fetching one old image URL to check if still accessible
if (oldUrlItems.length > 0) {
  const testUrl = oldUrlItems[0].image_url;
  console.log(`\nTesting old URL accessibility: ${testUrl}`);
  try {
    const resp = await fetch(testUrl);
    console.log(`  Status: ${resp.status} ${resp.statusText}`);
    console.log(`  Content-Type: ${resp.headers.get('content-type')}`);
    console.log(`  Content-Length: ${resp.headers.get('content-length')}`);
  } catch(e) {
    console.log(`  FAILED: ${e.message}`);
  }
}

// Try fetching one recovered URL to check
if (recoveredItems.length > 0) {
  const testUrl = recoveredItems[0].image_url;
  console.log(`\nTesting recovered URL accessibility: ${testUrl}`);
  try {
    const resp = await fetch(testUrl);
    console.log(`  Status: ${resp.status} ${resp.statusText}`);
    console.log(`  Content-Type: ${resp.headers.get('content-type')}`);
    console.log(`  Content-Length: ${resp.headers.get('content-length')}`);
  } catch(e) {
    console.log(`  FAILED: ${e.message}`);
  }
}

// Check which local recovered images are actually valid
console.log('\n=== Validating local recovered images ===');
const dir = 't:\\Code\\pizza\\recovered_exact_images';
const files = fs.readdirSync(dir);
let validCount = 0;
let invalidCount = 0;
for (const f of files) {
  const buf = fs.readFileSync(`${dir}/${f}`);
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
  const isJpg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
  const isWebp = buf.length > 12 && buf.subarray(0,4).toString() === 'RIFF' && buf.subarray(8,12).toString() === 'WEBP';
  
  const sizeOk = buf.length > 1073 && buf.length < 5242880; // > 1KB and < 5MB (supabase limit)
  const formatOk = isPng || isJpg || isWebp;
  
  if (sizeOk && formatOk) {
    validCount++;
    console.log(`  ✓ VALID: ${f} (${buf.length} bytes, ${isPng ? 'PNG' : isJpg ? 'JPG' : 'WEBP'})`);
  } else {
    invalidCount++;
    const reason = !formatOk ? `bad header: ${buf[0].toString(16)},${buf[1].toString(16)}` : `size: ${buf.length}`;
    console.log(`  ✗ INVALID: ${f} (${reason})`);
  }
}
console.log(`\nValid: ${validCount}, Invalid: ${invalidCount}`);
