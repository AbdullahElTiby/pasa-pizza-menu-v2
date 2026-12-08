// Final DB sanity: any image_url that is NOT a pasapizzeria.com URL, or is null, or references unknown files.
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const { data: items, error } = await supabase.from('menu_items').select('id,name_ar,image_url');
if (error) { console.log('ERR', error.message); process.exit(1); }

const weird = items.filter(i => i.image_url && !i.image_url.startsWith('https://pasapizzeria.com/'));
const nulls = items.filter(i => !i.image_url);
console.log('total items:', items.length);
console.log('with image_url NOT starting pasapizzeria.com:', weird.length);
for (const w of weird) console.log('  ', w.name_ar, '=>', w.image_url);
console.log('null image_url:', nulls.length, '(owner never provided photos - shows placeholder)');

// verify each pasapizzeria.com URL filename exists in local dist
import fs from 'fs';
const dist = new Set(fs.readdirSync('T:\\Code\\pizza\\dist'));
const refs = new Set(items.filter(i => i.image_url).map(i => i.image_url.split('/').pop()));
const missing = [...refs].filter(f => !dist.has(f));
console.log('distinct files referenced:', refs.size, '| missing from local dist:', missing.length, missing.join(', '));
