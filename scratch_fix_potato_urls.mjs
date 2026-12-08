// Normalize the 3 supabase-storage image URLs back to the static host pasapizzeria.com.
const PAT = 'sbp_11ac4454016af03fccfff2e90627da9f5d95e6b0';
const REF = 'lendulfwwipyybcfrkrz';

const updates = [
  ['ab6d06b2-9d63-49eb-903c-f14bf1c991c5', 'g75aclu43i5_1764682183793.png'],
  ['fd1636a8-de2d-4f77-8391-faf6cd89191e', 'qflw6r2f83g_1764672306813.png'],
  ['bb5ca9f6-c59d-4579-abbf-a7fa149bab6b', 'djml0bhykwn_1764672373474.png'],
];

async function runSql(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${PAT}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const txt = await res.text();
  console.log(`[${res.status}] ${query.split('\n')[0].slice(0, 80)}... => ${txt.slice(0, 200)}`);
  return { ok: res.ok, txt };
}

for (const [id, fn] of updates) {
  const q = `UPDATE menu_items SET image_url = 'https://pasapizzeria.com/${fn}' WHERE id = '${id}';`;
  await runSql(q);
}

// verify
const v = await runSql(`SELECT id, name_ar, image_url FROM menu_items WHERE id IN ('${updates.map(u => u[0]).join("','")}');`);
console.log('\nverify:', v.txt);
