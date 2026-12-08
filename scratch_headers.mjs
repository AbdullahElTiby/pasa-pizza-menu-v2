// Capture ALL response headers from live site for origin hints
for (const u of ['https://pasapizzeria.com/', 'https://pasapizzeria.com/9a3s4l2nn3v_1764704632661.jpg', 'https://pasapizzeria.com/assets/index-DZ6xTAZK.js']) {
  const res = await fetch(u, { redirect: 'follow' });
  console.log(`\n===== ${u} => ${res.status}`);
  for (const [k, v] of res.headers.entries()) {
    console.log(`  ${k}: ${v}`);
  }
}
