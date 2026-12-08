// Goal monitor: watch pasapizzeria.com images, DB image URLs, old-Supabase DNS,
// and the Antigravity transcript for new activity. Bounded loop.
import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';

const SUPABASE_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const OLD_HOSTS = ['adlkrhskhpvbpgptdcmd.supabase.co', 'kapwaawpzuwnffgcoeyb.supabase.co'];
const TRANSCRIPT = 'C:\\Users\\abdul\\.gemini\\antigravity\\brain\\45509626-b839-4a06-a7a0-d6ef448d0572\\.system_generated\\logs\\transcript.jsonl';

async function dbSnapshot() {
  const { data } = await supabase.from('menu_items').select('id,image_url');
  const urls = (data || []).map(i => i.image_url || '').filter(u => u.startsWith('http'));
  return { count: urls.length, md5: crypto.createHash('md5').update(urls.sort().join('|')).digest('hex') };
}

async function checkImages() {
  const { data } = await supabase.from('menu_items').select('image_url');
  const urls = [...new Set((data || []).map(i => i.image_url || '').filter(u => u.startsWith('http')))];
  let ok = 0, bad = 0;
  for (const u of urls) {
    try {
      const r = await fetch(u, { method: 'HEAD' });
      if (r.ok) ok++; else bad++;
    } catch { bad++; }
  }
  return { total: urls.length, ok, bad };
}

async function dnsCheck() {
  const { lookup } = await import('node:dns/promises');
  const out = {};
  for (const h of OLD_HOSTS) {
    try { await lookup(h); out[h] = 'RESOLVES'; }
    catch { out[h] = 'dead'; }
  }
  return out;
}

let lastMtime = statSync(TRANSCRIPT).mtimeMs;
for (let round = 1; round <= 8; round++) {
  const now = new Date().toISOString();
  const snap = await dbSnapshot();
  const imgs = await checkImages();
  const dns = await dnsCheck();
  const tMtime = statSync(TRANSCRIPT).mtimeMs;
  const transcriptChanged = tMtime !== lastMtime;
  lastMtime = tMtime;
  console.log(`[${now}] round ${round}/8 | db_urls=${snap.count} md5=${snap.md5} | imgs ok=${imgs.ok}/${imgs.total} | dns=${JSON.stringify(dns)} | transcript_changed=${transcriptChanged}`);
  if (round < 8) await new Promise(r => setTimeout(r, 45000));
}
console.log('MONITOR ROUND DONE');
