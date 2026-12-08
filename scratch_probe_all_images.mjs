// Probe ALL distinct DB-referenced image files: local dist presence, live pasapizzeria.com, surge origin.
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

async function probe(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
    const cf = res.headers.get('cf-cache-status') || '';
    const cl = res.headers.get('content-length') || '';
    return { status: res.status, cf, cl };
  } catch (e) {
    return { status: 'ERR', cf: e.message };
  } finally {
    clearTimeout(t);
  }
}

const { data: items } = await supabase.from('menu_items').select('id,image_url,name_ar');

const files = new Map(); // filename -> {items: [...], count}
for (const it of items) {
  if (!it.image_url) continue;
  const fn = it.image_url.split('/').pop();
  if (!files.has(fn)) files.set(fn, { items: [], count: 0 });
  files.get(fn).items.push(it.id);
  files.get(fn).count++;
}

const distDir = 'T:\\Code\\pizza\\dist';
const names = [...files.keys()].sort();

console.log(`Distinct image files referenced by DB: ${names.length}, covering ${items.filter(i=>i.image_url).length} items, ${items.filter(i=>!i.image_url).length} with NULL image\n`);

const missingLocal = [];
const missingLive = [];
const missingSurge = [];
const ok = { live: 0, surge: 0, local: 0 };

for (const fn of names) {
  const local = fs.existsSync(path.join(distDir, fn));
  if (local) ok.local++; else missingLocal.push(fn);

  const live = await probe(`https://pasapizzeria.com/${fn}`);
  if (live.status === 200) ok.live++; else missingLive.push({ fn, ...live });

  const surge = await probe(`https://pasapizzeria.surge.sh/${fn}`);
  if (surge.status === 200) ok.surge++; else missingSurge.push({ fn, ...surge });
}

console.log(`LOCAL dist: ${ok.local}/${names.length} present; missing:`); console.log(missingLocal);
console.log(`\nLIVE pasapizzeria.com: ${ok.live}/${names.length} HTTP 200; failing:`); console.table(missingLive);
console.log(`\nSURGE origin: ${ok.surge}/${names.length} HTTP 200; failing (first 10):`); console.table(missingSurge.slice(0, 10));

// What about the screenshot's URL?
console.log('\nScreenshot URL probe:');
console.log(await probe('https://pasapizzeria.com/storage/products/1751425516.webp'));

// Items with NULL image
console.log('\nItems with NULL image_url:');
for (const it of items.filter(i => !i.image_url)) console.log(`  ${it.id}  ${it.name_ar}`);
