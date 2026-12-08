import { createClient } from '@supabase/supabase-js';

const OLD_URL = 'https://adlkrhskhpvbpgptdcmd.supabase.co';
const OLD_KEY = 'sb_publishable_lQMC72dCKbmhHQoNTV0P2w_jzN2tknf';

const oldSupabase = createClient(OLD_URL, OLD_KEY);

async function inspect() {
  const { data: cat } = await oldSupabase.from('categories').select('*').limit(1);
  const { data: menu } = await oldSupabase.from('menu_items').select('*').limit(1);
  console.log('Category keys:', Object.keys(cat[0] || {}));
  console.log('Menu Item keys:', Object.keys(menu[0] || {}));
}

inspect();
