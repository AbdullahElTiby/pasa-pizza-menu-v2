// Upload real menu photos into the exact storage paths the live site already uses.
//
// Drop-in mode: place photos in T:\Code\pizza\real_images\ named exactly like the
// DB filenames (e.g. o3gufgba0vl_1764667717550.png). The DB already points at
// menu/<that name>, so the site will show them with no database changes.
//
// Mapping mode: real_images\mapping.json = { "Sujuk Pizza": "sujuk.jpg", ... }
// uploads each file to the DB URL path of that item.
//
// Storage RLS blocks anon uploads, so run:
//   npx supabase db push            (after adding a temp-allow migration, see repo)
// or pass a service role key:  node scratch_upload_real_images.mjs --service-key <key>

import { createClient } from '@supabase/supabase-js';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';

const URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const KEY = process.argv.includes('--service-key')
  ? process.argv[process.argv.indexOf('--service-key') + 1]
  : 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';
const FOLDER = 'T:\\Code\\pizza\\real_images';

if (!existsSync(FOLDER)) {
  console.error('Create the folder first: ' + FOLDER);
  process.exit(1);
}

const supabase = createClient(URL, KEY);
const { data: items } = await supabase.from('menu_items').select('id,name,image_url');
const byName = new Map(items.map(i => [i.name, i]));

// filename (from DB URL) -> local file path
const plan = [];
const mappingPath = path.join(FOLDER, 'mapping.json');
if (existsSync(mappingPath)) {
  const mapping = JSON.parse(readFileSync(mappingPath, 'utf-8'));
  for (const [itemName, file] of Object.entries(mapping)) {
    const item = byName.get(itemName);
    if (!item?.image_url?.includes('/menu/')) {
      console.error(`SKIP no menu URL for item: ${itemName}`);
      continue;
    }
    const target = decodeURIComponent(item.image_url.split('/menu/')[1].split('?')[0]);
    plan.push({ itemName, src: path.join(FOLDER, file), target });
  }
} else {
  for (const f of readdirSync(FOLDER)) {
    const src = path.join(FOLDER, f);
    if (!statSync(src).isFile()) continue;
    plan.push({ itemName: f, src, target: f });
  }
}

console.log(`Uploading ${plan.length} images to menu-images/menu/ ...`);
let ok = 0, fail = 0;
for (const { itemName, src, target } of plan) {
  const file = readFileSync(src);
  if (file.length > 5 * 1024 * 1024) {
    console.error(`FAIL ${itemName}: ${file.length} bytes exceeds Supabase 5MB limit`);
    fail++; continue;
  }
  const { error } = await supabase.storage.from('menu-images').upload(`menu/${target}`, file, { upsert: true, cacheControl: '3600' });
  if (error) {
    console.error(`FAIL ${itemName}: ${error.message}`);
    fail++;
  } else {
    const pub = supabase.storage.from('menu-images').getPublicUrl(`menu/${target}`).data.publicUrl;
    const res = await fetch(pub, { method: 'HEAD' });
    console.log(`${res.ok ? 'OK  ' : 'WARN'} ${itemName} -> ${pub} (${file.length} bytes, http ${res.status})`);
    ok++;
  }
}
console.log(`\nUploaded ok: ${ok}, failed: ${fail}`);
