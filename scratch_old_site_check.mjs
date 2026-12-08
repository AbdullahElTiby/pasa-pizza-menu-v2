const urls = [
  'https://raw.githubusercontent.com/AbdullahElTiby/pasa-pizza-menu-main/refs/heads/master/index.html',
  'https://abdullaheltiby.github.io/pasa-pizza-menu-main/',
  'https://raw.githubusercontent.com/AbdullahElTiby/pasa-pizza-menu-main/refs/heads/main/index.html',
];

for (const u of urls) {
  try {
    const res = await fetch(u, { redirect: 'follow' });
    const ct = res.headers.get('content-type') || '';
    const txt = await res.text();
    console.log(`\n===== ${u}`);
    console.log(`status=${res.status} ct=${ct} bytes=${txt.length}`);
    // find image src patterns
    const srcs = [...txt.matchAll(/(?:src|href)=["']([^"']+\.(?:png|jpe?g|webp|heic|heif|gif|svg))["']/gi)].map(m => m[1]);
    console.log('image-like refs:', srcs.slice(0, 30));
    if (txt.includes('storage/products')) console.log('!!! contains storage/products');
    const dom = txt.match(/https?:\/\/[a-z0-9.-]*(pizzeria|pizza)[a-z0-9.-]*/gi);
    if (dom) console.log('pizzeria domains:', [...new Set(dom)].slice(0, 10));
  } catch (e) {
    console.log(`ERR ${u}: ${e.message}`);
  }
}
