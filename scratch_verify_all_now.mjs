// Verify EVERY item's CURRENT image URL live (cache-busted), then report.
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const { data: items } = await supabase.from('menu_items').select('id,name_ar,image_url');

async function probe(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return { status: res.status, ct: res.headers.get('content-type') || '' };
  } catch (e) { return { status: 'ERR', ct: e.message }; } finally { clearTimeout(t); }
}

let ok = 0, bad = 0;
const badList = [];
const unique = new Map();
for (const it of items) {
  if (!it.image_url) continue;
  const fn = it.image_url.split('/').pop();
  if (!unique.has(fn)) unique.set(fn, []);
  unique.get(fn).push(it);
}
console.log('distinct image files now referenced:', unique.size, '| items with images:', items.filter(i => i.image_url).length);

for (const [fn, its] of unique.entries()) {
  const url = its[0].image_url;
  const r = await probe(url.includes('supabase.co') ? url : `${url}?cb=${Date.now()}`);
  if (r.status === 200 && (r.ct || '').startsWith('image')) {
    ok++;
  } else {
    bad++;
    badList.push({ fn, url: url.slice(0, 120), status: r.status, ct: r.ct, items: its.map(i => i.name_ar) });
  }
}
console.log(`\nOK: ${ok} | BAD: ${bad}`);
for (const b of badList) console.log(JSON.stringify(b, null, 1));
