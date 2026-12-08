import { createClient } from '@supabase/supabase-js';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const supabase = createClient(NEW_URL, NEW_KEY);

async function testTurkey() {
  console.log('Testing categories for turkey...');
  const { data: cats, error: catErr } = await supabase.from('categories').select('*').eq('branch_id', 'turkey');
  console.log(`Turkey categories count: ${cats?.length}, error:`, catErr);
  if (cats) console.log('Categories:', cats.map(c => ({ id: c.id, name: c.name, name_tr: c.name_tr })));

  console.log('\nTesting menu items for turkey...');
  const { data: menu, error: menuErr } = await supabase.from('menu_items').select('*').eq('branch_id', 'turkey');
  console.log(`Turkey menu items count: ${menu?.length}, error:`, menuErr);
  if (menu) {
    const withImages = menu.filter(i => i.image_url);
    console.log(`Items with image_url count: ${withImages.length}`);
    withImages.slice(0, 5).forEach(i => console.log(`- ${i.name || i.name_ar}: ${i.image_url}`));
  }
}

testTurkey();
