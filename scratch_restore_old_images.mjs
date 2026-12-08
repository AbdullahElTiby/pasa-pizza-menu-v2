// Pull real images from the old (restored) Supabase project and upload them to
// the new project's storage at the exact paths the live site already uses.
// Run after the old project (adlkrhskhpvbpgptdcmd) is restored/active.

import { createClient } from '@supabase/supabase-js';

const OLD_URL = 'https://adlkrhskhpvbpgptdcmd.supabase.co';
const OLD_KEY = 'sb_publishable_lQMC72dCKbmhHQoNTV0P2w_jzN2tknf';
const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const oldSupa = createClient(OLD_URL, OLD_KEY);
const newSupa = createClient(NEW_URL, NEW_KEY);

// 1. Find old storage objects under menu-images/menu/ (and other candidate prefixes)
async function listObjects(client, prefix) {
  try {
    const { data, error } = await client.storage.from('menu-images').list(prefix, { limit: 500 });
    return error ? { error } : { files: data.filter(f => !f.id?.endsWith('/folder') && f.name) };
  } catch (e) {
    return { error: e };
  }
}

// 2. Old DB records: item name -> image_url
const { data: oldItems, error: oldErr } = await oldSupa.from('menu_items').select('id,name,image_url');
if (oldErr) {
  console.error('Old DB query failed:', oldErr.message);
  process.exit(1);
}
const oldWithImg = (oldItems || []).filter(i => (i.image_url || '').startsWith('http'));
console.log(`Old project: ${(oldItems || []).length} items, ${oldWithImg.length} with image URLs`);

// 3. New DB records for cross-reference
const { data: newItems } = await newSupa.from('menu_items').select('id,name,image_url');
const newByUrl = new Map((newItems || []).map(i => [i.image_url, i]));

let downloaded = 0, uploaded = 0, failed = 0;
for (const item of oldWithImg) {
  const url = item.image_url;
  const m = url.match(/\/menu\/([^?#]+)/);
  const fname = m ? decodeURIComponent(m[1]) : null;
  if (!fname) {
    console.log(`SKIP [${item.name}]: no /menu/ path in ${url}`);
    continue;
  }
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${OLD_KEY}`, apikey: OLD_KEY } });
    if (!res.ok) {
      console.log(`SKIP [${item.name}]: old URL ${res.status}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 2000) {
      console.log(`SKIP [${item.name}]: suspicious small file ${buf.length} bytes`);
      continue;
    }
    downloaded++;
    const { error: upErr } = await newSupa.storage.from('menu-images').upload(`menu/${fname}`, buf, { upsert: true, cacheControl: '3600' });
    if (upErr) {
      console.error(`UPLOAD FAIL [${item.name}]: ${upErr.message}`);
      failed++;
      continue;
    }
    uploaded++;
    const pub = newSupa.storage.from('menu-images').getPublicUrl(`menu/${fname}`).data.publicUrl;
    const check = await fetch(pub, { method: 'HEAD' });
    const dbHas = (newItems || []).some(n => n.image_url === pub);
    console.log(`OK [${item.name}] -> ${pub} (${buf.length} bytes, http ${check.status}, db_has_url=${dbHas})`);
  } catch (e) {
    console.error(`ERR [${item.name}]: ${e.message}`);
    failed++;
  }
}

console.log(`\nDownloaded: ${downloaded}, uploaded: ${uploaded}, failed: ${failed}`);
