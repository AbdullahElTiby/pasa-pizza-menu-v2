import { createClient } from '@supabase/supabase-js';

const s = createClient('https://lendulfwwipyybcfrkrz.supabase.co', 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9');

const {data: cats, error: e1} = await s.from('categories').select('*');
console.log('Categories:', JSON.stringify(cats, null, 2));
console.log('Cat error:', e1);

const {data: items, error: e2} = await s.from('menu_items').select('*');
console.log('\nMenu items count:', items?.length);
console.log('Items error:', e2);
if(items) {
  items.forEach(i => {
    const imgShort = i.image_url ? i.image_url.substring(0, 90) : 'NO IMAGE';
    console.log(`  [${i.branch_id}] ${i.name} | price:${i.price} | img:${imgShort}`);
  });
}

// Check storage
const {data: storageFiles, error: e3} = await s.storage.from('menu-images').list('', { limit: 100 });
console.log('\nStorage root files:', JSON.stringify(storageFiles, null, 2));
console.log('Storage error:', e3);

const {data: storageRecovered, error: e4} = await s.storage.from('menu-images').list('recovered', { limit: 100 });
console.log('\nStorage recovered/ files:', storageRecovered?.length);
console.log('Storage recovered error:', e4);
