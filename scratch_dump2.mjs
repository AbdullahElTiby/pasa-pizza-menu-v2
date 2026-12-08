import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://lendulfwwipyybcfrkrz.supabase.co','sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9');
const { data: items } = await supabase.from('menu_items').select('id,name,name_ar,image_url');
const byUrl = new Map();
for (const it of items) { if(!it.image_url) continue; const k=it.image_url; if(!byUrl.has(k)) byUrl.set(k,[]); byUrl.get(k).push(it.name_ar); }
console.log('distinct urls:', byUrl.size, 'items with img:', items.filter(i=>i.image_url).length);
console.log('\n--- DUPLICATE USAGE ---');
for (const [u,n] of byUrl) if (n.length>1) console.log(`${u.split('/').pop()}  x${n.length}: ${n.join(' | ')}`);
console.log('\n--- sample full url ---'); console.log(items.find(i=>i.image_url).image_url);
