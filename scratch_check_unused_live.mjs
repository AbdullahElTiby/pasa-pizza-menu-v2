import fs from 'fs';

const backupDir = 'T:\\Code\\pizza\\adlkrhskhpvbpgptdcmd\\menu_images';
const backup = fs.readdirSync(backupDir);

// 31 referenced files
const referenced = new Set([
  '9a3s4l2nn3v_1764704632661.jpg','v1n13dl56sd_1764704233127.webp','7dnj775eqxo_1765441156755.png','qdm6qu09ny_1764677531542.png',
  'agg0m6dkjcp_1764694185397.png','qflw6r2f83g_1764672306813.png','fex07cuxjy_1764665798950.png','qaxlob7vxd_1764674569516.png',
  '86xxwokdiei_1764665919820.png','9kjhfz23di5_1764673022363.png','m57mf4l85tf_1764705139959.jpg','eesdmq7hdz_1764678028258.png',
  'g75aclu43i5_1764682183793.png','f9yju7vk9f7_1764676632226.jpg','20gbilf8p5c_1764704357845.webp','c7lror2en4f_1764678901537.png',
  'jra29gjro4_1764931464565.png','22xfcgnkfdk_1764667205465.png','vcfpxrbxr2_1764669161636.png','0yhikwz6ekzb_1764666726416.png',
  '5v0p086wl2w_1764679525021.jpg','g6lhpnimvkw_1764935417816.jpg','j3ok47kkq2f_1764667672658.png','q1txklvmnb_1764676849653.png',
  'vizvnza49u8_1764672348276.png','o3gufgba0vl_1764667717550.png','gm1w7uzkxu7_1764667973760.png','byb6l640gr5_1764930754597.png',
  'dn3pgcwdask_1764665261503.png','vbis5cxl45_1764930980922.png','djml0bhykwn_1764672373474.png',
]);

const unused = backup.filter(f => !referenced.has(f));
console.log('unused files:', unused.length);

async function probe(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return res.status;
  } catch (e) { return 'ERR'; } finally { clearTimeout(t); }
}

let ok = 0;
for (const f of unused) {
  const st = await probe(`https://pasapizzeria.com/${f}?cb=${Date.now()}`);
  if (st === 200) ok++;
  console.log(`${st}  ${f}`);
}
console.log(`\nlive OK: ${ok}/${unused.length}`);
