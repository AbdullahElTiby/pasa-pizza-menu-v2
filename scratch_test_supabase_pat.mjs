const token = 'sbp_11ac4454016af03fccfff2e90627da9f5d95e6b0';

async function testSupabaseAPI() {
  console.log('Querying Supabase Management API with token...');
  const res = await fetch('https://api.supabase.com/v1/projects', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  if (!res.ok) {
    console.error('API error:', res.status, res.statusText, await res.text());
    return;
  }

  const projects = await res.json();
  console.log(`Found ${projects.length} projects:`);
  for (const p of projects) {
    console.log(`- Project: ${p.name} | ID/Ref: ${p.id} | Status: ${p.status} | Region: ${p.region}`);
  }

  // Check each project's API keys
  for (const p of projects) {
    console.log(`\nFetching API keys for project: ${p.name} (${p.id})...`);
    const keyRes = await fetch(`https://api.supabase.com/v1/projects/${p.id}/api-keys`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (keyRes.ok) {
      const keys = await keyRes.json();
      console.log(`Keys for ${p.id}:`, keys.map(k => ({ name: k.name, key: k.api_key.substring(0, 20) + '...' })));
    } else {
      console.error(`Failed to get keys for ${p.id}:`, keyRes.status);
    }
  }
}

testSupabaseAPI().catch(console.error);
