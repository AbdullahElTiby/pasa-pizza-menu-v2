import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const { data: items } = await supabase.from('menu_items').select('id,name_ar,image_url,updated_at').order('updated_at', { ascending: false });

console.log('=== Items ordered by most recently updated ===');
for (const it of items.slice(0, 12)) {
  console.log(`${it.updated_at || '?'} | ${it.name_ar} | ${(it.image_url || 'NULL').slice(0, 90)}`);
}

console.log('\n=== count by URL host ===');
const hosts = {};
for (const it of items) {
  let h = 'NULL';
  if (it.image_url) {
    try { h = new URL(it.image_url).host; } catch { h = 'other'; }
  }
  hosts[h] = (hosts[h] || 0) + 1;
}
console.log(hosts);
