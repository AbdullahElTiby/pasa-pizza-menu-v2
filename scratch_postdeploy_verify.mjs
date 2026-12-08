// Verify the freshly deployed site: new bundle live, images live, fallback code present.
async function get(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, { redirect: 'follow', signal: ctrl.signal });
    return { status: res.status, ct: res.headers.get('content-type') || '', body: await res.text() };
  } catch (e) { return { status: 'ERR', ct: e.message, body: '' }; } finally { clearTimeout(t); }
}

const html = await get('https://pasapizzeria.com/');
console.log('index status:', html.status, html.ct);
const m = html.body.match(/src="([^"]*assets\/index-[^"]+\.js)"/);
console.log('bundle referenced:', m ? m[1] : 'NOT FOUND');
if (m) {
  const js = await get('https://pasapizzeria.com' + m[1]);
  console.log('bundle status:', js.status, js.ct, 'bytes:', js.body.length);
  console.log('fallback code present (imageFailed):', js.body.includes('imageFailed') || js.body.includes('setImageFailed'));
}
console.log('200.html:', (await get('https://pasapizzeria.com/200.html')).status);

// sample images
for (const f of ['9a3s4l2nn3v_1764704632661.jpg', 'qflw6r2f83g_1764672306813.png', '20gbilf8p5c_1764704357845.webp', '7dnj775eqxo_1765441156755.png']) {
  const r = await get(`https://pasapizzeria.com/${f}?cb=${Date.now()}`);
  console.log(r.status, r.ct, f);
}
