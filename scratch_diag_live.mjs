// Live diagnostics: check what pasapizzeria.com / surge actually serve, and DB state.
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const urls = [
  'https://pasapizzeria.com/',
  'https://pasapizzeria.com/index.html',
  'https://pasapizzeria.surge.sh/',
  'https://pasapizzeria.com/9a3s4l2nn3v_1764704632661.jpg',
  'https://pasapizzeria.surge.sh/9a3s4l2nn3v_1764704632661.jpg',
  'https://pasapizzeria.surge.sh/200.html',
  'https://pasapizzeria.com/assets/index-DZ6xTAZK.js',
  'https://pasapizzeria.com/storage/products/1751425516.webp',
  'https://panapizzeria.com/',
];

async function probe(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
    const ct = res.headers.get('content-type') || '';
    const cl = res.headers.get('content-length') || '';
    const cf = res.headers.get('cf-cache-status') || '';
    const server = res.headers.get('server') || '';
    let body = '';
    if (res.ok && ct.includes('text') || ct.includes('html')) {
      body = (await res.text()).slice(0, 200).replace(/\s+/g, ' ');
    }
    console.log(`${res.status} ${url}\n   ct=${ct} len=${cl} cf-cache=${cf} server=${server}\n   body=${body}`);
  } catch (e) {
    console.log(`ERR ${url} => ${e.message}`);
  } finally {
    clearTimeout(t);
  }
}

async function main() {
  console.log('=== URL probes ===');
  for (const u of urls) await probe(u);

  console.log('\n=== DB: item counts by branch ===');
  const { data: items, error } = await supabase.from('menu_items').select('id,branch_id,image_url,name_ar');
  if (error) { console.log('DB error:', error.message); return; }
  const counts = {};
  for (const it of items) counts[it.branch_id] = (counts[it.branch_id] || 0) + 1;
  console.log('total items:', items.length, JSON.stringify(counts));

  // Distinct URL patterns
  const pats = {};
  for (const it of items) {
    const u = it.image_url;
    if (!u) { pats['NULL'] = (pats['NULL'] || 0) + 1; continue; }
    const m = u.match(/^https:\/\/([^/]+)(\/[^?]*)?/);
    const key = m ? `${m[1]}${(m[2]||'').split('/').slice(0,3).join('/')}` : u;
    pats[key] = (pats[key] || 0) + 1;
  }
  console.log('image_url patterns:', JSON.stringify(pats, null, 1));
}

main().catch(e => { console.error(e); process.exit(1); });
