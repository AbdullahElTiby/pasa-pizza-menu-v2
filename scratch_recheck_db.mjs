import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const { data: items } = await supabase.from('menu_items').select('id,name_ar,image_url,updated_at');

const hosts = {};
let nullCount = 0;
for (const it of items) {
  if (!it.image_url) { nullCount++; continue; }
  let h = 'other';
  try { h = new URL(it.image_url).host; } catch {}
  hosts[h] = (hosts[h] || 0) + 1;
}
console.log('total items:', items.length, '| NULL image_url:', nullCount);
console.log('hosts:', hosts);

// Show the 3 potato items + the 2 items from the user's screenshot
const watch = ['fd1636a8-de2d-4f77-8391-faf6cd89191e','ab6d06b2-9d63-49eb-903c-f14bf1c991c5','bb5ca9f6-c59d-4579-abbf-a7fa149bab6b','e57949f9-a45a-4c5b-8e79-6cc26375e600','5c6a33ba-87a9-4864-b3fb-c0060a1e7243','da549007-9fa5-4bfe-88c1-321cabbe2e70'];
console.log('\n=== watched items ===');
for (const it of items) {
  if (watch.includes(it.id)) {
    console.log(`${it.updated_at} | ${it.name_ar} | ${it.image_url || 'NULL'}`);
  }
}

// items ordered by updated_at desc - what's most recently modified?
console.log('\n=== 10 most recently updated ===');
const sorted = [...items].sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
for (const it of sorted.slice(0, 10)) {
  console.log(`${it.updated_at || '?'} | ${it.name_ar} | ${(it.image_url || 'NULL').slice(0, 80)}`);
}
