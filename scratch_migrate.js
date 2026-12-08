import { createClient } from '@supabase/supabase-js';

const OLD_URL = 'https://adlkrhskhpvbpgptdcmd.supabase.co';
const OLD_KEY = 'sb_publishable_lQMC72dCKbmhHQoNTV0P2w_jzN2tknf';

const NEW_URL = 'https://lendulfwwipyybcfrkrz.supabase.co';
const NEW_KEY = 'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9';

const oldSupabase = createClient(OLD_URL, OLD_KEY);
const newSupabase = createClient(NEW_URL, NEW_KEY);

async function run() {
  console.log('Fetching categories from OLD Supabase...');
  const { data: categories, error: catErr } = await oldSupabase.from('categories').select('*');
  if (catErr) {
    console.error('Error fetching old categories:', catErr);
  } else {
    console.log(`Found ${categories?.length || 0} categories on old Supabase:`);
    console.log(JSON.stringify(categories, null, 2));
  }

  console.log('\nFetching menu items from OLD Supabase...');
  const { data: menuItems, error: menuErr } = await oldSupabase.from('menu_items').select('*');
  if (menuErr) {
    console.error('Error fetching old menu items:', menuErr);
  } else {
    console.log(`Found ${menuItems?.length || 0} menu items on old Supabase:`);
    console.log(JSON.stringify(menuItems, null, 2));
  }

  if (categories && categories.length > 0) {
    console.log('\nUpserting categories into NEW Supabase...');
    const { error: insertCatErr } = await newSupabase.from('categories').upsert(categories);
    if (insertCatErr) {
      console.error('Error inserting categories to new database:', insertCatErr);
    } else {
      console.log('Successfully copied categories to new database!');
    }
  }

  if (menuItems && menuItems.length > 0) {
    console.log('\nUpserting menu items into NEW Supabase...');
    const { error: insertMenuErr } = await newSupabase.from('menu_items').upsert(menuItems);
    if (insertMenuErr) {
      console.error('Error inserting menu items to new database:', insertMenuErr);
    } else {
      console.log('Successfully copied menu items to new database!');
    }
  }
}

run();
