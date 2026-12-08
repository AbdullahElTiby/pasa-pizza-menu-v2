// Fresh live check: which bundle does pasapizzeria.com serve now? Are old files gone? Do images load?
async function probe(url, method = 'GET') {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, { method, redirect: 'follow', signal: ctrl.signal });
    return { status: res.status, ct: res.headers.get('content-type') || '', cache: res.headers.get('cf-cache-status') || '' };
  } catch (e) { return { status: 'ERR', ct: e.message, cache: '' }; } finally { clearTimeout(t); }
}

console.log('index:', await probe('https://pasapizzeria.com/'));
console.log('new bundle:', await probe('https://pasapizzeria.com/assets/index-C5TXFrqP.js'));
console.log('old bundle (should be gone/404):', await probe('https://pasapizzeria.com/assets/index-DZ6xTAZK.js'));
console.log('200.html:', await probe('https://pasapizzeria.com/200.html'));
console.log('\nscreenshot items images (cache-busted):');
console.log('بيتزا الخضار:', await probe('https://pasapizzeria.com/7dnj775eqxo_1765441156755.png?cb=1'));
console.log('شاورما:', await probe('https://pasapizzeria.com/v1n13dl56sd_1764704233127.webp?cb=1'));
console.log('وجبة شيش:', await probe('https://pasapizzeria.com/9a3s4l2nn3v_1764704632661.jpg?cb=1'));
