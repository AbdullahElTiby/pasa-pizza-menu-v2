import fs from 'fs';
import path from 'path';

async function probe(url, headers = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers });
    const cf = res.headers.get('cf-cache-status') || '';
    const ct = res.headers.get('content-type') || '';
    return { status: res.status, cf, ct };
  } catch (e) {
    return { status: 'ERR', cf: e.message };
  } finally { clearTimeout(t); }
}

const F = '9kjhfz23di5_1764673022363.png';
console.log('=== Re-probe 504 file on pasapizzeria.com (5x) ===');
for (let i = 0; i < 5; i++) {
  console.log(i + 1, await probe(`https://pasapizzeria.com/${F}`));
}

console.log('\n=== pasapizzeria.com with cache-busting query ===');
console.log(await probe(`https://pasapizzeria.com/${F}?cb=${Date.now()}`));
console.log(await probe('https://pasapizzeria.com/9a3s4l2nn3v_1764704632661.jpg?cb=' + Date.now()));

console.log('\n=== surge with Accept: text/html (SPA fallback test) ===');
console.log('img w/ html accept:', await probe('https://pasapizzeria.surge.sh/9a3s4l2nn3v_1764704632661.jpg', { accept: 'text/html' }));
console.log('img w/o accept:', await probe('https://pasapizzeria.surge.sh/9a3s4l2nn3v_1764704632661.jpg'));
console.log('index:', await probe('https://pasapizzeria.surge.sh/index.html', { accept: 'text/html' }));
console.log('favicon:', await probe('https://pasapizzeria.surge.sh/favicon.png'));
console.log('logo:', await probe('https://pasapizzeria.surge.sh/logo.png'));

console.log('\n=== 504 file vs dist ===');
const distDir = 'T:\\Code\\pizza\\dist';
const target = path.join(distDir, F);
console.log('exists in dist:', fs.existsSync(target), fs.existsSync(target) ? fs.statSync(target).size : '');

// hash all dist images to find duplicates
const hashes = new Map();
for (const f of fs.readdirSync(distDir)) {
  if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
  const buf = fs.readFileSync(path.join(distDir, f));
  const h = require('crypto').createHash('md5').update(buf).digest('hex');
  if (!hashes.has(h)) hashes.set(h, []);
  hashes.get(h).push(f);
}
const targetHash = require('crypto').createHash('md5').update(fs.readFileSync(target)).digest('hex');
console.log('504 file hash:', targetHash, 'duplicates:', hashes.get(targetHash));

console.log('\n=== surge CLI credentials present? ===');
for (const f of ['C:\\Users\\abdul\\.surge\\credentials', 'C:\\Users\\abdul\\.surge']) {
  console.log(f, fs.existsSync(f));
}
console.log('SURGE_LOGIN env:', process.env.SURGE_LOGIN ? 'yes' : 'no');
console.log('SURGE_TOKEN env:', process.env.SURGE_TOKEN ? 'yes' : 'no');
