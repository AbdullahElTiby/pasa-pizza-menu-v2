import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const { data: items } = await supabase.from('menu_items').select('id,name_ar,image_url,updated_at').order('name_ar');

// Show all rows whose name mentions بطاطا
console.log('=== All potato-related rows ===');
for (const it of items) {
  if (it.name_ar && (it.name_ar.includes('بطاطا'))) {
    console.log(`${it.id} | ${it.name_ar} | ${it.image_url}`);
  }
}

// Show all non-pasapizzeria URLs with ids
console.log('\n=== All non-pasapizzeria.com URLs ===');
for (const it of items) {
  if (it.image_url && !it.image_url.startsWith('https://pasapizzeria.com/')) {
    console.log(`${it.id} | ${it.name_ar} | ${it.image_url}`);
  }
}

// Probe the 3 supabase storage URLs
console.log('\n=== Probe supabase storage URLs ===');
for (const it of items) {
  if (it.image_url && it.image_url.includes('supabase.co/storage')) {
    try {
      const r = await fetch(it.image_url, { redirect: 'follow' });
      console.log(`${r.status} | ${it.name_ar} | ${it.image_url.slice(0, 110)}`);
    } catch (e) {
      console.log(`ERR | ${it.name_ar} | ${e.message}`);
    }
  }
}

// count total rows + duplicates by name
const names = {};
for (const it of items) {
  const k = it.name_ar || '';
  names[k] = (names[k] || 0) + 1;
}
console.log('\n=== duplicate name_ar counts ===');
for (const [k, v] of Object.entries(names)) if (v > 1) console.log(`${v}x  ${k}`);
console.log('total rows:', items.length);
