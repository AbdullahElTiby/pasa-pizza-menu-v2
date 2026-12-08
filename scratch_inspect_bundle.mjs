import fs from 'fs';

const res = await fetch('https://pasapizzeria.com/assets/index-DZ6xTAZK.js');
const txt = await res.text();
fs.writeFileSync('scratch_deployed_bundle.js', txt);
console.log('bundle bytes:', txt.length);

const patterns = [
  /https:\/\/[a-z0-9]+\.supabase\.co/g,
  /sb_publishable_[A-Za-z0-9_]+/g,
  /storage\/products[^"']*/g,
  /panapizzeria[^"']*/g,
  /pasapizzeria\.com[^"']*/g,
  /image_url/g,
];

for (const p of patterns) {
  const m = txt.match(p);
  console.log(p.source, '=>', m ? JSON.stringify([...new Set(m)].slice(0, 8)) : 'none');
}

// Find the context around 'image_url' and how images render
const idx = txt.indexOf('image_url');
if (idx >= 0) console.log('\nimage_url context:\n', txt.slice(idx - 300, idx + 300));

// Check if onError handlers or fallbacks exist for images
for (const needle of ['onError', 'onerror', 'fallback', 'img-src', 'img src', 'placeholder']) {
  console.log(needle, 'count:', (txt.match(new RegExp(needle, 'gi')) || []).length);
}
