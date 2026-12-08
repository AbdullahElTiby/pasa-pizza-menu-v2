const PAT = 'sbp_11ac4454016af03fccfff2e90627da9f5d95e6b0';
const REF = 'lendulfwwipyybcfrkrz';

async function main() {
  // 1. List projects
  const r1 = await fetch('https://api.supabase.com/v1/projects', { headers: { Authorization: `Bearer ${PAT}` } });
  console.log('projects status:', r1.status);
  if (r1.ok) {
    const projects = await r1.json();
    console.log(projects.map(p => `${p.id} ${p.name} ${p.status}`).join('\n'));
  } else {
    console.log(await r1.text());
    return;
  }

  // 2. Get API keys (look for service_role)
  const r2 = await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys`, { headers: { Authorization: `Bearer ${PAT}` } });
  console.log('\napi-keys status:', r2.status);
  if (r2.ok) {
    const keys = await r2.json();
    for (const k of keys) {
      console.log(`${k.name}: ${k.api_key.slice(0, 24)}... (len ${k.api_key.length})`);
    }
  } else {
    console.log(await r2.text());
  }

  // 3. Try a SQL query via Management API
  const r3 = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${PAT}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'SELECT count(*) as n FROM menu_items;' }),
  });
  console.log('\nSQL query status:', r3.status);
  console.log(await r3.text());
}

main().catch(e => { console.error('FATAL', e.message); process.exit(1); });
