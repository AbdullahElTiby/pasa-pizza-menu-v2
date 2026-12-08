import { createClient } from '@supabase/supabase-js';

// Try old Supabase
const OLD_URL = 'https://adlkrhskhpvbpgptdcmd.supabase.co';
const OLD_KEY = 'sb_publishable_lQMC72dCKbmhHQoNTV0P2w_jzN2tknf';

const oldSupa = createClient(OLD_URL, OLD_KEY);

console.log('=== Checking OLD Supabase ===');
try {
  const {data: cats, error} = await oldSupa.from('categories').select('*');
  console.log('Old categories:', cats?.length, 'error:', error?.message || 'none');
} catch(e) {
  console.log('Old supabase unreachable:', e.message);
}

try {
  const {data: items, error} = await oldSupa.from('menu_items').select('*');
  console.log('Old menu items:', items?.length, 'error:', error?.message || 'none');
  if (items) {
    items.slice(0, 5).forEach(i => {
      console.log(`  ${i.name} | price:${i.price} | img:${i.image_url?.substring(0, 90)}`);
    });
  }
} catch(e) {
  console.log('Old supabase items unreachable:', e.message);
}

// Check old storage
try {
  const {data: files, error} = await oldSupa.storage.from('menu-images').list('', { limit: 10 });
  console.log('Old storage files:', files?.length, 'error:', error?.message || 'none');
} catch(e) {
  console.log('Old storage unreachable:', e.message);
}
