import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);
const { data: cats } = await supabase.from('categories').select('*');
const { data: items, error } = await supabase.from('menu_items').select('id,name,name_ar,name_tr,category_id,branch_id,image_url').order('category_id');
if (error) { console.error(error); process.exit(1); }
console.log('CATEGORIES:');
for (const c of cats) console.log(` ${c.id} | ${c.name} | ${c.name_ar} | branch=${c.branch_id}`);
console.log('\nITEMS:', items.length);
for (const it of items) {
  const f = it.image_url ? it.image_url.split('/').pop().split('?')[0] : 'NULL';
  console.log(`${(it.category_id||'-').padEnd(18)} | ${(it.name||'').slice(0,32).padEnd(32)} | ${(it.name_ar||'').slice(0,24).padEnd(24)} | ${it.branch_id} | ${f}`);
}
