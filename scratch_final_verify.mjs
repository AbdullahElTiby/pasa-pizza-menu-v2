// FINAL verification: DB state + every image URL live.
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const { data: items } = await supabase.from('menu_items').select('id,name_ar,image_url');

const hosts = {};
for (const it of items) {
  const k = it.image_url ? new URL(it.image_url).host : 'NULL';
  hosts[k] = (hosts[k] || 0) + 1;
}
console.log('=== URL host distribution (items) ===');
console.log(hosts);

const unique = new Map();
for (const it of items) if (it.image_url) unique.set(it.image_url.split('/').pop(), it.image_url);
console.log('\ndistinct files:', unique.size, '| items with images:', items.length - 14);

async function probe(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(`${url}?cb=${Date.now()}`, { signal: ctrl.signal });
    return `${res.status} ${res.headers.get('content-type') || ''}`;
  } catch (e) { return `ERR ${e.message}`; } finally { clearTimeout(t); }
}

let bad = 0;
console.log('\n=== probe every distinct file on pasapizzeria.com ===');
for (const [fn, url] of unique.entries()) {
  const r = await probe(url);
  if (!r.startsWith('200 image')) { bad++; }
  console.log(`${r}  ${fn}`);
}
console.log(`\nFINAL: ${unique.size - bad}/${unique.size} image files OK`);
